// CURO Oficio · Dossier
// Paso A: { mensajes }              -> { datos }  (la IA ordena lo que contó la persona)
// Paso B: { datos, formato }        -> archivo PDF o Word
// Más adelante este servicio solo responderá a quien haya pagado el plan Dossier o Completo.

const { chat } = require("./_groq.js");
const { pdf, word, normalizar } = require("./_dossier.js");
const biblioteca = require("./_biblioteca.js");

// Planes de pago de CURO Oficio (fichas en la Tienda CURO). El dossier es para quien tiene Dossier o Completo.
const PLANES_DOSSIER = ["3ab829b3-83e3-4c92-8382-24540e1d9151", "af0578b1-3983-4e08-a1c8-edb6431014d0"];
const SITIO = process.env.CURO_SITE_URL || "https://curogroup.net";
const PLAN_COMPLETO = "af0578b1-3983-4e08-a1c8-edb6431014d0";
// Devuelve "completo", "dossier" o null según lo que compró la persona.
async function planDe(req){
  const h = req.headers["authorization"] || "";
  if(!/^Bearer\s+\S+/.test(h)) return null;
  try{
    const r = await fetch(SITIO + "/api/my-entitlements", { headers: { Authorization: h } });
    if(!r.ok) return null;
    const d = await r.json();
    const ids = (d.items || []).map(x => x && x.content && x.content.id).filter(Boolean);
    if (ids.includes(PLAN_COMPLETO)) return "completo";
    return ids.some(id => PLANES_DOSSIER.includes(id)) ? "dossier" : null;
  }catch(e){ console.error("No se pudo comprobar el plan:", e.message); return null; }
}

const EXTRA_OFICIO = (oficio) => `

ESTE OFICIO ESTÁ EN NUESTRA BIBLIOTECA (catálogo oficial del INCUAL). Agregá al JSON estos dos campos:
 "cualificaciones": códigos que corresponden según dónde trabajó: ${oficio.cualificaciones.map(c => `"${c.codigo}" (${c.ambito})`).join(" o ")}. Puede ser uno o los dos.
 "estandar": [ { "id": "código de la actividad, por ejemplo UC2261_2.RP2", "lo_que_hago": "1 o 2 frases en primera persona con lo que la persona contó que hace en esa actividad" } ]
Incluí en "estandar" SOLO las actividades de las que la persona habló de verdad. No completes las demás.
Actividades oficiales (id = texto oficial (en palabras simples)):
${biblioteca.guiaDossier(oficio)}`;

const paises = require("./_paises.js");
const instrucciones = (P) => `Sos el redactor de dossieres de CURO Oficio (CURO Group).
Vas a leer una conversación entre el asistente y una persona que quiere certificar su experiencia laboral (${P.tramite}) en ${P.nombre}.
Con lo que la persona contó, devolvé SOLO un objeto JSON válido, sin texto antes ni después, con esta forma:

{
 "nombre": "nombre y apellidos si los dijo; si no, cadena vacía",
 "oficio": "su oficio, dicho de forma profesional y sencilla",
 "comunidad": "${P.region.toLowerCase()} donde vive o trabaja, si la dijo",
 "anios_experiencia": "número de años en el oficio, solo el número (ej. 6)",
 "horas_experiencia": "horas aproximadas totales, con punto de miles (ej. 8.500); 1 año a jornada completa son unas 1.700 horas",
 "perfil": "3 a 5 frases en primera persona sobre su trabajo",
 "requisitos": [ { "requisito": "${P === paises.PAISES.ES ? "Edad | Experiencia laboral | Formación | Situación legal | Papeles que prueban el trabajo | Vivir o trabajar en la comunidad" : "Experiencia en el oficio | Formación | Papeles que prueban el trabajo | Oficio dentro del catálogo oficial"}", "situacion": "una frase en primera persona", "estado": "cumple | no_cumple | confirmar" } ],
 "experiencia": [ { "puesto": "", "lugar": "tipo de lugar y ciudad si la dijo (no inventes nombres de empresas)", "tipo": "empresa | familia (trabajó en la casa de una familia o persona particular) | cuenta_propia (autónomo/a) | voluntariado (voluntariado o prácticas) | sin_contrato (trabajó sin contrato ni alta)", "desde": "", "hasta": "", "jornada": "", "horas": "horas aproximadas en ese trabajo",
   "tareas": ["frases en primera persona, concretas, con vocabulario del oficio"], "herramientas": ["..."], "normas": ["normas de seguridad, higiene o calidad que dijo cumplir"] } ],
 "competencias": [ { "area": "nombre corto del área de trabajo", "descripcion": "1 o 2 frases en primera persona: lo que sabe hacer" } ],
 "situacion_resuelta": { "situacion": "qué pasó", "como": "cómo lo resolvió, en primera persona" },
 "formacion": [ { "curso": "", "centro": "", "anio": "", "horas": "" } ],
 "idiomas": { "materna": "su lengua materna si la dijo", "otros": [ { "idioma": "", "nivel": "básico | intermedio | avanzado" } ] },
 "competencias_digitales": "qué usa (móvil, WhatsApp, correo, internet...) si lo dijo",
 "permiso_conducir": "si dijo que tiene carné y de qué tipo, o que no tiene",
 "documentos": [ { "documento": "", "para_que": "para qué sirve, en pocas palabras", "tiene": true } ],
 "pendientes": ["datos importantes que faltan o hay que confirmar"]
}

Reglas que nunca se rompen:
- Usá SOLO lo que la persona dijo. No inventes fechas, empresas, cursos, horas ni tareas. Si algo no se habló, dejalo vacío ("" o []) y agregalo a "pendientes".
- Podés mejorar la redacción (más clara y profesional), pero sin cambiar el sentido ni agregar hechos.
- No pongas códigos ni nombres oficiales de cualificaciones del catálogo.
- Nunca incluyas números de documento (DNI, NIE, CURP, cédula, RUT...), número de seguridad social, datos de salud ni detalles de su situación migratoria. Para situación legal solo "tengo autorización / nacionalidad, sí o no".
- "tiene" es true solo si la persona dijo que ya tiene ese papel.
- Requisitos: estado "cumple" solo si está claro; si hay dudas, "confirmar".
- Español neutro y claro, en primera persona ("yo") en las frases de la persona.`;

function limpiar(mensajes) {
  if (!Array.isArray(mensajes)) return [];
  return mensajes
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-60)
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
}

function sacarJSON(texto) {
  try { return JSON.parse(texto); } catch {}
  const a = texto.indexOf("{"), b = texto.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(texto.slice(a, b + 1)); } catch {} }
  return null;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Método no permitido" }); return; }
  let cuerpo = req.body;
  if (typeof cuerpo === "string") { try { cuerpo = JSON.parse(cuerpo); } catch { cuerpo = {}; } }
  cuerpo = cuerpo || {};
  const plan = await planDe(req);
  if(!plan){ res.status(402).json({ error: "El dossier está en los planes Dossier y Completo. Entra con tu cuenta CURO y elige un plan." }); return; }

  // Paso B: armar el archivo
  if (cuerpo.datos) {
    try {
      const formato = cuerpo.formato === "docx" ? "docx" : "pdf";
      // «verComo» solo puede bajar de plan (la cuenta de administración ve lo que recibe quien compra el plan Dossier).
      const op = { completo: plan === "completo" && cuerpo.verComo !== "dossier" };
      const archivo = formato === "pdf" ? await pdf(cuerpo.datos, op) : await word(cuerpo.datos, op);
      const n = normalizar(cuerpo.datos).nombre;
      const nombre = ((op.completo ? "CURO Oficio carpeta completa" : "CURO Oficio dossier") + (n ? " " + n : "")).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]/g, "").trim() + "." + formato;
      res.setHeader("Content-Type", formato === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename="${nombre}"`);
      res.setHeader("X-Curo-Plan", plan);
      res.status(200).send(archivo);
    } catch (e) {
      console.error("Fallo al armar el dossier:", e && e.stack || e);
      res.status(500).json({ error: "No pude armar el archivo. Prueba de nuevo." });
    }
    return;
  }

  // Paso A: ordenar la conversación
  const clave = process.env.GROQ_API_KEY;
  if (!clave) { res.status(500).json({ error: "Falta configurar GROQ_API_KEY en Vercel." }); return; }
  const historial = limpiar(cuerpo.mensajes);
  if (historial.filter(m => m.role === "user").length < 3) {
    res.status(400).json({ error: "Todavía hablamos poco. Responde algunas preguntas más y después arma el dossier." });
    return;
  }
  const codigoPais = paises.codigoValido(cuerpo.pais);
  const P = paises.pais(codigoPais);
  // La relación con el estándar oficial (biblioteca de oficios) por ahora existe solo para España.
  const oficio = codigoPais === "ES" ? biblioteca.detectar(historial) : null;
  const conversacion = historial.map(m => (m.role === "user" ? "PERSONA: " : "ASISTENTE: ") + m.content).join("\n\n");
  const mensajes = [
    { role: "system", content: instrucciones(P) + (oficio ? EXTRA_OFICIO(oficio) : "") },
    { role: "user", content: "CONVERSACIÓN:\n\n" + conversacion + "\n\nDevolvé ahora el JSON." }
  ];
  try {
    let datos = null;
    for (let intento = 0; intento < 2 && !datos; intento++) {
      const texto = await chat(clave, mensajes, { temperature: 0.2, max_tokens: 3500, json: intento === 0 });
      datos = sacarJSON(texto || "");
    }
    if (!datos) { res.status(502).json({ error: "La IA no pudo ordenar los datos. Prueba de nuevo." }); return; }
    if (oficio) datos.oficio_id = oficio.id;
    datos.pais = codigoPais;
    res.status(200).json({ datos: normalizarParaCliente(datos) });
  } catch (e) {
    console.error("Fallo al pedir el dossier a Groq:", e.message);
    res.status(502).json({ error: "La IA no respondió. Prueba de nuevo en un momento." });
  }
};

// Devuelve los datos con los mismos nombres de campos que espera el armado del archivo.
function normalizarParaCliente(d) {
  const n = normalizar(d);
  return {
    nombre: n.nombre, oficio: n.oficio, comunidad: n.comunidad, anios_experiencia: n.anios, horas_experiencia: n.horas, perfil: n.perfil,
    requisitos: n.requisitos, experiencia: n.experiencia, competencias: n.competencias,
    situacion_resuelta: n.situacion, formacion: n.formacion,
    documentos: n.documentos.map(x => ({ documento: x.documento, para_que: x.para, tiene: x.tiene })),
    pendientes: n.pendientes,
    idiomas: n.idiomas, competencias_digitales: n.digitales, permiso_conducir: n.conducir,
    oficio_id: n.oficioId, cualificaciones: n.cualificaciones, estandar: n.estandar, pais: n.pais
  };
}
