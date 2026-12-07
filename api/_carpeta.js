// CURO Oficio · Carpeta completa
// Arma, en bloques sencillos, las partes que acompañan al dossier:
//   guía inicial (qué está hecho y qué completa la persona), papeles con nombre oficial,
//   cómo presentar la solicitud, plantillas (o borradores ya completos en el plan Completo)
//   y el índice final para ordenar la carpeta.
// Los bloques los dibuja _dossier.js tanto en PDF como en Word.
// Fuentes: sede electrónica de la Comunidad de Madrid (acreditación de la experiencia laboral)
// y Real Decreto 659/2023.

const paises = require("./_paises.js");

const SEDE_MADRID = "https://sede.comunidad.madrid/autorizaciones-licencias-permisos-carnes/acreditacion-experiencia-laboral-0";
const IMPRESO = c => "https://gestiona7.madrid.org/i012_impresos/run/j/VerImpreso.icm?CDIMPRESO=" + c;
const MODELOS = [
  ["Anexo II · Currículum Vitae Europeo", IMPRESO("2921FO1")],
  ["Anexo IV · Certificación de la Empresa", IMPRESO("2921FO2")],
  ["Anexo V · Declaración responsable para trabajadores por cuenta propia", IMPRESO("2921FO4")],
  ["Anexo VI · Certificación para personas voluntarias o becarias", IMPRESO("2921FO5")],
  ["Anexo VIII · Autorización de representación", IMPRESO("2921FO6")],
  ["Anexo III · Escrito de subsanación (solo si te lo piden)", IMPRESO("2921FO3")]
];

// Qué tipo de trabajo fue cada experiencia
function tipoDe(x) {
  const t = String(x.tipo || "").toLowerCase();
  if (["empresa", "familia", "cuenta_propia", "voluntariado", "sin_contrato"].includes(t)) return t;
  const s = (x.puesto + " " + x.lugar + " " + x.jornada).toLowerCase();
  if (/aut[oó]nom|cuenta propia|por mi cuenta/.test(s)) return "cuenta_propia";
  if (/voluntari|pr[aá]cticas|becari/.test(s)) return "voluntariado";
  if (/sin contrato|en negro|informal|sin papeles/.test(s)) return "sin_contrato";
  if (/familia|casa particular|domicilio particular|hogar|intern[ao]/.test(s)) return "familia";
  return "empresa";
}
const QUIEN_FIRMA = { empresa: "la empresa", familia: "la persona o familia que te contrató", voluntariado: "la organización" };

// Etiquetas de color: quién hace cada cosa
const ETQ = {
  curo: "HECHO POR CURO OFICIO",
  borrador: "BORRADOR PREPARADO POR CURO OFICIO · REVISAR Y FIRMAR",
  tu: "PLANTILLA · LA COMPLETAS TÚ",
  firma: "LO FIRMA TU EMPRESA O LA FAMILIA QUE TE CONTRATÓ"
};

function carpeta(d, op = {}) {
  const completo = !!op.completo;
  const ES = d.pais === "ES";
  const P = paises.pais(d.pais);
  const exp = d.experiencia.map(x => ({ ...x, tipo: tipoDe(x) }));
  const hay = t => exp.some(x => x.tipo === t);
  const conFirma = exp.filter(x => ["empresa", "familia"].includes(x.tipo));
  const madrid = !d.comunidad || /madrid/i.test(d.comunidad);
  const tiene = re => d.documentos.some(x => x.tiene && re.test(x.documento));

  /* ---------------- Guía inicial ---------------- */
  const hecho = [
    "Tu dossier de competencias, con tu experiencia contada como la pide la administración (Parte 1).",
    "La lista de papeles para presentar, con su nombre oficial y quién los hace (Parte 2).",
    "La guía paso a paso para presentar la solicitud (Parte 2)."
  ];
  if (completo) {
    hecho.push("Tu currículum europeo, ya completo con tu experiencia y tu formación (Parte 3).");
    if (conFirma.length) hecho.push(`El borrador de la certificación para ${conFirma.length > 1 ? "cada lugar donde trabajaste" : "el lugar donde trabajaste"}, con tus funciones y fechas (Parte 3).`);
    if (hay("cuenta_propia")) hecho.push("El borrador de tu declaración como trabajador/a por cuenta propia (Parte 3).");
    if (hay("sin_contrato")) hecho.push("El borrador del escrito para el trabajo sin contrato (Parte 3).");
  } else {
    hecho.push("Las plantillas de cada papel, con lo que va en cada espacio (Parte 3).");
  }
  const tuyo = [
    "Escribir tus datos personales y de contacto en los modelos oficiales (CURO Oficio no los guarda).",
    "Marcar tu nivel en cada actividad del dossier (Parte 1).",
    completo ? "Revisar los borradores y corregir lo que no sea exacto." : "Completar las plantillas de la Parte 3 (te decimos qué va en cada espacio).",
    ES ? "Pedir que firmen la certificación de trabajo (Anexo IV) quien te contrató." : "Pedir una constancia firmada a cada lugar donde trabajaste.",
    "Juntar las copias de tus papeles y firmar.",
    "Presentar la solicitud siguiendo el índice del final."
  ];
  const guia = [
    { tipo: "h", t: "Cómo usar esta carpeta", sinNumero: true },
    { tipo: "p", t: `Aquí tienes todo lo necesario para pedir ${ES ? "la acreditación de tu experiencia laboral" : "la " + P.tramite}. Una parte ya está hecha y otra la completas tú. Cada página lleva una etiqueta de color para que sepas siempre qué es.` },
    { tipo: "dos", izq: { titulo: "Ya hecho por CURO Oficio", marca: "curo", items: hecho }, der: { titulo: "Lo completas tú", marca: "tu", items: tuyo } },
    { tipo: "h2", t: "Las etiquetas de color" },
    { tipo: "leyenda", items: [
      ["curo", "Ya está hecho. Solo revísalo."],
      ...(completo ? [["borrador", "Ya está escrito con tus datos. Revísalo, cópialo en el modelo oficial y fírmalo (o que lo firme quien corresponda)."]] : []),
      ["tu", "Plantilla: te explica qué escribir en cada espacio."],
      ...(ES ? [["firma", "Lo tiene que firmar quien te contrató."]] : [])
    ] },
    { tipo: "h2", t: "Qué hay en cada parte" },
    { tipo: "pasos", chico: true, items: [
      ["Parte 1 · Tu dossier", "Tu experiencia, tus tareas y la relación con el estándar oficial. Te sirve para la entrevista con la persona asesora."],
      ["Parte 2 · Papeles y cómo presentarlos", "Qué documentos se presentan, quién los hace, dónde se descargan y los pasos de la solicitud."],
      ["Parte 3 · " + (completo ? "Borradores listos para firmar" : "Plantillas para completar"), completo ? "Los papeles ya escritos con tus datos, para revisar, pasar al modelo oficial y firmar." : "Una hoja guía por cada papel, para completar sin equivocarte."],
      ["Índice para armar tu carpeta", "Al final: el orden en que van los papeles cuando los presentas, con casillas para marcar."]
    ] }
  ];

  /* ---------------- Parte 2: papeles y cómo presentar ---------------- */
  let papeles = [];
  if (ES) {
    const filas = [
      [{ t: "Solicitud", f: "S", sub: "El formulario oficial del trámite." }, "Tú", "Siempre"],
      [{ t: "Currículum Vitae Europeo (Anexo II)", f: "S", sub: "Tu experiencia y tu formación en el formato europeo." }, completo ? "Tú · borrador en la Parte 3" : "Tú · plantilla en la Parte 3", "Siempre"],
      [{ t: "Certificación de la Empresa (Anexo IV)", f: "S", sub: "Dice qué hiciste, en qué puesto y entre qué fechas. Una por cada lugar." }, "Quien te contrató (empresa o familia)", "Si trabajaste para otros"],
      [{ t: "Informe de vida laboral", f: "S", sub: "Lista de tus trabajos dados de alta en la Seguridad Social." }, "La administración lo consulta", "Salvo que te opongas: entonces lo aportas tú"],
      [{ t: "DNI o NIE y certificado de residencia", f: "S", sub: "Para comprobar tu identidad y dónde vives." }, "La administración lo consulta", "Salvo que te opongas: entonces lo aportas tú"],
      [{ t: "Declaración responsable para trabajadores por cuenta propia (Anexo V)", f: "S", sub: "Con el justificante de alta en el IAE." }, "Tú", hay("cuenta_propia") ? "Sí, trabajaste por tu cuenta" : "Solo si trabajaste como autónomo/a"],
      [{ t: "Certificación para personas voluntarias o becarias (Anexo VI)", f: "S", sub: "Para voluntariado o prácticas." }, "La organización", hay("voluntariado") ? "Sí, en tu caso" : "Solo si hiciste voluntariado o prácticas"],
      [{ t: "Contratos de trabajo", f: "S", sub: "Copias de tus contratos." }, "Tú (copias)", "Si los tienes"],
      [{ t: "Certificados o diplomas de cursos", f: "S", sub: "Cursos de más de 10 horas, con contenidos y horas." }, "El centro de formación", d.formacion.length ? "Sí: " + d.formacion.map(f => f.curso).join(", ") : "Si hiciste cursos"],
      [{ t: "Autorización de representación (Anexo VIII)", f: "S", sub: "Si otra persona presenta la solicitud por ti." }, "Tú y tu representante", "Solo si hace falta"]
    ];
    papeles = [
      { tipo: "h", t: "Los papeles que pide la administración" },
      { tipo: "etiqueta", m: "curo" },
      { tipo: "p", t: madrid
        ? "Estos son los documentos que se presentan con la solicitud en la Comunidad de Madrid, con su nombre oficial."
        : `Estos son los documentos que pide la Comunidad de Madrid, con su nombre oficial. En ${d.comunidad} se piden papeles equivalentes, aunque el número de anexo puede cambiar: búscalos en la sede electrónica de tu comunidad con las palabras «acreditación de competencias profesionales».` },
      { tipo: "tabla", cab: ["DOCUMENTO", "QUIÉN LO HACE", "¿LO NECESITAS?"], filas, prop: [0.5, 0.25, 0.25] },
      ...(hay("sin_contrato") || d.requisitos.some(r => /papeles/i.test(r.requisito) && r.estado !== "cumple") ? [
        { tipo: "nota", t: "Si tienes más de 25 años y no puedes demostrar parte de tu experiencia con papeles, puedes presentar un escrito con alguna prueba o una declaración jurada. En la Parte 3 tienes la hoja para prepararlo. La administración decide si lo acepta." }
      ] : []),
      { tipo: "salto" },
      { tipo: "h", t: "Cómo presentar tu solicitud" },
      { tipo: "etiqueta", m: "curo" },
      { tipo: "pasos", chico: true, items: [
        ["Junta los papeles", "Usa el índice del final de esta carpeta y marca cada papel cuando lo tengas."],
        [`Pide la firma de ${conFirma.length > 1 ? "cada lugar donde trabajaste" : "quien te contrató"}`, `Lleva el modelo oficial de la Certificación de la Empresa (Anexo IV) y la hoja de la Parte 3. Así ${conFirma.some(x => x.tipo === "familia") ? "la familia o la empresa" : "la empresa"} solo tiene que revisar, copiar y firmar.`],
        ["Completa tu currículum europeo", completo ? "Copia en el modelo oficial (Anexo II) el currículum que ya te preparamos en la Parte 3 y agrega tus datos de contacto." : "Usa la plantilla de la Parte 3 y pásala al modelo oficial (Anexo II)."],
        ["Por internet", "En la página del trámite pulsa «Acceder» y luego «Cumplimentar formulario». Necesitas un sistema de firma electrónica reconocido por la Comunidad de Madrid (por ejemplo, un certificado digital). Después pulsa «Acceder a Registro» y adjunta tus documentos escaneados en PDF."],
        ["O en persona", "Descarga el formulario en PDF, complétalo, fírmalo y llévalo con las copias de tus papeles a una oficina de registro. Algunas oficinas piden cita previa."],
        ["Guarda el justificante", "Es la prueba de que presentaste la solicitud y en qué fecha."],
        ["Si falta algo", "Te avisan para que lo completes. Se responde con el Escrito de subsanación (Anexo III), dentro del plazo que te indiquen."],
        ["Después", "Te asignan una persona asesora. Lleva este dossier: te ayuda a explicar tu experiencia. Luego viene la evaluación y, si sale bien, te acreditan las unidades de competencia."]
      ] },
      { tipo: "h2", t: "Dónde descargar los modelos oficiales (gratis)" },
      { tipo: "enlaces", items: [["Página del trámite en la sede de la Comunidad de Madrid", SEDE_MADRID], ...MODELOS] },
      { tipo: "nota", t: "Fuente: sede electrónica de la Comunidad de Madrid y Real Decreto 659/2023. Los modelos y requisitos pueden cambiar: comprueba siempre la página oficial antes de presentar." }
    ];
  } else {
    const lista = P.papeles.split(/,\s*/).map(s => s.charAt(0).toUpperCase() + s.slice(1));
    papeles = [
      { tipo: "h", t: "Los papeles que prueban tu experiencia" },
      { tipo: "etiqueta", m: "curo" },
      { tipo: "p", t: `Para la ${P.tramite} en ${P.nombre}, conviene reunir estos papeles. Quien decide qué papeles acepta es ${P.organismo.replace(/\btu\b/g, "su").replace(/\bte\b/g, "la")}.` },
      { tipo: "checks", items: lista.map(t => [t, ""]) },
      { tipo: "h", t: "Cómo seguir" },
      { tipo: "pasos", items: [
        ["Consulta el organismo oficial", `Busca ${P.organismo} y pregunta qué estándar existe para tu oficio y dónde te pueden evaluar.`],
        ["Junta los papeles", "Usa el índice del final de esta carpeta."],
        ["Pide constancias de trabajo", "Lleva la plantilla de la Parte 3 a cada lugar donde trabajaste para que la firmen."],
        ["Lleva este portafolio a la evaluación", "Te ayuda a explicar tu experiencia con claridad."]
      ] }
    ];
  }

  /* ---------------- Parte 3: plantillas o borradores ---------------- */
  const pl = [];
  const marca = completo ? "borrador" : "tu";
  const vacio = "";

  // Currículum europeo
  pl.push({ tipo: "h", t: ES ? "Currículum Vitae Europeo (Anexo II)" : "Currículum" });
  pl.push({ tipo: "etiqueta", m: marca });
  pl.push({ tipo: "instr", items: completo
    ? ["Revisa que todo sea correcto.", "Escribe tus datos personales en el modelo oficial: aquí quedan en blanco porque CURO Oficio no los guarda.", "Copia el resto en el modelo oficial" + (ES ? " (Anexo II)" : "") + " y fírmalo."]
    : ["Completa cada espacio siguiendo las indicaciones en gris.", "Puedes copiar tus tareas del «Historial profesional» de la Parte 1.", "Pásalo al modelo oficial" + (ES ? " (Anexo II)" : "") + " y fírmalo."] });
  pl.push({ tipo: "h2", t: "Información personal" });
  pl.push({ tipo: "campos", items: [
    ["Nombre y apellidos", d.nombre || vacio],
    ["Dirección", vacio], ["Teléfono", vacio], ["Correo electrónico", vacio], ["Nacionalidad", vacio], ["Fecha de nacimiento", vacio]
  ] });
  pl.push({ tipo: "campos", items: [["Empleo u ocupación", completo ? d.oficio : vacio, "Tu oficio, por ejemplo: " + d.oficio]] });
  pl.push({ tipo: "h2", t: "Experiencia laboral" });
  if (completo && exp.length) exp.forEach(x => pl.push({ tipo: "campos", grupo: true, items: [
    ["Fechas", [x.desde, x.hasta].filter(Boolean).join(" – ")],
    ["Puesto", x.puesto],
    ["Empleador", x.lugar + (x.tipo === "familia" ? " · nombre de la persona que te contrató: ____________" : "")],
    ["Jornada", [x.jornada, x.horas && "unas " + x.horas + " horas"].filter(Boolean).join(" · ")],
    ["Principales actividades", x.tareas.join(" ")]
  ] }));
  else (exp.length ? exp : [{}]).slice(0, 3).forEach((x, i) => pl.push({ tipo: "campos", grupo: true, items: [
    ["Fechas", vacio, "Desde (mes y año) – hasta"],
    ["Puesto", vacio, x.puesto ? "Por ejemplo: " + x.puesto : "Nombre de tu puesto"],
    ["Empleador", vacio, "Nombre de la empresa o de la persona que te contrató"],
    ["Jornada", vacio, "Completa, parcial, interna… y horas aproximadas"],
    ["Principales actividades", vacio, "Lo que hacías cada día, en frases cortas"]
  ] }));
  pl.push({ tipo: "h2", t: "Educación y formación" });
  if (completo && d.formacion.length) pl.push({ tipo: "tabla", cab: ["CURSO", "CENTRO", "AÑO", "HORAS"], filas: d.formacion.map(f => [{ t: f.curso, f: "S" }, f.centro || "—", f.anio || "—", f.horas || "—"]), prop: [0.42, 0.32, 0.12, 0.14] });
  else pl.push({ tipo: "tabla", cab: ["CURSO O ESTUDIOS", "CENTRO", "AÑO", "HORAS"], filas: [1, 2, 3].map(() => [" ", " ", " ", " "]), prop: [0.42, 0.32, 0.12, 0.14], alto: 26 });
  pl.push({ tipo: "h2", t: "Competencias personales" });
  const id = d.idiomas || {};
  pl.push({ tipo: "campos", items: [
    ["Lengua materna", completo ? id.materna || vacio : vacio, "Por ejemplo: español"],
    ["Otros idiomas", completo ? (id.otros || []).map(o => o.idioma + (o.nivel ? " (" + o.nivel + ")" : "")).join(", ") : vacio, "Idioma y nivel: básico (A1-A2), intermedio (B1-B2) o avanzado (C1-C2)"],
    ["Competencias comunicativas", completo ? d.competencias.filter(c => /comunic|famil|trato|escuch/i.test(c.area + c.descripcion)).map(c => c.descripcion).join(" ") || vacio : vacio, "Cómo te comunicas con las personas que atiendes, familias, compañeros"],
    ["Competencias organizativas", completo ? d.competencias.filter(c => /organiz|planific|tiempo|tareas/i.test(c.area + c.descripcion)).map(c => c.descripcion).join(" ") || vacio : vacio, "Cómo organizas tu trabajo y tu tiempo"],
    ["Competencias del oficio", completo ? d.competencias.slice(0, 3).map(c => c.area).join(" · ") : vacio, "Lo principal que sabes hacer en tu oficio"],
    ["Competencias digitales", completo ? d.digitales || vacio : vacio, "Por ejemplo: uso el móvil, WhatsApp, correo electrónico"],
    ["Permiso de conducir", completo ? d.conducir || vacio : vacio, "Tipo de carné, si tienes"]
  ] });

  // Certificaciones de empresa (Anexo IV), una por lugar
  const certificaciones = completo ? conFirma : [{ tipo: "empresa" }];
  certificaciones.forEach(x => {
    pl.push({ tipo: "salto" });
    pl.push({ tipo: "h", t: ES ? "Certificación de la Empresa (Anexo IV)" : "Constancia de trabajo" });
    pl.push({ tipo: "etiqueta", m: "firma" });
    if (completo && x.lugar) pl.push({ tipo: "nota", t: "Para: " + x.lugar + " · " + [x.desde, x.hasta].filter(Boolean).join(" – "), f: "S" });
    pl.push({ tipo: "instr", items: [
      completo ? "Lleva esta hoja a " + (QUIEN_FIRMA[x.tipo] || "quien te contrató") + (ES ? ", junto con el modelo oficial (Anexo IV)." : ".") : "Haz una copia de esta hoja por cada lugar donde trabajaste.",
      "Que revise que todo es correcto y complete sus datos.",
      ES ? "Que lo copie en el modelo oficial y lo firme (y lo selle, si es una empresa)." : "Que la firme y, si tiene, la selle.",
      ...(x.tipo === "familia" ? ["Si trabajaste en una casa, la firma la persona que te contrató o un familiar responsable."] : [])
    ] });
    pl.push({ tipo: "h2", t: "Datos de quien certifica" });
    pl.push({ tipo: "campos", items: [
      ["Nombre o razón social", vacio, x.tipo === "familia" ? "Nombre y apellidos de la persona que te contrató" : "Nombre de la empresa"],
      [ES ? "NIF / CIF" : "Identificación fiscal", vacio, "Lo completa quien firma"],
      ["Domicilio", vacio, "Dirección de la empresa o de la casa"],
      ["Actividad", completo ? (x.tipo === "familia" ? "Empleo en el hogar familiar" : vacio) : vacio, "A qué se dedica la empresa"],
      ["Persona que firma y cargo", vacio, "Nombre y cargo de quien firma"]
    ] });
    pl.push({ tipo: "h2", t: "Certifica que" });
    pl.push({ tipo: "campos", items: [["Persona trabajadora", d.nombre || vacio, "Tu nombre y apellidos"]] });
    pl.push({ tipo: "p", t: "ha trabajado o trabaja en este lugar, realizando las funciones siguientes:", s: 10 });
    pl.push({ tipo: "tabla", cab: ["PUESTO U OCUPACIÓN", "FUNCIONES REALIZADAS", "DESDE", "HASTA", "JORNADA"],
      filas: completo
        ? (x.tareas.length ? x.tareas : [" "]).map((t, i) => i ? [" ", t, " ", " ", " "] : [{ t: x.puesto, f: "S" }, t, x.desde || " ", x.hasta || " ", [x.jornada, x.horas && "unas " + x.horas + " h en total"].filter(Boolean).join(" · ")])
        : [[" ", " ", " ", " ", " "], [" ", " ", " ", " ", " "]],
      prop: [0.18, 0.46, 0.11, 0.11, 0.14], alto: completo ? 0 : 90, antes: completo ? 160 : 220 });
    pl.push({ tipo: "p", t: ES ? "Y para que conste, a efectos del procedimiento de evaluación y acreditación de competencias profesionales, firmo la presente certificación." : "Y para que conste, firmo la presente constancia.", s: 10 });
    pl.push({ tipo: "firma", items: ["Firma" + (x.tipo === "familia" ? "" : " y sello"), "Lugar y fecha"] });
  });

  // Declaración por cuenta propia (Anexo V)
  exp.filter(x => x.tipo === "cuenta_propia").slice(0, completo ? 5 : 1).forEach(x => {
    pl.push({ tipo: "salto" });
    pl.push({ tipo: "h", t: "Declaración responsable para trabajadores por cuenta propia (Anexo V)" });
    pl.push({ tipo: "etiqueta", m: marca });
    pl.push({ tipo: "instr", items: ["Revisa los datos y cópialos en el modelo oficial (Anexo V).", "Adjunta el justificante de alta en el IAE.", "Fírmala."] });
    pl.push({ tipo: "campos", items: [
      ["Nombre y apellidos", d.nombre || vacio],
      ["Actividad (epígrafe del IAE)", vacio, "Lo ves en tu alta de autónomo/a"],
      ["Periodo de alta", completo ? [x.desde, x.hasta].filter(Boolean).join(" – ") : vacio, "Desde – hasta"],
      ["Actividades más representativas", completo ? x.tareas.join(" ") : vacio, "Lo que hacías en tu trabajo"],
      ["Horas aproximadas", completo ? x.horas : vacio, "Total de horas trabajadas"]
    ] });
    pl.push({ tipo: "p", t: "Declaro bajo mi responsabilidad que los datos anteriores son ciertos.", s: 10 });
    pl.push({ tipo: "firma", items: ["Firma", "Lugar y fecha"] });
  });

  // Trabajo sin contrato (mayores de 25 años)
  const sinPapeles = exp.filter(x => x.tipo === "sin_contrato");
  if (ES && (sinPapeles.length || d.requisitos.some(r => /papeles/i.test(r.requisito) && r.estado !== "cumple"))) {
    pl.push({ tipo: "salto" });
    pl.push({ tipo: "h", t: "Escrito para la experiencia sin papeles (mayores de 25 años)" });
    pl.push({ tipo: "etiqueta", m: marca });
    pl.push({ tipo: "instr", items: ["Úsalo solo para el trabajo que no puedes demostrar con contrato o vida laboral.", "Adjunta las pruebas que tengas.", "Fírmalo. La administración decide si lo acepta."] });
    const base = sinPapeles[0] || {};
    pl.push({ tipo: "campos", items: [
      ["Nombre y apellidos", d.nombre || vacio],
      ["Trabajo que hice", completo && base.puesto ? base.puesto + (base.lugar ? " · " + base.lugar : "") : vacio, "Puesto y lugar"],
      ["Desde – hasta", completo ? [base.desde, base.hasta].filter(Boolean).join(" – ") : vacio, "Mes y año"],
      ["Lo que hacía", completo && base.tareas ? base.tareas.join(" ") : vacio, "Tus tareas principales"]
    ] });
    pl.push({ tipo: "h2", t: "Pruebas que aporto (marca las que tengas)" });
    pl.push({ tipo: "checks", items: [
      ["Carta o declaración firmada de la persona que me contrató", ""], ["Recibos, transferencias o mensajes de pago", ""],
      ["Mensajes o correos sobre el trabajo", ""], ["Declaraciones de otras personas que me vieron trabajar", ""], ["Otras", ""]
    ] });
    pl.push({ tipo: "p", t: "Declaro bajo juramento que la información anterior es cierta.", s: 10 });
    pl.push({ tipo: "firma", items: ["Firma", "Lugar y fecha"] });
  }

  /* ---------------- Índice final ---------------- */
  const orden = [];
  if (ES) {
    orden.push(["Solicitud (formulario oficial)", "Completas tú", "tu"]);
    orden.push(["Currículum Vitae Europeo (Anexo II)", completo ? "Borrador listo en la Parte 3" : "Plantilla en la Parte 3", marca]);
    (conFirma.length ? conFirma : [{ lugar: "cada lugar donde trabajaste" }]).forEach(x =>
      orden.push(["Certificación de la Empresa (Anexo IV) · " + x.lugar, "La firma quien te contrató", "firma"]));
    if (hay("cuenta_propia")) orden.push(["Declaración por cuenta propia (Anexo V) y alta en el IAE", completo ? "Borrador listo en la Parte 3" : "Plantilla en la Parte 3", marca]);
    if (hay("voluntariado")) orden.push(["Certificación de voluntariado o prácticas (Anexo VI)", "La firma la organización", "firma"]);
    if (sinPapeles.length || d.requisitos.some(r => /papeles/i.test(r.requisito) && r.estado !== "cumple")) orden.push(["Escrito para la experiencia sin papeles, con tus pruebas", completo ? "Borrador listo en la Parte 3" : "Plantilla en la Parte 3", marca]);
    orden.push(["Contratos de trabajo (copias)", tiene(/contrato/i) ? "Ya los tienes" : "Si los tienes", "tu"]);
    if (d.formacion.length) d.formacion.forEach(f => orden.push(["Certificado del curso: " + f.curso + (f.horas ? " (" + f.horas + " h)" : ""), "Pídelo al centro si no lo tienes", "tu"]));
    else orden.push(["Certificados de cursos de más de 10 horas", "Si hiciste cursos", "tu"]);
    orden.push(["Copia de tu informe de vida laboral (opcional)", "La administración lo consulta", "tu"]);
  } else {
    orden.push([P.documento + " (este documento)", "Hecho", "curo"]);
    conFirma.forEach(x => orden.push(["Constancia de trabajo · " + x.lugar, "La firma quien te contrató", "firma"]));
    P.papeles.split(/,\s*/).forEach(t => orden.push([t.charAt(0).toUpperCase() + t.slice(1), "Juntas tú", "tu"]));
  }
  const indice = [
    { tipo: "h", t: "Índice para armar tu carpeta" },
    { tipo: "etiqueta", m: "curo" },
    { tipo: "p", t: "Ordena los papeles así cuando los presentes. Marca cada casilla cuando lo tengas listo." },
    { tipo: "orden", items: orden },
    ...(ES ? [{ tipo: "h2", t: "Aparte, para la persona asesora" }, { tipo: "orden", items: [["Tu dossier de competencias (Parte 1 de esta carpeta)", "Hecho por CURO Oficio", "curo"]], desde: orden.length + 1 }] : []),
    { tipo: "h2", t: "Consejos" },
    { tipo: "lista", items: [
      "Presenta copias y guarda siempre los originales.",
      "Si lo presentas por internet, escanea cada papel en PDF y ponle un nombre claro (por ejemplo «Anexo IV empresa»).",
      "Escribe tu nombre en todas las hojas sueltas.",
      "¿Dudas? Escríbenos a hola@curogroup.net o pregunta en la comunidad CURO de Telegram: https://t.me/+ELTwSzCUHCplODVh"
    ] }
  ];

  return { guia, papeles, plantillas: pl, indice, completo, ES, ETQ };
}

module.exports = { carpeta, ETQ, tipoDe };
