// CURO Oficio · Dossier de competencias profesionales
// Arma el dossier en PDF (pdfkit) y en Word (docx) a partir de los datos que sacó la IA de la conversación.
// La carpeta empieza con "_" para que Vercel no la publique como una dirección más.

const path = require("path");
const fs = require("fs");

const C = {
  navy: "#121a3a", teal: "#5cc9c4", blue: "#2f5ae8", violet: "#6636e0",
  tealOscuro: "#1d6f6b", muted: "#6a7090", line: "#dde1ee", fondo: "#f4f6fb", rojo: "#b3261e"
};
const RUTA = path.join(__dirname, "_fuentes");
const LOGO = () => fs.readFileSync(path.join(RUTA, "logo.png"));
const biblioteca = require("./_biblioteca.js");
const paises = require("./_paises.js");

/* ---------- Datos: limpieza y valores por defecto ---------- */
const txt = v => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const lista = v => (Array.isArray(v) ? v : v ? [v] : []);
const listaTxt = v => lista(v).map(txt).filter(Boolean);

function normalizar(d) {
  d = d && typeof d === "object" ? d : {};
  const estado = e => {
    e = txt(e).toLowerCase();
    if (/no.?cumple|falta(?!.*confirm)/.test(e)) return "no_cumple";
    if (/^cumple|^si|^sí/.test(e)) return "cumple";
    return "confirmar";
  };
  return {
    nombre: txt(d.nombre),
    oficio: txt(d.oficio) || "Oficio a confirmar",
    comunidad: txt(d.comunidad),
    anios: txt(d.anios_experiencia),
    horas: txt(d.horas_experiencia),
    perfil: txt(d.perfil),
    requisitos: lista(d.requisitos).map(r => ({ requisito: txt(r.requisito), situacion: txt(r.situacion), estado: estado(r.estado) })).filter(r => r.requisito),
    experiencia: lista(d.experiencia).map(x => ({
      puesto: txt(x.puesto), lugar: txt(x.lugar), desde: txt(x.desde), hasta: txt(x.hasta),
      jornada: txt(x.jornada), horas: txt(x.horas),
      tareas: listaTxt(x.tareas), herramientas: listaTxt(x.herramientas), normas: listaTxt(x.normas)
    })).filter(x => x.puesto || x.lugar || x.tareas.length),
    competencias: lista(d.competencias).map(c => ({ area: txt(c.area), descripcion: txt(c.descripcion) })).filter(c => c.area || c.descripcion),
    situacion: d.situacion_resuelta && (txt(d.situacion_resuelta.situacion) || txt(d.situacion_resuelta.como)) ?
      { situacion: txt(d.situacion_resuelta.situacion), como: txt(d.situacion_resuelta.como) } : null,
    formacion: lista(d.formacion).map(f => ({ curso: txt(f.curso), centro: txt(f.centro), anio: txt(f.anio), horas: txt(f.horas) })).filter(f => f.curso),
    documentos: lista(d.documentos).map(x => ({ documento: txt(x.documento), para: txt(x.para_que), tiene: x.tiene === true })).filter(x => x.documento),
    pendientes: listaTxt(d.pendientes),
    pais: paises.codigoValido(d.pais),
    ...(paises.codigoValido(d.pais) === "ES" ? referencia(d) : { oficioId: "", cualificaciones: [], estandar: [] })
  };
}

// Relación con el catálogo oficial (solo si el oficio está en la biblioteca).
function referencia(d) {
  const oficio = biblioteca.porId(txt(d.oficio_id));
  if (!oficio) return { oficioId: "", cualificaciones: [], estandar: [] };
  const validas = oficio.cualificaciones.map(c => c.codigo);
  let cual = listaTxt(d.cualificaciones).map(c => c.toUpperCase()).filter(c => validas.includes(c));
  if (!cual.length) cual = [validas[0]];
  const ids = new Set();
  biblioteca.unidadesDe(oficio, cual).forEach(u => biblioteca.UNIDADES[u].rp.forEach(r => ids.add(u + "." + r[0])));
  const estandar = lista(d.estandar).map(e => ({ id: txt(e.id).toUpperCase().replace(/\s+/g, ""), lo_que_hago: txt(e.lo_que_hago) }))
    .filter(e => ids.has(e.id) && e.lo_que_hago);
  return { oficioId: oficio.id, cualificaciones: cual, estandar };
}

// Bloques listos para dibujar: una entrada por unidad con sus actividades.
function bloquesEstandar(d) {
  const oficio = biblioteca.porId(d.oficioId);
  if (!oficio) return null;
  const cuals = oficio.cualificaciones.filter(c => d.cualificaciones.includes(c.codigo));
  const hechos = Object.fromEntries(d.estandar.map(e => [e.id, e.lo_que_hago]));
  const unidades = biblioteca.unidadesDe(oficio, d.cualificaciones).map(u => ({
    codigo: u, nombre: biblioteca.UNIDADES[u].nombre,
    actividades: biblioteca.UNIDADES[u].rp.map(r => ({ rp: r[0], oficial: r[1], hago: hechos[u + "." + r[0]] || "" }))
  }));
  const contadas = unidades.reduce((s, u) => s + u.actividades.filter(a => a.hago).length, 0);
  const total = unidades.reduce((s, u) => s + u.actividades.length, 0);
  return { cuals, unidades, contadas, total };
}
const textoReferencia = b => "Mi experiencia se relaciona con " + (b.cuals.length > 1 ? "las cualificaciones profesionales " : "la cualificación profesional ") +
  b.cuals.map(c => `${c.codigo} «${c.nombre}» (nivel ${c.nivel}, ${c.norma})`).join(" y ") +
  ", del Catálogo Nacional de Estándares de Competencias Profesionales (INCUAL). La correspondencia definitiva la confirma la persona asesora del procedimiento.";
const LEYENDA = "Marca tu nivel en cada actividad antes de presentar el dossier, como en el cuestionario oficial de autoevaluación:";

const ETIQUETA = { cumple: "Cumple", no_cumple: "No cumple todavía", confirmar: "Falta confirmar" };
const COLOR_EST = { cumple: C.tealOscuro, no_cumple: C.rojo, confirmar: C.violet };
const fechaHoy = () => new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
const periodo = x => [x.desde, x.hasta].filter(Boolean).join(" – ");
const avisoDe = d => d.pais === "ES"
  ? "Documento de preparación elaborado con CURO Oficio (CURO Group). No es un documento oficial: la acreditación de competencias la concede siempre la administración de cada comunidad autónoma."
  : `Documento de preparación elaborado con CURO Oficio (CURO Group). No es un documento oficial: la certificación la otorga siempre ${paises.pais(d.pais).organismo.replace(/\btu\b/g, "su").replace(/\bte\b/g, "la")}.`;
const tituloDe = d => paises.pais(d.pais).documento;
const DECLARACION = "Declaro que la información de este dossier es cierta y corresponde a mi experiencia laboral y a mi formación.";

function secciones(d) {
  // Orden y títulos comunes al PDF y al Word.
  const s = [];
  const generales = [
    ["Nombre y apellidos", d.nombre || "________________________________"],
    ["Oficio", d.oficio],
    [paises.pais(d.pais).region, d.comunidad || "A completar"],
    ["Experiencia en el oficio", [d.anios && d.anios + " años", d.horas && "unas " + d.horas + " horas"].filter(Boolean).join(" · ") || "A completar"]
  ];
  if (d.cualificaciones.length) {
    const o = biblioteca.porId(d.oficioId);
    const niv = o ? [...new Set(o.cualificaciones.filter(c => d.cualificaciones.includes(c.codigo)).map(c => c.nivel))] : [];
    generales.push(["Cualificación de referencia", d.cualificaciones.join(" · ") + (niv.length === 1 ? ` (nivel ${niv[0]})` : "")]);
  }
  s.push({ id: "generales", titulo: "Datos generales", generales });
  if (d.requisitos.length) s.push({ id: "requisitos", titulo: "Comprobación de requisitos" });
  if (d.perfil) s.push({ id: "perfil", titulo: "Mi perfil profesional" });
  if (d.experiencia.length) s.push({ id: "experiencia", titulo: "Historial profesional" });
  if (d.oficioId) s.push({ id: "estandar", titulo: "Mi experiencia y el estándar oficial" });
  else if (d.competencias.length) s.push({ id: "competencias", titulo: "Lo que sé hacer en mi oficio" });
  if (d.situacion) s.push({ id: "situacion", titulo: "Una situación que resolví" });
  s.push({ id: "formacion", titulo: "Formación" });
  if (d.documentos.length) s.push({ id: "documentos", titulo: "Documentos para presentar" });
  if (d.pendientes.length) s.push({ id: "pendientes", titulo: "Datos que faltan completar" });
  s.push({ id: "declaracion", titulo: "Declaración y firma" });
  return s;
}

/* =================================================================== PDF */
function pdf(datos) {
  const PDFDocument = require("pdfkit");
  const d = normalizar(datos);
  const doc = new PDFDocument({ size: "A4", margins: { top: 74, bottom: 66, left: 56, right: 56 }, bufferPages: true,
    info: { Title: tituloDe(d) + (d.nombre ? " · " + d.nombre : ""), Author: "CURO Oficio · CURO Group", Creator: "CURO Oficio" } });
  doc.registerFont("R", path.join(RUTA, "Inter-Regular.otf"));
  doc.registerFont("S", path.join(RUTA, "Inter-SemiBold.otf"));
  doc.registerFont("B", path.join(RUTA, "Inter-Bold.otf"));
  const W = doc.page.width, H = doc.page.height, M = 56, ANCHO = W - 2 * M;
  const grad = (x1, x2) => doc.linearGradient(x1, 0, x2, 0).stop(0, C.teal).stop(0.55, C.blue).stop(1, C.violet);
  const limite = () => H - doc.page.margins.bottom;
  const espacio = h => { if (doc.y + h > limite()) doc.addPage(); };

  /* ----- Portada ----- */
  doc.rect(0, 0, W, 12).fill(grad(0, W));
  doc.image(LOGO(), M, 64, { height: 58 });
  doc.font("B").fontSize(14).fillColor(C.navy).text("CURO GROUP", M + 62, 82, { characterSpacing: 0.4 });
  doc.font("R").fontSize(9).fillColor(C.muted).text("Descubre lo que importa", M + 62, 100);

  let y = 250;
  doc.font("S").fontSize(9.5).fillColor(C.tealOscuro).text(paises.pais(d.pais).kicker, M, y, { characterSpacing: 1.2, width: ANCHO });
  y += 26;
  doc.font("B").fontSize(34).fillColor(C.navy).text(tituloDe(d), M, y, { width: ANCHO - 40, lineGap: 2 });
  y = doc.y + 18;
  doc.rect(M, y, 110, 5).fill(grad(M, M + 110));
  y += 30;
  doc.font("S").fontSize(20).fillColor(C.navy).text(d.nombre || "Nombre y apellidos", M, y, { width: ANCHO });
  doc.font("R").fontSize(14).fillColor(C.muted).text(d.oficio, M, doc.y + 4, { width: ANCHO });
  if (d.cualificaciones.length) doc.font("S").fontSize(10.5).fillColor(C.tealOscuro).text("Cualificación de referencia: " + d.cualificaciones.join(" · "), M, doc.y + 8, { width: ANCHO });

  // Ficha inferior
  const filas = [[paises.pais(d.pais).region, d.comunidad || "A completar"],
    ["Experiencia en el oficio", [d.anios && d.anios + " años", d.horas && "unas " + d.horas + " horas"].filter(Boolean).join(" · ") || "A completar"],
    ["Fecha de elaboración", fechaHoy()]];
  const fy = H - 250, fh = 28 * filas.length + 28;
  doc.roundedRect(M, fy, ANCHO, fh, 10).fill(C.fondo);
  filas.forEach((f, i) => {
    const yy = fy + 16 + i * 28;
    doc.font("R").fontSize(9.5).fillColor(C.muted).text(f[0], M + 18, yy + 2, { width: 170 });
    doc.font("S").fontSize(11).fillColor(C.navy).text(f[1], M + 190, yy, { width: ANCHO - 210 });
  });
  doc.font("R").fontSize(8.5).fillColor(C.muted).text(avisoDe(d), M, H - 92, { width: ANCHO, lineGap: 2 });
  doc.rect(0, H - 12, W, 12).fill(grad(0, W));

  /* ----- Contenido ----- */
  doc.addPage();
  let n = 0;
  const titulo = t => {
    espacio(110);
    if (n > 0) doc.moveDown(0.8);
    n++;
    const yy = doc.y;
    doc.font("B").fontSize(10).fillColor(C.teal).text(String(n).padStart(2, "0"), M, yy + 3, { lineBreak: false });
    doc.font("B").fontSize(15).fillColor(C.navy).text(t, M + 26, yy, { width: ANCHO - 26 });
    doc.rect(M, doc.y + 4, ANCHO, 1).fill(C.line);
    doc.y += 14; doc.x = M;
  };
  const parrafo = (t, o = {}) => {
    doc.font(o.f || "R").fontSize(o.s || 10.5).fillColor(o.c || C.navy);
    espacio(doc.heightOfString(t, { width: o.w || ANCHO, lineGap: 3 }) + 4);
    doc.text(t, o.x || M, doc.y, { width: o.w || ANCHO, lineGap: 3 });
  };
  const subt = t => { espacio(40); doc.moveDown(0.5); doc.font("S").fontSize(9).fillColor(C.tealOscuro).text(t.toUpperCase(), M + 14, doc.y, { characterSpacing: 0.8 }); doc.moveDown(0.25); };
  const vinieta = (t, x = M + 14) => {
    doc.font("R").fontSize(10.5);
    const h = doc.heightOfString(t, { width: ANCHO - (x - M) - 14, lineGap: 3 });
    espacio(h + 3);
    const yy = doc.y;
    doc.circle(x + 3, yy + 6.5, 2).fill(C.teal);
    doc.fillColor(C.navy).text(t, x + 14, yy, { width: ANCHO - (x - M) - 14, lineGap: 3 });
    doc.y += 2;
  };
  // Tabla simple: anchos en proporción; celdas de texto o {t, color, f}
  const tabla = (cabecera, filas, prop) => {
    const anchos = prop.map(p => p * ANCHO), pad = 7;
    const fila = (celdas, cab) => {
      const altos = celdas.map((c, i) => {
        if (c && c.cajas) return 12;
        const t = typeof c === "object" ? c.t : c;
        doc.font(cab ? "S" : (c && c.f) || "R").fontSize(cab ? 8.5 : 9.8);
        return doc.heightOfString(t || " ", { width: anchos[i] - 2 * pad, lineGap: 2 });
      });
      const h = Math.max(...altos) + 2 * pad;
      if (doc.y + h > limite()) { doc.addPage(); if (!cab) fila(cabecera, true); }
      const yy = doc.y; let x = M;
      if (cab) doc.rect(M, yy, ANCHO, h).fill(C.fondo);
      celdas.forEach((c, i) => {
        if (c && c.cajas) {
          // Cuatro casillas para que la persona marque su nivel (1 a 4)
          doc.font("R").fontSize(8.5).fillColor(C.muted);
          for (let k = 0; k < 4; k++) {
            const cx = x + pad + k * 23;
            doc.roundedRect(cx, yy + pad + 1, 10, 10, 2).lineWidth(0.9).stroke(C.muted);
            doc.fillColor(C.muted).text(String(k + 1), cx + 11.5, yy + pad + 1.5, { lineBreak: false });
          }
          x += anchos[i]; return;
        }
        const t = typeof c === "object" ? c.t : c;
        doc.font(cab ? "S" : (c && c.f) || "R").fontSize(cab ? 8.5 : 9.8).fillColor(cab ? C.muted : (c && c.color) || C.navy)
          .text(t || "", x + pad, yy + pad, { width: anchos[i] - 2 * pad, lineGap: 2, characterSpacing: cab ? 0.4 : 0 });
        x += anchos[i];
      });
      doc.rect(M, yy + h - 0.7, ANCHO, 0.7).fill(C.line);
      doc.y = yy + h; doc.x = M;
    };
    fila(cabecera, true); filas.forEach(f => fila(f));
    doc.moveDown(0.4);
  };

  for (const s of secciones(d)) {
    if (s.id === "declaracion" || s.id === "situacion") espacio(190); // título y contenido siempre juntos
    titulo(s.titulo);
    if (s.id === "generales") tabla(["DATO", "INFORMACIÓN"], s.generales.map(g => [{ t: g[0], color: C.muted }, { t: g[1], f: "S" }]), [0.36, 0.64]);
    if (s.id === "requisitos") {
      tabla(["REQUISITO", "MI SITUACIÓN", "ESTADO"], d.requisitos.map(r => [{ t: r.requisito, f: "S" }, r.situacion, { t: ETIQUETA[r.estado], f: "S", color: COLOR_EST[r.estado] }]), [0.26, 0.52, 0.22]);
      parrafo((d.pais === "ES" ? "La decisión final sobre los requisitos la toma la administración de la comunidad autónoma." : "La decisión final la toma " + paises.pais(d.pais).organismo.replace(/\btu\b/g, "su").replace(/\bte\b/g, "la") + "."), { s: 9, c: C.muted });
    }
    if (s.id === "perfil") parrafo(d.perfil);
    if (s.id === "experiencia") d.experiencia.forEach((x, i) => {
      espacio(90);
      if (i) doc.moveDown(0.6);
      const yy = doc.y;
      doc.rect(M, yy, 3, 16).fill(grad(M, M + 3));
      doc.font("S").fontSize(12).fillColor(C.navy).text([x.puesto, x.lugar].filter(Boolean).join(" · "), M + 12, yy, { width: ANCHO - 12 });
      const meta = [periodo(x), x.jornada, x.horas && "unas " + x.horas + " horas"].filter(Boolean).join("   ·   ");
      if (meta) doc.font("R").fontSize(9.5).fillColor(C.muted).text(meta, M + 12, doc.y + 2, { width: ANCHO - 12 });
      if (x.tareas.length) { subt("Funciones y tareas"); x.tareas.forEach(t => vinieta(t)); }
      if (x.herramientas.length) { subt("Herramientas, productos y equipos"); parrafo(x.herramientas.join(" · "), { x: M + 14, w: ANCHO - 14 }); }
      if (x.normas.length) { subt("Normas de seguridad, higiene y calidad que aplico"); x.normas.forEach(t => vinieta(t)); }
    });
    if (s.id === "estandar") {
      const b = bloquesEstandar(d);
      parrafo(textoReferencia(b), { s: 10, c: "#3a4060" });
      doc.moveDown(0.3);
      parrafo(`Hablamos de ${b.contadas} de las ${b.total} actividades del estándar. Las que dicen «Todavía no lo contaste» conviene completarlas con tu asesor/a o en una nueva charla con CURO Oficio.`, { s: 9.5, c: C.muted });
      b.unidades.forEach(u => {
        espacio(120); doc.moveDown(0.6);
        const yy = doc.y;
        doc.roundedRect(M, yy, ANCHO, 0.1, 0).fill(C.line);
        doc.font("B").fontSize(9.5).fillColor(C.tealOscuro).text(u.codigo, M, yy + 6, { lineBreak: false });
        doc.font("S").fontSize(10.5).fillColor(C.navy).text(u.nombre, M + 64, yy + 5, { width: ANCHO - 64 });
        doc.y += 6; doc.x = M;
        tabla(["ACTIVIDAD DEL ESTÁNDAR", "LO QUE HAGO", "MI NIVEL"], u.actividades.map(a => [
          { t: a.rp + ". " + a.oficial, c: "#3a4060" },
          a.hago ? { t: a.hago } : { t: "Todavía no lo contaste", color: C.muted },
          { cajas: true }
        ]), [0.39, 0.39, 0.22]);
      });
      espacio(120); // la leyenda de los 4 niveles siempre entera en la misma página
      parrafo(LEYENDA, { s: 9.5, f: "S" });
      biblioteca.INDICADORES.forEach(t => parrafo(t, { s: 9.5, c: "#3a4060", x: M + 12, w: ANCHO - 12 }));
    }
    if (s.id === "competencias") d.competencias.forEach(c => {
      doc.font("S").fontSize(10.5);
      espacio(40);
      doc.fillColor(C.navy).text(c.area, M, doc.y, { width: ANCHO });
      parrafo(c.descripcion, { c: "#3a4060" });
      doc.moveDown(0.4);
    });
    if (s.id === "situacion") {
      espacio(150);
      subt("Qué pasó"); parrafo(d.situacion.situacion || "A completar", { x: M + 14, w: ANCHO - 14 });
      subt("Cómo lo resolví"); parrafo(d.situacion.como || "A completar", { x: M + 14, w: ANCHO - 14 });
    }
    if (s.id === "formacion") {
      if (d.formacion.length) tabla(["CURSO", "CENTRO", "AÑO", "HORAS"], d.formacion.map(f => [{ t: f.curso, f: "S" }, f.centro || "—", f.anio || "—", f.horas || "—"]), [0.42, 0.32, 0.12, 0.14]);
      else parrafo("Por ahora no hay cursos registrados. Si hiciste alguno, aunque no sea oficial, agrégalo: suma horas y ayuda en la evaluación.", { c: C.muted });
    }
    if (s.id === "documentos") {
      d.documentos.forEach(x => {
        doc.font("R").fontSize(10.5);
        const h = doc.heightOfString(x.documento + (x.para ? " — " + x.para : ""), { width: ANCHO - 26, lineGap: 3 });
        espacio(h + 6);
        const yy = doc.y;
        doc.roundedRect(M, yy + 1, 11, 11, 2).lineWidth(1).stroke(x.tiene ? C.tealOscuro : C.muted);
        if (x.tiene) doc.moveTo(M + 2.5, yy + 6.5).lineTo(M + 5, yy + 9.5).lineTo(M + 9, yy + 3.5).lineWidth(1.4).stroke(C.tealOscuro);
        doc.font("S").fillColor(C.navy).text(x.documento, M + 22, yy, { width: ANCHO - 22, lineGap: 3, continued: !!x.para });
        if (x.para) doc.font("R").fillColor("#3a4060").text(" — " + x.para);
        doc.y += 4;
      });
      parrafo("Marcado: documentos que ya tienes. Sin marcar: documentos para conseguir.", { s: 9, c: C.muted });
    }
    if (s.id === "pendientes") d.pendientes.forEach(t => vinieta(t, M));
    if (s.id === "declaracion") {
      parrafo(DECLARACION);
      doc.moveDown(2.2);
      const yy = doc.y, mitad = ANCHO / 2 - 12;
      doc.rect(M, yy, mitad, 0.8).fill(C.navy); doc.rect(M + mitad + 24, yy, mitad, 0.8).fill(C.navy);
      doc.font("R").fontSize(9).fillColor(C.muted).text("Firma", M, yy + 6).text("Lugar y fecha", M + mitad + 24, yy + 6);
      doc.y = yy + 24;
    }
  }

  // Cabecera y pie en las páginas interiores
  const rango = doc.bufferedPageRange();
  for (let i = 1; i < rango.count; i++) {
    doc.switchToPage(i);
    const mb = doc.page.margins.bottom; doc.page.margins.bottom = 0;
    doc.rect(0, 0, W, 4).fill(grad(0, W));
    doc.font("S").fontSize(8.5).fillColor(C.navy).text("CURO Oficio · " + tituloDe(d), M, 32, { lineBreak: false });
    if (d.nombre) doc.font("R").fontSize(8.5).fillColor(C.muted).text(d.nombre, M, 32, { width: ANCHO, align: "right", lineBreak: false });
    doc.rect(M, 48, ANCHO, 0.7).fill(C.line);
    doc.rect(M, H - 46, ANCHO, 0.7).fill(C.line);
    doc.font("R").fontSize(8).fillColor(C.muted).text("© 2026 CURO Group · Documento de preparación, no oficial", M, H - 36, { lineBreak: false });
    doc.text(`Página ${i + 1} de ${rango.count}`, M, H - 36, { width: ANCHO, align: "right", lineBreak: false });
    doc.page.margins.bottom = mb;
  }

  return new Promise((ok, mal) => {
    const partes = [];
    doc.on("data", p => partes.push(p)); doc.on("end", () => ok(Buffer.concat(partes))); doc.on("error", mal);
    doc.end();
  });
}

/* =================================================================== WORD */
async function word(datos) {
  const D = require("docx");
  const d = normalizar(datos);
  const hex = c => c.replace("#", "");
  const FUENTE = "Arial";
  const t = (text, o = {}) => new D.TextRun({ text, font: FUENTE, size: (o.s || 10.5) * 2, bold: !!o.b, color: hex(o.c || C.navy), characterSpacing: o.sp });
  const p = (runs, o = {}) => new D.Paragraph({ children: Array.isArray(runs) ? runs : [runs], spacing: { after: o.after ?? 120, before: o.before ?? 0, line: o.line || 290, lineRule: D.LineRuleType.AUTO }, indent: o.indent ? { left: o.indent } : undefined, alignment: o.align, keepNext: o.keepNext });
  const vin = (s) => new D.Paragraph({ children: [t(s)], bullet: { level: 0 }, spacing: { after: 60, line: 280, lineRule: D.LineRuleType.AUTO } });
  const borde = { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line) };
  const sinBorde = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const tabla = (cab, filas, prop) => new D.Table({
    width: { size: 100, type: D.WidthType.PERCENTAGE },
    columnWidths: prop.map(x => Math.round(x * 9000)),
    borders: { top: sinBorde, left: sinBorde, right: sinBorde, bottom: borde, insideHorizontal: borde, insideVertical: sinBorde },
    rows: [cab, ...filas].map((f, ri) => new D.TableRow({
      tableHeader: ri === 0,
      children: f.map((c, i) => {
        const o = typeof c === "object" ? c : { t: c };
        return new D.TableCell({
          width: { size: Math.round(prop[i] * 100), type: D.WidthType.PERCENTAGE },
          shading: ri === 0 ? { type: D.ShadingType.CLEAR, color: "auto", fill: hex(C.fondo) } : undefined,
          margins: { top: 90, bottom: 90, left: 110, right: 110 },
          children: [p(t(o.t || "", { s: ri === 0 ? 8.5 : 9.8, b: ri === 0 || o.b, c: ri === 0 ? C.muted : o.c }), { after: 0 })]
        });
      })
    }))
  });

  /* ----- Portada ----- */
  const portada = [
    new D.Paragraph({ children: [new D.ImageRun({ type: "png", data: LOGO(), transformation: { width: 50, height: 57 } }), t("   CURO GROUP", { s: 14, b: true, sp: 8 })], spacing: { after: 0 } }),
    p(t("Descubre lo que importa", { s: 9, c: C.muted }), { indent: 900, after: 2300 }),
    p(t(paises.pais(d.pais).kicker, { s: 9.5, b: true, c: C.tealOscuro, sp: 24 }), { after: 200 }),
    p(t(tituloDe(d), { s: 32, b: true }), { after: 200, line: 250 }),
    new D.Paragraph({ children: [t(" ")], border: { bottom: { style: D.BorderStyle.SINGLE, size: 24, color: hex(C.blue), space: 1 } }, indent: { right: 7000 }, spacing: { after: 400 } }),
    p(t(d.nombre || "Nombre y apellidos", { s: 20, b: true }), { after: 80 }),
    p(t(d.oficio, { s: 14, c: C.muted }), { after: d.cualificaciones.length ? 120 : 1800 }),
    ...(d.cualificaciones.length ? [p(t("Cualificación de referencia: " + d.cualificaciones.join(" · "), { s: 10.5, b: true, c: C.tealOscuro }), { after: 1600 })] : []),
    tabla([{ t: "FICHA" }, { t: "" }], [
      [{ t: paises.pais(d.pais).region, c: C.muted }, { t: d.comunidad || "A completar", b: true }],
      [{ t: "Experiencia en el oficio", c: C.muted }, { t: [d.anios && d.anios + " años", d.horas && "unas " + d.horas + " horas"].filter(Boolean).join(" · ") || "A completar", b: true }],
      [{ t: "Fecha de elaboración", c: C.muted }, { t: fechaHoy(), b: true }]
    ], [0.36, 0.64]),
    p(t(avisoDe(d), { s: 8.5, c: C.muted }), { before: 600 })
  ];

  /* ----- Contenido ----- */
  const cuerpo = [];
  let n = 0;
  const titulo = s => {
    n++;
    cuerpo.push(new D.Paragraph({
      children: [t(String(n).padStart(2, "0") + "   ", { s: 10, b: true, c: C.teal }), t(s, { s: 15, b: true })],
      heading: D.HeadingLevel.HEADING_1, keepNext: true,
      border: { bottom: { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line), space: 4 } },
      spacing: { before: n > 1 ? 360 : 0, after: 200 }
    }));
  };
  const subt = s => cuerpo.push(p(t(s.toUpperCase(), { s: 9, b: true, c: C.tealOscuro, sp: 16 }), { before: 140, after: 60, keepNext: true }));

  for (const s of secciones(d)) {
    titulo(s.titulo);
    if (s.id === "generales") cuerpo.push(tabla(["DATO", "INFORMACIÓN"], s.generales.map(g => [{ t: g[0], c: C.muted }, { t: g[1], b: true }]), [0.36, 0.64]));
    if (s.id === "requisitos") {
      cuerpo.push(tabla(["REQUISITO", "MI SITUACIÓN", "ESTADO"], d.requisitos.map(r => [{ t: r.requisito, b: true }, r.situacion, { t: ETIQUETA[r.estado], b: true, c: COLOR_EST[r.estado] }]), [0.26, 0.52, 0.22]));
      cuerpo.push(p(t((d.pais === "ES" ? "La decisión final sobre los requisitos la toma la administración de la comunidad autónoma." : "La decisión final la toma " + paises.pais(d.pais).organismo.replace(/\btu\b/g, "su").replace(/\bte\b/g, "la") + "."), { s: 9, c: C.muted }), { before: 120 }));
    }
    if (s.id === "perfil") cuerpo.push(p(t(d.perfil)));
    if (s.id === "experiencia") d.experiencia.forEach((x, i) => {
      cuerpo.push(p(t([x.puesto, x.lugar].filter(Boolean).join(" · "), { s: 12, b: true }), { before: i ? 240 : 0, after: 40, keepNext: true }));
      const meta = [periodo(x), x.jornada, x.horas && "unas " + x.horas + " horas"].filter(Boolean).join("   ·   ");
      if (meta) cuerpo.push(p(t(meta, { s: 9.5, c: C.muted }), { keepNext: true }));
      if (x.tareas.length) { subt("Funciones y tareas"); x.tareas.forEach(v => cuerpo.push(vin(v))); }
      if (x.herramientas.length) { subt("Herramientas, productos y equipos"); cuerpo.push(p(t(x.herramientas.join(" · ")))); }
      if (x.normas.length) { subt("Normas de seguridad, higiene y calidad que aplico"); x.normas.forEach(v => cuerpo.push(vin(v))); }
    });
    if (s.id === "estandar") {
      const b = bloquesEstandar(d);
      cuerpo.push(p(t(textoReferencia(b), { s: 10, c: "#3a4060" })));
      cuerpo.push(p(t(`Hablamos de ${b.contadas} de las ${b.total} actividades del estándar. Las que dicen «Todavía no lo contaste» conviene completarlas con tu asesor/a o en una nueva charla con CURO Oficio.`, { s: 9.5, c: C.muted })));
      b.unidades.forEach(u => {
        cuerpo.push(p([t(u.codigo + "   ", { s: 9.5, b: true, c: C.tealOscuro }), t(u.nombre, { s: 10.5, b: true })], { before: 240, after: 100, keepNext: true }));
        cuerpo.push(tabla(["ACTIVIDAD DEL ESTÁNDAR", "LO QUE HAGO", "MI NIVEL"], u.actividades.map(a => [
          { t: a.rp + ". " + a.oficial, c: "#3a4060" },
          a.hago ? { t: a.hago } : { t: "Todavía no lo contaste", c: C.muted },
          { t: "☐ 1  ☐ 2  ☐ 3  ☐ 4", c: C.muted }
        ]), [0.4, 0.4, 0.2]));
      });
      cuerpo.push(p(t(LEYENDA, { s: 9.5, b: true }), { before: 240 }));
      biblioteca.INDICADORES.forEach(x => cuerpo.push(p(t(x, { s: 9.5, c: "#3a4060" }), { after: 40, indent: 240 })));
    }
    if (s.id === "competencias") d.competencias.forEach(c => {
      cuerpo.push(p(t(c.area, { b: true }), { after: 40, keepNext: true }));
      cuerpo.push(p(t(c.descripcion, { c: "#3a4060" }), { after: 180 }));
    });
    if (s.id === "situacion") {
      subt("Qué pasó"); cuerpo.push(p(t(d.situacion.situacion || "A completar"), { keepNext: true }));
      subt("Cómo lo resolví"); cuerpo.push(p(t(d.situacion.como || "A completar")));
    }
    if (s.id === "formacion") {
      if (d.formacion.length) cuerpo.push(tabla(["CURSO", "CENTRO", "AÑO", "HORAS"], d.formacion.map(f => [{ t: f.curso, b: true }, f.centro || "—", f.anio || "—", f.horas || "—"]), [0.42, 0.32, 0.12, 0.14]));
      else cuerpo.push(p(t("Por ahora no hay cursos registrados. Si hiciste alguno, aunque no sea oficial, agrégalo: suma horas y ayuda en la evaluación.", { c: C.muted })));
    }
    if (s.id === "documentos") {
      d.documentos.forEach(x => cuerpo.push(p([t(x.tiene ? "☑  " : "☐  ", { s: 12, c: x.tiene ? C.tealOscuro : C.muted }), t(x.documento, { b: true }), ...(x.para ? [t(" — " + x.para, { c: "#3a4060" })] : [])], { after: 80 })));
      cuerpo.push(p(t("Marcado: documentos que ya tienes. Sin marcar: documentos para conseguir.", { s: 9, c: C.muted }), { before: 80 }));
    }
    if (s.id === "pendientes") d.pendientes.forEach(v => cuerpo.push(vin(v)));
    if (s.id === "declaracion") {
      cuerpo.push(p(t(DECLARACION), { after: 900 }));
      cuerpo.push(new D.Table({
        width: { size: 100, type: D.WidthType.PERCENTAGE },
        borders: { top: { style: D.BorderStyle.SINGLE, size: 6, color: hex(C.navy) }, left: sinBorde, right: sinBorde, bottom: sinBorde, insideHorizontal: sinBorde, insideVertical: { style: D.BorderStyle.SINGLE, size: 48, color: "FFFFFF" } },
        rows: [new D.TableRow({ children: ["Firma", "Lugar y fecha"].map(x => new D.TableCell({ width: { size: 50, type: D.WidthType.PERCENTAGE }, children: [p(t(x, { s: 9, c: C.muted }), { after: 0, before: 60 })] })) })]
      }));
    }
  }

  const doc = new D.Document({
    creator: "CURO Oficio · CURO Group",
    title: tituloDe(d) + (d.nombre ? " · " + d.nombre : ""),
    styles: { default: { document: { run: { font: FUENTE, size: 21, color: hex(C.navy) } } } },
    numbering: { config: [] },
    sections: [
      { properties: { page: { margin: { top: 1300, bottom: 1100, left: 1134, right: 1134 } } }, children: portada },
      {
        properties: { page: { margin: { top: 1300, bottom: 1100, left: 1134, right: 1134 } } },
        headers: { default: new D.Header({ children: [new D.Paragraph({
          children: [t("CURO Oficio · " + tituloDe(d), { s: 8.5, b: true }), ...(d.nombre ? [new D.TextRun({ children: [new D.Tab(), d.nombre], font: FUENTE, size: 17, color: hex(C.muted) })] : [])],
          tabStops: [{ type: D.TabStopType.RIGHT, position: D.TabStopPosition.MAX }],
          border: { bottom: { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line), space: 4 } }
        })] }) },
        footers: { default: new D.Footer({ children: [new D.Paragraph({
          children: [t("© 2026 CURO Group · Documento de preparación, no oficial", { s: 8, c: C.muted }),
            new D.TextRun({ children: [new D.Tab(), "Página ", D.PageNumber.CURRENT, " de ", D.PageNumber.TOTAL_PAGES], font: FUENTE, size: 16, color: hex(C.muted) })],
          tabStops: [{ type: D.TabStopType.RIGHT, position: D.TabStopPosition.MAX }],
          border: { top: { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line), space: 4 } }
        })] }) },
        children: cuerpo
      }
    ]
  });
  return D.Packer.toBuffer(doc);
}

module.exports = { pdf, word, normalizar };
