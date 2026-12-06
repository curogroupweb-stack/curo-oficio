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
const { carpeta } = require("./_carpeta.js");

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
      jornada: txt(x.jornada), horas: txt(x.horas), tipo: txt(x.tipo).toLowerCase(),
      tareas: listaTxt(x.tareas), herramientas: listaTxt(x.herramientas), normas: listaTxt(x.normas)
    })).filter(x => x.puesto || x.lugar || x.tareas.length),
    competencias: lista(d.competencias).map(c => ({ area: txt(c.area), descripcion: txt(c.descripcion) })).filter(c => c.area || c.descripcion),
    situacion: d.situacion_resuelta && (txt(d.situacion_resuelta.situacion) || txt(d.situacion_resuelta.como)) ?
      { situacion: txt(d.situacion_resuelta.situacion), como: txt(d.situacion_resuelta.como) } : null,
    formacion: lista(d.formacion).map(f => ({ curso: txt(f.curso), centro: txt(f.centro), anio: txt(f.anio), horas: txt(f.horas) })).filter(f => f.curso),
    documentos: lista(d.documentos).map(x => ({ documento: txt(x.documento), para: txt(x.para_que), tiene: x.tiene === true })).filter(x => x.documento),
    pendientes: listaTxt(d.pendientes),
    idiomas: { materna: txt(d.idiomas && d.idiomas.materna), otros: lista(d.idiomas && d.idiomas.otros).map(o => ({ idioma: txt(o && o.idioma || o), nivel: txt(o && o.nivel) })).filter(o => o.idioma) },
    digitales: txt(d.competencias_digitales), conducir: txt(d.permiso_conducir),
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
// Colores de las etiquetas de la carpeta: [texto, fondo]
const COLOR_ETQ = { curo: ["#1d6f6b", "#e2f4f3"], borrador: ["#2f5ae8", "#e8eefd"], tu: ["#6636e0", "#efe9fc"], firma: ["#121a3a", "#e6e8f0"] };
const PARTES = (cp) => [
  { n: 1, titulo: "Tu " + "dossier", sub: "Tu experiencia contada como la pide la administración. Te sirve para la entrevista con la persona asesora.", m: "curo" },
  { n: 2, titulo: "Papeles y cómo presentarlos", sub: "Qué documentos se presentan, quién los hace, dónde se descargan y los pasos de la solicitud.", m: "curo" },
  { n: 3, titulo: cp.completo ? "Borradores listos para firmar" : "Plantillas para completar", sub: cp.completo ? "Tus papeles ya escritos con tus datos: revísalos, pásalos al modelo oficial y fírmalos." : "Una hoja guía por cada papel, con lo que va en cada espacio.", m: cp.completo ? "borrador" : "tu" }
];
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
  if (d.documentos.length) s.push({ id: "documentos", titulo: "Papeles que ya tienes y que te faltan" });
  if (d.pendientes.length) s.push({ id: "pendientes", titulo: "Datos que faltan completar" });
  s.push({ id: "declaracion", titulo: "Declaración y firma" });
  return s;
}

/* =================================================================== PDF */
function pdf(datos, op = {}) {
  const PDFDocument = require("pdfkit");
  const d = normalizar(datos);
  const cp = carpeta(d, op);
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
  const tabla = (cabecera, filas, prop, alto = 0) => {
    const anchos = prop.map(p => p * ANCHO), pad = 7;
    const fila = (celdas, cab) => {
      const altos = celdas.map((c, i) => {
        if (c && c.cajas) return 12;
        const t = typeof c === "object" ? c.t : c;
        doc.font(cab ? "S" : (c && c.f) || "R").fontSize(cab ? 8.5 : 9.8);
        let hh = doc.heightOfString(t || " ", { width: anchos[i] - 2 * pad, lineGap: 2 });
        if (c && typeof c === "object" && c.sub) { doc.font("R").fontSize(8.5); hh += 3 + doc.heightOfString(c.sub, { width: anchos[i] - 2 * pad, lineGap: 1.5 }); }
        return hh;
      });
      const h = Math.max(Math.max(...altos) + 2 * pad, cab ? 0 : alto);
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
        if (c && typeof c === "object" && c.sub) doc.font("R").fontSize(8.5).fillColor(C.muted).text(c.sub, x + pad, doc.y + 3, { width: anchos[i] - 2 * pad, lineGap: 1.5 });
        if (alto && !cab) doc.rect(x, yy, 0.6, h).fill(C.line);
        x += anchos[i];
      });
      if (alto && !cab) doc.rect(M + ANCHO - 0.6, yy, 0.6, h).fill(C.line);
      doc.rect(M, yy + h - 0.7, ANCHO, 0.7).fill(C.line);
      doc.y = yy + h; doc.x = M;
    };
    fila(cabecera, true); filas.forEach(f => fila(f));
    doc.moveDown(0.4);
  };


  /* ----- Bloques de la carpeta (guía, papeles, plantillas, índice) ----- */
  const etiqueta = (m, x = M, yy = doc.y) => {
    const [col, fondo] = COLOR_ETQ[m]; const texto = cp.ETQ[m];
    doc.font("B").fontSize(7.5);
    const w = doc.widthOfString(texto, { characterSpacing: 0.6 }) + 18;
    doc.roundedRect(x, yy, w, 17, 8.5).fill(fondo);
    doc.fillColor(col).text(texto, x + 9, yy + 5, { characterSpacing: 0.6, lineBreak: false });
    return w;
  };
  const tituloSimple = t => {
    espacio(110);
    if (doc.y > doc.page.margins.top + 5) doc.moveDown(0.8);
    doc.font("B").fontSize(16).fillColor(C.navy).text(t, M, doc.y, { width: ANCHO });
    doc.rect(M, doc.y + 4, ANCHO, 1).fill(C.line);
    doc.y += 14; doc.x = M;
  };
  const sub2 = t => { espacio(130); doc.moveDown(0.6); doc.font("S").fontSize(9).fillColor(C.tealOscuro).text(t.toUpperCase(), M, doc.y, { characterSpacing: 0.8, width: ANCHO }); doc.moveDown(0.35); };
  const casilla = (x, yy, col = C.muted) => doc.roundedRect(x, yy, 11, 11, 2).lineWidth(1).stroke(col);
  const portadilla = parte => {
    doc.addPage();
    const top = 150;
    doc.rect(M, top, 6, 220).fill(grad(M, M + 6));
    doc.font("S").fontSize(10).fillColor(C.tealOscuro).text("PARTE " + parte.n, M + 26, top + 4, { characterSpacing: 2 });
    doc.font("B").fontSize(34).fillColor(C.navy).text(parte.titulo, M + 26, top + 26, { width: ANCHO - 60, lineGap: 2 });
    doc.font("R").fontSize(12.5).fillColor(C.muted).text(parte.sub, M + 26, doc.y + 14, { width: ANCHO - 90, lineGap: 4 });
    etiqueta(parte.m, M + 26, doc.y + 22);
    doc.addPage();
  };
  const bloque = b => {
    if (b.tipo === "h") return tituloSimple(b.t);
    if (b.tipo === "h2") return sub2(b.t);
    if (b.tipo === "salto") { doc.addPage(); return; }
    if (b.tipo === "etiqueta") { espacio(30); etiqueta(b.m); doc.y += 26; doc.x = M; return; }
    if (b.tipo === "p") return parrafo(b.t, { s: b.s || 10.5 });
    if (b.tipo === "nota") { doc.moveDown(0.3); return parrafo(b.t, { s: 9, c: b.f ? C.navy : C.muted, f: b.f || "R" }); }
    if (b.tipo === "lista") return b.items.forEach(t => vinieta(t, M));
    if (b.tipo === "tabla") { espacio(b.antes || 60); return tabla(b.cab, b.filas, b.prop, b.alto || 0); }
    if (b.tipo === "dos") {
      const g = 14, w = (ANCHO - g) / 2, pad = 14;
      const alto = lado => { doc.font("S").fontSize(11); let h = 22 + 8; doc.font("R").fontSize(9.8); lado.items.forEach(t => h += doc.heightOfString(t, { width: w - 2 * pad - 16, lineGap: 2 }) + 7); return h + pad; };
      const h = Math.max(alto(b.izq), alto(b.der)) + 10;
      espacio(h + 10);
      const y0 = doc.y;
      [b.izq, b.der].forEach((lado, i) => {
        const x = M + i * (w + g), [col, fondo] = COLOR_ETQ[lado.marca];
        doc.roundedRect(x, y0, w, h, 10).fill(fondo);
        doc.font("B").fontSize(11.5).fillColor(col).text(lado.titulo, x + pad, y0 + pad, { width: w - 2 * pad });
        let yy = y0 + pad + 26;
        lado.items.forEach(t => {
          doc.circle(x + pad + 3, yy + 5.5, 2.2).fill(col);
          doc.font("R").fontSize(9.8).fillColor(C.navy).text(t, x + pad + 16, yy, { width: w - 2 * pad - 16, lineGap: 2 });
          yy = doc.y + 7;
        });
      });
      doc.y = y0 + h + 6; doc.x = M; return;
    }
    if (b.tipo === "leyenda") return b.items.forEach(([m, t]) => {
      espacio(30); const yy = doc.y; const w = etiqueta(m, M, yy);
      doc.font("R").fontSize(9.5).fillColor(C.navy);
      const x = M + Math.max(w, 150) + 12;
      doc.text(t, x, yy + 3, { width: M + ANCHO - x, lineGap: 2 });
      doc.y = Math.max(doc.y, yy + 17) + 5; doc.x = M;
    });
    if (b.tipo === "pasos") return b.items.forEach(([t, dd], i) => {
      const fs = b.chico ? 9.3 : 10;
      doc.font("R").fontSize(fs);
      const hh = doc.heightOfString(dd, { width: ANCHO - 34, lineGap: 2.5 }) + (b.chico ? 16 : 22);
      espacio(hh + 6);
      const yy = doc.y;
      doc.circle(M + 10, yy + 9, 10).fill(grad(M, M + 20));
      doc.font("B").fontSize(9.5).fillColor("#ffffff").text(String(i + 1), M, yy + 4, { width: 20, align: "center" });
      doc.font("S").fontSize(10.8).fillColor(C.navy).text(t, M + 34, yy + 2, { width: ANCHO - 34 });
      doc.font("R").fontSize(fs).fillColor("#3a4060").text(dd, M + 34, doc.y + 1, { width: ANCHO - 34, lineGap: b.chico ? 1.5 : 2.5 });
      doc.y += b.chico ? 6 : 9; doc.x = M;
    });
    if (b.tipo === "instr") {
      doc.font("R").fontSize(9.5);
      const hs = b.items.map(t => doc.heightOfString(t, { width: ANCHO - 54, lineGap: 2 }) + 4);
      const h = hs.reduce((a, x) => a + x, 0) + 36;
      espacio(h + 8);
      const y0 = doc.y;
      doc.roundedRect(M, y0, ANCHO, h, 8).fill(C.fondo);
      doc.font("S").fontSize(9).fillColor(C.tealOscuro).text("QUÉ HACER CON ESTA HOJA", M + 14, y0 + 11, { characterSpacing: 0.8 });
      let yy = y0 + 28;
      b.items.forEach((t, i) => {
        doc.font("B").fontSize(9.5).fillColor(C.tealOscuro).text((i + 1) + ".", M + 14, yy, { lineBreak: false });
        doc.font("R").fontSize(9.5).fillColor(C.navy).text(t, M + 34, yy, { width: ANCHO - 54, lineGap: 2 });
        yy = doc.y + 4;
      });
      doc.y = y0 + h + 10; doc.x = M; return;
    }
    if (b.tipo === "campos") {
      const LW = 150, VW = ANCHO - LW - (b.grupo ? 24 : 0), x0 = M + (b.grupo ? 12 : 0);
      const largo = l => /actividades|lo que hac|funciones/i.test(l);
      const medir = ([l, v, hint]) => {
        doc.font("S").fontSize(10);
        if (v) return Math.max(doc.heightOfString(v, { width: VW - 10, lineGap: 2 }), 12) + 12;
        return largo(l) ? 70 : 30;
      };
      const total = b.items.reduce((a, it) => a + medir(it), 0) + (b.grupo ? 16 : 0);
      espacio(Math.min(total, 120) + 6);
      const y0 = doc.y; let yy = y0 + (b.grupo ? 8 : 0), partido = false;
      b.items.forEach(it => {
        const [l, v, hint] = it; let h = medir(it);
        if (yy + h > limite()) { doc.addPage(); yy = doc.y; partido = true; }
        doc.font("R").fontSize(9).fillColor(C.muted).text(l, x0, yy + 4, { width: LW - 10 });
        if (v) doc.font("S").fontSize(10).fillColor(C.navy).text(v, x0 + LW, yy + 3, { width: VW - 10, lineGap: 2 });
        else {
          if (hint) doc.font("R").fontSize(7.8).fillColor("#9aa0b8").text(hint, x0 + LW, yy + 2, { width: VW - 10 });
          const lineas = largo(l) ? 3 : 1;
          for (let k = 0; k < lineas; k++) doc.rect(x0 + LW, yy + h - 6 - k * 20, VW - 10, 0.7).fill("#b9bfd3");
        }
        yy += h;
      });
      if (b.grupo && !partido) { doc.roundedRect(M, y0, ANCHO, yy - y0 + 8, 8).lineWidth(0.8).stroke(C.line); yy += 8; }
      doc.y = yy + 8; doc.x = M; return;
    }
    if (b.tipo === "checks") return b.items.forEach(([t]) => {
      doc.font("R").fontSize(10.5); const h = doc.heightOfString(t, { width: ANCHO - 22, lineGap: 3 });
      espacio(h + 6); const yy = doc.y; casilla(M, yy + 1);
      doc.fillColor(C.navy).text(t, M + 22, yy, { width: ANCHO - 22, lineGap: 3 }); doc.y += 5;
    });
    if (b.tipo === "orden") return b.items.forEach(([t, estado, m], i) => {
      const n = (b.desde || 1) + i;
      doc.font("S").fontSize(10.5); const h = doc.heightOfString(t, { width: ANCHO - 200, lineGap: 2 }) + 14;
      espacio(h);
      const yy = doc.y;
      doc.font("B").fontSize(10).fillColor(C.teal).text(String(n).padStart(2, "0"), M, yy + 7, { lineBreak: false });
      casilla(M + 26, yy + 7);
      doc.font("S").fontSize(10.5).fillColor(C.navy).text(t, M + 46, yy + 6, { width: ANCHO - 200, lineGap: 2 });
      doc.font("S").fontSize(8.5).fillColor(COLOR_ETQ[m][0]).text(estado, M + ANCHO - 145, yy + 8, { width: 145, align: "right" });
      doc.rect(M, yy + h, ANCHO, 0.6).fill(C.line);
      doc.y = yy + h + 2; doc.x = M;
    });
    if (b.tipo === "enlaces") return b.items.forEach(([t, url]) => {
      espacio(32);
      doc.font("S").fontSize(9.8).fillColor(C.navy).text(t, M, doc.y, { width: ANCHO });
      doc.font("R").fontSize(8.3).fillColor(C.blue).text(url, M, doc.y + 1, { width: ANCHO, link: url, underline: false });
      doc.y += 6;
    });
    if (b.tipo === "firma") {
      espacio(80); doc.moveDown(2.4);
      const yy = doc.y, mitad = ANCHO / 2 - 12;
      doc.rect(M, yy, mitad, 0.8).fill(C.navy); doc.rect(M + mitad + 24, yy, mitad, 0.8).fill(C.navy);
      doc.font("R").fontSize(9).fillColor(C.muted).text(b.items[0], M, yy + 6).text(b.items[1], M + mitad + 24, yy + 6);
      doc.y = yy + 26; doc.x = M;
    }
  };

  // Guía inicial y portada de la Parte 1
  cp.guia.forEach(bloque);
  const partes = PARTES(cp);
  portadilla(partes[0]);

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

  // Parte 2, Parte 3 e índice final
  portadilla(partes[1]); cp.papeles.forEach(bloque);
  portadilla(partes[2]); cp.plantillas.forEach(bloque);
  doc.addPage(); cp.indice.forEach(bloque);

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
async function word(datos, op = {}) {
  const D = require("docx");
  const d = normalizar(datos);
  const cp = carpeta(d, op);
  const hex = c => c.replace("#", "");
  const FUENTE = "Arial";
  const t = (text, o = {}) => new D.TextRun({ text, font: FUENTE, size: (o.s || 10.5) * 2, bold: !!o.b, color: hex(o.c || C.navy), characterSpacing: o.sp });
  const p = (runs, o = {}) => new D.Paragraph({ children: Array.isArray(runs) ? runs : [runs], spacing: { after: o.after ?? 120, before: o.before ?? 0, line: o.line || 290, lineRule: D.LineRuleType.AUTO }, indent: o.indent ? { left: o.indent } : undefined, alignment: o.align, keepNext: o.keepNext });
  const vin = (s) => new D.Paragraph({ children: [t(s)], bullet: { level: 0 }, spacing: { after: 60, line: 280, lineRule: D.LineRuleType.AUTO } });
  const borde = { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line) };
  const sinBorde = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const tabla = (cab, filas, prop, alto = 0) => new D.Table({
    width: { size: 100, type: D.WidthType.PERCENTAGE },
    columnWidths: prop.map(x => Math.round(x * 9000)),
    borders: { top: sinBorde, left: sinBorde, right: sinBorde, bottom: borde, insideHorizontal: borde, insideVertical: sinBorde },
    rows: [cab, ...filas].map((f, ri) => new D.TableRow({
      tableHeader: ri === 0, cantSplit: true,
      height: alto && ri ? { value: alto * 20, rule: D.HeightRule.ATLEAST } : undefined,
      children: f.map((c, i) => {
        const o = typeof c === "object" ? c : { t: c };
        return new D.TableCell({
          width: { size: Math.round(prop[i] * 100), type: D.WidthType.PERCENTAGE },
          shading: ri === 0 ? { type: D.ShadingType.CLEAR, color: "auto", fill: hex(C.fondo) } : undefined,
          margins: { top: 90, bottom: 90, left: 110, right: 110 },
          children: String(o.t || "").split("\n").map(linea => p(t(linea, { s: ri === 0 ? 8.5 : 9.8, b: ri === 0 || o.b || o.f === "S", c: ri === 0 ? C.muted : o.c }), { after: 0 }))
            .concat(o.sub ? [p(t(o.sub, { s: 8.5, c: C.muted }), { after: 0, before: 40 })] : [])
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

  /* ----- Bloques de la carpeta ----- */
  const conFondo = (m, runs, o = {}) => new D.Paragraph({ children: runs, shading: { type: D.ShadingType.CLEAR, color: "auto", fill: hex(COLOR_ETQ[m][1]) }, spacing: { after: o.after ?? 60, before: o.before ?? 0 }, indent: { left: 120, right: 120 } });
  const etiquetaW = m => new D.Paragraph({ children: [new D.TextRun({ text: " " + cp.ETQ[m] + " ", font: FUENTE, size: 15, bold: true, color: hex(COLOR_ETQ[m][0]), characterSpacing: 10, shading: { type: D.ShadingType.CLEAR, color: "auto", fill: hex(COLOR_ETQ[m][1]) } })], spacing: { after: 160 } });
  const portadillaW = parte => [
    new D.Paragraph({ children: [t("PARTE " + parte.n, { s: 10, b: true, c: C.tealOscuro, sp: 40 })], pageBreakBefore: true, spacing: { before: 2600, after: 200 }, border: { left: { style: D.BorderStyle.SINGLE, size: 36, color: hex(C.blue), space: 12 } } }),
    new D.Paragraph({ children: [t(parte.titulo, { s: 32, b: true })], spacing: { after: 240, line: 250, lineRule: D.LineRuleType.AUTO }, border: { left: { style: D.BorderStyle.SINGLE, size: 36, color: hex(C.blue), space: 12 } } }),
    new D.Paragraph({ children: [t(parte.sub, { s: 12.5, c: C.muted })], spacing: { after: 300 }, border: { left: { style: D.BorderStyle.SINGLE, size: 36, color: hex(C.blue), space: 12 } } }),
    etiquetaW(parte.m),
    new D.Paragraph({ children: [], pageBreakBefore: true, spacing: { after: 0 } })
  ];
  const caja = "☐  ";
  const bloqueW = b => {
    const out = [];
    if (b.tipo === "h") out.push(new D.Paragraph({ children: [t(b.t, { s: 16, b: true })], heading: D.HeadingLevel.HEADING_1, keepNext: true, border: { bottom: { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line), space: 4 } }, spacing: { before: 300, after: 160 } }));
    if (b.tipo === "h2") out.push(p(t(b.t.toUpperCase(), { s: 9, b: true, c: C.tealOscuro, sp: 16 }), { before: 220, after: 80, keepNext: true }));
    if (b.tipo === "salto") out.push(new D.Paragraph({ children: [], pageBreakBefore: true, spacing: { after: 0 } }));
    if (b.tipo === "etiqueta") out.push(etiquetaW(b.m));
    if (b.tipo === "p") out.push(p(t(b.t, { s: b.s || 10.5 })));
    if (b.tipo === "nota") out.push(p(t(b.t, { s: 9, c: b.f ? C.navy : C.muted, b: !!b.f }), { before: 80 }));
    if (b.tipo === "lista") b.items.forEach(x => out.push(vin(x)));
    if (b.tipo === "tabla") out.push(tabla(b.cab, b.filas, b.prop, b.alto || 0), p(t(""), { after: 60 }));
    if (b.tipo === "dos") out.push(new D.Table({
      width: { size: 100, type: D.WidthType.PERCENTAGE }, columnWidths: [4500, 4500],
      borders: { top: sinBorde, left: sinBorde, right: sinBorde, bottom: sinBorde, insideHorizontal: sinBorde, insideVertical: { style: D.BorderStyle.SINGLE, size: 40, color: "FFFFFF" } },
      rows: [new D.TableRow({ children: [b.izq, b.der].map(lado => new D.TableCell({
        width: { size: 50, type: D.WidthType.PERCENTAGE },
        shading: { type: D.ShadingType.CLEAR, color: "auto", fill: hex(COLOR_ETQ[lado.marca][1]) },
        margins: { top: 160, bottom: 160, left: 180, right: 180 },
        children: [p(t(lado.titulo, { s: 11.5, b: true, c: COLOR_ETQ[lado.marca][0] }), { after: 120 }), ...lado.items.map(x => p([t("•  ", { b: true, c: COLOR_ETQ[lado.marca][0] }), t(x, { s: 9.8 })], { after: 80 }))]
      })) })]
    }));
    if (b.tipo === "leyenda") b.items.forEach(([m, x]) => out.push(p([new D.TextRun({ text: " " + cp.ETQ[m] + " ", font: FUENTE, size: 15, bold: true, color: hex(COLOR_ETQ[m][0]), shading: { type: D.ShadingType.CLEAR, color: "auto", fill: hex(COLOR_ETQ[m][1]) } }), t("   " + x, { s: 9.5 })], { after: 100 })));
    if (b.tipo === "pasos") b.items.forEach(([x, dd], i) => {
      out.push(p([t(String(i + 1) + "   ", { s: 11, b: true, c: C.blue }), t(x, { s: 10.8, b: true })], { after: 20, keepNext: true }));
      out.push(p(t(dd, { s: b.chico ? 9.3 : 10, c: "#3a4060" }), { indent: 360, after: 140 }));
    });
    if (b.tipo === "instr") {
      out.push(conFondo("curo", [t("QUÉ HACER CON ESTA HOJA", { s: 9, b: true, c: C.tealOscuro, sp: 16 })], { before: 60, after: 0 }));
      b.items.forEach((x, i) => out.push(conFondo("curo", [t((i + 1) + ".  ", { s: 9.5, b: true, c: C.tealOscuro }), t(x, { s: 9.5 })], { after: i === b.items.length - 1 ? 200 : 0 })));
    }
    if (b.tipo === "campos") out.push(new D.Table({
      width: { size: 100, type: D.WidthType.PERCENTAGE }, columnWidths: [2700, 6300],
      borders: { top: b.grupo ? borde : sinBorde, left: b.grupo ? borde : sinBorde, right: b.grupo ? borde : sinBorde, bottom: b.grupo ? borde : sinBorde, insideHorizontal: sinBorde, insideVertical: sinBorde },
      rows: b.items.map(([l, v, hint]) => new D.TableRow({ cantSplit: true, children: [
        new D.TableCell({ width: { size: 30, type: D.WidthType.PERCENTAGE }, margins: { top: 80, bottom: 80, left: 100, right: 100 }, children: [p(t(l, { s: 9, c: C.muted }), { after: 0 })] }),
        new D.TableCell({ width: { size: 70, type: D.WidthType.PERCENTAGE }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
          borders: v ? undefined : { bottom: { style: D.BorderStyle.SINGLE, size: 4, color: "B9BFD3" }, top: sinBorde, left: sinBorde, right: sinBorde },
          children: v ? [p(t(v, { s: 10, b: true }), { after: 0 })] : [p(t(hint || " ", { s: 7.8, c: "#9aa0b8" }), { after: /actividades|lo que hac|funciones/i.test(l) ? 900 : 120 })] })
      ] }))
    }), p(t(""), { after: 80 }));
    if (b.tipo === "checks") b.items.forEach(([x]) => out.push(p([t(caja, { s: 12, c: C.muted }), t(x)], { after: 80 })));
    if (b.tipo === "orden") b.items.forEach(([x, estado, m], i) => out.push(new D.Paragraph({
      children: [t(String((b.desde || 1) + i).padStart(2, "0") + "   ", { b: true, c: C.teal }), t(caja, { s: 12, c: C.muted }), t(x, { b: true }), new D.TextRun({ children: [new D.Tab(), estado], font: FUENTE, size: 17, bold: true, color: hex(COLOR_ETQ[m][0]) })],
      tabStops: [{ type: D.TabStopType.RIGHT, position: D.TabStopPosition.MAX }],
      border: { bottom: { style: D.BorderStyle.SINGLE, size: 4, color: hex(C.line), space: 6 } }, spacing: { after: 140 }
    })));
    if (b.tipo === "enlaces") b.items.forEach(([x, url]) => {
      out.push(p(t(x, { s: 9.8, b: true }), { after: 0, keepNext: true }));
      out.push(new D.Paragraph({ children: [new D.ExternalHyperlink({ link: url, children: [new D.TextRun({ text: url, font: FUENTE, size: 16, color: hex(C.blue) })] })], spacing: { after: 120 } }));
    });
    if (b.tipo === "firma") out.push(p(t(""), { after: 700 }), new D.Table({
      width: { size: 100, type: D.WidthType.PERCENTAGE },
      borders: { top: { style: D.BorderStyle.SINGLE, size: 6, color: hex(C.navy) }, left: sinBorde, right: sinBorde, bottom: sinBorde, insideHorizontal: sinBorde, insideVertical: { style: D.BorderStyle.SINGLE, size: 48, color: "FFFFFF" } },
      rows: [new D.TableRow({ children: b.items.map(x => new D.TableCell({ width: { size: 50, type: D.WidthType.PERCENTAGE }, children: [p(t(x, { s: 9, c: C.muted }), { after: 0, before: 60 })] })) })]
    }));
    return out;
  };
  const partesW = PARTES(cp);
  cp.guia.forEach(b => cuerpo.push(...bloqueW(b)));
  cuerpo.push(...portadillaW(partesW[0]));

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
  cuerpo.push(...portadillaW(partesW[1])); cp.papeles.forEach(b => cuerpo.push(...bloqueW(b)));
  cuerpo.push(...portadillaW(partesW[2])); cp.plantillas.forEach(b => cuerpo.push(...bloqueW(b)));
  cuerpo.push(...bloqueW({ tipo: "salto" })); cp.indice.forEach(b => cuerpo.push(...bloqueW(b)));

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
