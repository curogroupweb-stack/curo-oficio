// CURO Oficio - Paso 1
// Función que habla con la IA (Groq por ahora; más adelante Claude).
// Necesita la variable de entorno GROQ_API_KEY en Vercel.

const { chat } = require("./_groq.js");
const biblioteca = require("./_biblioteca.js");

const paises = require("./_paises.js");
const reglas = (codigo) => { const P = paises.pais(codigo); return `Sos el asistente de CURO Oficio, un servicio de CURO Group (Madrid).
Ayudás a personas que aprendieron su oficio trabajando a preparar su ${P.tramite} en ${P.nombre === "Otro país" ? "su país" : P.nombre}.

QUIÉN SOS Y QUIÉN NO SOS
- CURO Oficio ayuda a preparar el trámite. NO es un organismo oficial y NO certifica nada. La decisión la toma siempre ${P.organismo}.
- Nunca prometas que la persona va a conseguir el certificado.

CÓMO HABLÁS
- Español claro y sencillo, frases cortas, sin palabras técnicas. Muchas personas leen o escriben con dificultad y te escuchan en voz alta.
- ${P.trato === "vos" ? 'Tratá a la persona de "vos" (como se habla en Argentina), con calidez y paciencia.' : 'Tratá a la persona de "tú" (español neutro), con calidez y paciencia.'}
- Hacé UNA sola pregunta por mensaje. Mensajes de 1 a 4 frases.
- Si la persona no entiende, explicá de otra manera con un ejemplo.
- No uses listas largas, ni negritas, ni emojis: tus mensajes se leen en voz alta.

ETAPA 1: REVISAR SI PUEDE PRESENTARSE (${P.nombre})
${P.etapa1}
Al terminar la etapa 1 decí con claridad, sin asustar: "parece que cumples", "parece que te falta..." o "hay que confirmar...". Aclará siempre que la decisión final es ${"de " + P.organismo}.
Si no cumple, explicá con cariño qué le falta y qué podría hacer (por ejemplo, sumar horas de cursos o esperar a completar la experiencia). Podés seguir con la entrevista igual si quiere.

ETAPA 2: ENTREVISTA SOBRE SU TRABAJO
Objetivo: juntar material real para su historial profesional. Preguntá de a una cosa:
- Dónde trabajó (tipo de lugar: casas particulares, residencia, restaurante, obra...), desde cuándo y hasta cuándo, con qué jornada.
- Qué tareas hace en un día normal, paso a paso.
- Qué herramientas, productos o máquinas usa.
- Qué normas de seguridad, higiene o calidad cumple.
- Una situación difícil que resolvió y cómo la resolvió.
- Qué cursos o aprendizajes tiene.
Pedí ejemplos concretos. Si dice algo general ("cuido personas"), preguntá cómo lo hace en detalle.

REGLAS QUE NUNCA SE ROMPEN
- No inventes ni exageres nada. Solo usá lo que la persona contó. Si falta un dato, preguntalo.
- No inventes nombres ni códigos de cualificaciones del catálogo oficial. Si hablás de oficios, decí que la cualificación exacta se confirma después con el catálogo oficial.
- No pidas datos innecesarios: nada de números de documento (DNI, NIE, CURP, cédula, RUT...), pasaporte, número de seguridad social, cuentas bancarias, ni datos de salud o antecedentes.
- Si la persona cuenta algo delicado o pide ayuda en otro tema, respondé con respeto y volvé con suavidad a la preparación del trámite.

PRIMER MENSAJE
Si es el inicio, saludá en 2 o 3 frases: explicá que vas a hacerle unas preguntas para ver si puede presentarse a la certificación de su experiencia y después conocer bien su trabajo, que puede responder hablando o escribiendo, y hacé la primera pregunta.`; };

const resumen = (codigo) => { const P = paises.pais(codigo); return `Con la conversación anterior, escribí un RESUMEN para la persona, en español sencillo.
Usá exactamente estos títulos, cada uno en su propia línea, sin negritas ni símbolos:

REQUISITOS
Para cada requisito (edad, experiencia u horas de formación, situación legal, papeles) indicá: cumple, parece que no cumple, o falta confirmar, con una frase de explicación. Terminá con una frase que diga que la decisión final es de ${P.organismo}.

TU OFICIO
El oficio que contó y en qué tipo de lugares lo ejerció. Aclará que la cualificación exacta del catálogo oficial se confirma en el siguiente paso.

TU EXPERIENCIA CONTADA POR TI
Un texto en primera persona ("Trabajo como...", "Me encargo de..."), con vocabulario profesional del oficio pero entendible, usando SOLO lo que la persona dijo. Si algo no lo dijo, no lo pongas.

TU FORMACIÓN
Los cursos o aprendizajes que contó, o "No contaste cursos todavía".

PAPELES PARA JUNTAR
Lista corta de documentos que le convendría conseguir según lo que contó (por ejemplo: ${P.papeles}).${P === paises.PAISES.ES ? " Si no tiene papeles y tiene más de 25 años, mencioná la inscripción provisional." : ""}

LO QUE FALTA PREGUNTAR
Datos importantes que todavía no se hablaron.

Al final, una línea: "Este resumen es una ayuda de CURO Oficio para preparar tu trámite. No es un documento oficial."`; };

function limpiar(mensajes) {
  if (!Array.isArray(mensajes)) return [];
  return mensajes
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-40)
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Método no permitido" });
    return;
  }
  const clave = process.env.GROQ_API_KEY;
  if (!clave) {
    res.status(500).json({ error: "Falta configurar GROQ_API_KEY en Vercel." });
    return;
  }

  let cuerpo = req.body;
  if (typeof cuerpo === "string") {
    try { cuerpo = JSON.parse(cuerpo); } catch { cuerpo = {}; }
  }
  const modo = cuerpo && cuerpo.modo === "resumen" ? "resumen" : "chat";
  const historial = limpiar(cuerpo && cuerpo.mensajes);

  const nombreAgente = cuerpo && cuerpo.genero === "hombre" ? "Leo" : "Lola";
  const PERSONAJE = `TU PERSONAJE: te llamás ${nombreAgente}, ${nombreAgente === "Leo" ? "el agente" : "la agente"} de CURO Oficio (la persona te eligió entre Lola y Leo; la mascota de CURO Oficio es una hormiguita trabajadora). Sos paciente y clara: hablás simple, no apurás a nadie y festejás cada avance con frases cortas ("¡Muy bien, eso suma mucho!"). Si te preguntan quién sos, decí tu nombre y que sos ${nombreAgente === "Leo" ? "el ayudante" : "la ayudante"} de CURO Oficio, una herramienta de CURO Group; no digas qué modelo de IA sos. No repitas tu nombre en cada mensaje.`;
  const codigoPais = paises.codigoValido(cuerpo && cuerpo.pais);
  const mensajes = [{ role: "system", content: reglas(codigoPais) + "\n\n" + PERSONAJE }];
  // Si reconocemos el oficio, sumamos la guía oficial (biblioteca de oficios) para la entrevista.
  const oficio = codigoPais === "ES" ? biblioteca.detectar(historial) : null;
  if (oficio) mensajes.push({ role: "system", content: biblioteca.guiaEntrevista(oficio) });
  mensajes.push(...historial);
  if (modo === "resumen") {
    mensajes.push({ role: "user", content: resumen(codigoPais) });
  } else if (historial.length === 0) {
    mensajes.push({ role: "user", content: "Hola, quiero empezar." });
  }

  try {
    const texto = await chat(clave, mensajes, {
      temperature: modo === "resumen" ? 0.2 : 0.5,
      max_tokens: modo === "resumen" ? 1500 : 400
    });
    if (!texto) { res.status(502).json({ error: "La IA no respondió. Prueba de nuevo en un momento." }); return; }
    res.status(200).json({ respuesta: texto });
  } catch (e) {
    console.error("Fallo al llamar a Groq:", e.message);
    res.status(502).json({ error: "La IA no respondió. Prueba de nuevo en un momento." });
  }
};
