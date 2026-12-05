// CURO Oficio · Biblioteca de oficios
// Cada oficio guarda las unidades de competencia oficiales (Catálogo del INCUAL) con sus
// realizaciones profesionales (RP). "oficial" es el comienzo literal de la RP en el catálogo;
// "sencillo" y "pregunta" son nuestra explicación en palabras simples para la entrevista.
//
// Fuentes:
//  - INCUAL, cualificación SSC320_2 (versión RD 151/2022):
//    https://incual.educacion.gob.es/documents/20195/94271/SSC320_2_RV+-+Q_Documento+publicado.pdf/89db1c9d-a5a0-40a4-99de-5f7039971c16
//  - INCUAL, cualificación SSC089_2 (versión RD 151/2022):
//    https://incual.educacion.gob.es/documents/20195/94271/SSC089_2_RV+-+Q_Documento+publicado.pdf/d551a3a5-1f87-47ad-b088-dd8fb8bc8fee
//  - BOE, Real Decreto 151/2022, de 22 de febrero (BOE-A-2022-4205), anexo de SSC089_2 (UC2262_2).
//  - Indicadores de autoevaluación de los cuestionarios del INCUAL (1 a 4).
// Para sumar un oficio nuevo: agregar sus unidades en UNIDADES y un bloque en OFICIOS.

const INDICADORES = [
  "1. No sé hacerlo.",
  "2. Lo puedo hacer con ayuda.",
  "3. Lo puedo hacer sin necesitar ayuda.",
  "4. Lo puedo hacer sin necesitar ayuda, e incluso podría formar a otro trabajador o trabajadora."
];

const UNIDADES = {
  UC2259_2: {
    nombre: "Desarrollar las intervenciones de atención personal",
    rp: [
      ["RP1", "Organizar los recursos materiales dirigidos a la atención personal en coordinación con el equipo interdisciplinar", "Preparar el material para el aseo, las comidas y los cuidados", "¿Qué material preparas antes de atender a cada persona?"],
      ["RP2", "Realizar las acciones del Plan de Atención Personalizado (PAP) diseñadas por el equipo interdisciplinar", "Seguir el plan de cuidados de cada persona", "¿Cómo sabes lo que necesita cada persona? ¿Hay un plan escrito o te lo explica alguien?"],
      ["RP3", "Comunicar al equipo interdisciplinar los cambios en la situación, las necesidades o demandas de la persona usuaria", "Avisar de los cambios que notas y anotarlos", "Cuando notas que alguien está distinto, ¿a quién avisas y dónde lo anotas?"]
    ]
  },
  UC2260_2: {
    nombre: "Realizar intervenciones de apoyo psico-físico y socio-emocional a personas en situación de dependencia y/o con discapacidad",
    rp: [
      ["RP1", "Realizar intervenciones de apoyo cognitivo, emocional y social, siguiendo las indicaciones de la persona responsable", "Ejercitar la memoria, acompañar y animar", "¿Haces actividades para ejercitar la memoria o para que la persona esté animada? Cuéntame alguna."],
      ["RP2", "Adecuar los espacios, ambientes y mobiliario, de acuerdo a las preferencias de la persona usuaria", "Adaptar la habitación o la casa a sus gustos y necesidades", "¿Cambiaste algo de la habitación o de la casa para que la persona esté más cómoda o segura?"],
      ["RP3", "Facilitar apoyos en los desplazamientos a actividades de ocio, tiempo libre, ocupacionales y educativas", "Acompañar a paseos, actividades y salidas", "¿Acompañas a paseos, talleres o salidas? ¿Cómo lo organizas?"],
      ["RP4", "Facilitar la información al cuidador informal o familiares, en colaboración con la persona responsable", "Informar y orientar a la familia", "¿Hablas con la familia? ¿Qué les cuentas o en qué los ayudas?"],
      ["RP5", "Realizar el seguimiento de las intervenciones desarrolladas, obteniendo la información de la persona usuaria", "Comprobar si lo que haces le sirve a la persona y registrarlo", "¿Cómo te das cuenta de si lo que haces le hace bien a la persona? ¿Lo anotas en algún sitio?"]
    ]
  },
  UC2261_2: {
    nombre: "Realizar intervenciones de apoyo a las actividades básicas de la vida diaria (ABVD) a personas en situación de dependencia y/o con discapacidad",
    rp: [
      ["RP1", "Facilitar la interacción social mediante sistemas de apoyo a la comunicación", "Comunicarte con gestos, tableros, dibujos u otros apoyos", "¿Cómo te comunicas con una persona que no puede hablar bien o no oye bien?"],
      ["RP2", "Apoyar a la persona usuaria en las actividades relacionadas con su higiene e imagen personal", "Aseo, ducha, peinado y cuidado de la piel", "Cuéntame paso a paso cómo haces el aseo de una persona que no puede sola."],
      ["RP3", "Apoyar a la persona usuaria en las actividades de vestido y desvestido", "Vestir y desvestir", "¿Cómo ayudas a vestir a alguien que tiene poca movilidad?"],
      ["RP4", "Facilitar el proceso de ingesta de alimentos a la persona usuaria", "Ayudar a comer y a beber", "¿Cómo das de comer a alguien que no puede hacerlo solo? ¿Qué cuidados tienes?"],
      ["RP5", "Facilitar el proceso de administración de medicación de la persona usuaria, en su caso", "Dar la medicación que indicó el médico", "¿Das la medicación? ¿Cómo sabes cuál y a qué hora?"],
      ["RP6", "Realizar las transferencias y/o traslados de la persona usuaria, proporcionando los apoyos necesarios", "Levantar, cambiar de postura, pasar de la cama a la silla", "¿Cómo pasas a una persona de la cama a la silla? ¿Usas grúa u otra ayuda?"]
    ]
  },
  UC0272_2: {
    nombre: "Asistir como primer interviniente en caso de accidente o situación de emergencia",
    rp: [
      ["RP1", "Buscar signos de alteraciones orgánicas según los protocolos establecidos, para la valoración inicial del accidentado", "Darte cuenta de si alguien se encuentra mal (si responde, si respira)", "Si encuentras a una persona en el suelo, ¿qué es lo primero que miras?"],
      ["RP2", "Asistir al accidentado con maniobras de soporte ventilatorio y/o circulatorio básico", "Reanimación básica (RCP)", "¿Sabes hacer reanimación (RCP)? ¿Hiciste algún curso?"],
      ["RP3", "Prestar la atención inicial al accidentado, aplicando los primeros auxilios iniciales en situaciones de emergencia", "Primeros auxilios: caídas, golpes, atragantamientos, heridas", "¿Te tocó atender una caída, un atragantamiento o una herida? ¿Qué hiciste?"],
      ["RP4", "Aplicar las técnicas de movilización e inmovilización al accidentado", "Mover o inmovilizar a alguien lesionado sin hacerle daño", "Si alguien se cae y puede estar lastimado, ¿lo levantas enseguida o esperas? ¿Por qué?"],
      ["RP5", "Intervenir con técnicas de comunicación y apoyo emocional al accidentado, familiares e implicados", "Calmar a la persona y a la familia en una emergencia", "En una emergencia, ¿cómo calmas a la persona y a su familia?"]
    ]
  },
  UC1018_2: {
    nombre: "Facilitar la atención residencial en las actividades sociosanitarias en instituciones sociales",
    rp: [
      ["RP1", "Acondicionar el espacio y los materiales utilizados en la exploración de la persona usuaria para la valoración integral", "Preparar la habitación y el material cuando viene el médico o la enfermera", "Cuando el médico o la enfermera revisan a alguien, ¿qué preparas o en qué ayudas?"],
      ["RP2", "Acompañar a la persona usuaria al desarrollo de actividades de habilitación o rehabilitación médico-funcional", "Acompañar a fisioterapia o rehabilitación", "¿Acompañas a las personas a fisioterapia o a rehabilitación?"],
      ["RP3", "Mantener la habitación y cama de la persona usuaria en condiciones higiénico-sanitarias según el plan de cuidados", "Hacer la cama y mantener la habitación limpia y ordenada", "¿Cómo haces la cama de una persona que no puede levantarse?"],
      ["RP4", "Realizar los cuidados iniciales post-mortem, colaborando con el equipo asistencial", "Cuidados cuando una persona fallece", "Esta pregunta es delicada y puedes no responderla: ¿alguna vez colaboraste en los cuidados cuando falleció una persona?"]
    ]
  },
  UC2262_2: {
    nombre: "Realizar intervenciones de apoyo a las actividades instrumentales de la vida diaria a personas en situación de dependencia y/o con discapacidad",
    rp: [
      ["RP1", "Adecuar el plan de atención personalizado (PAP) o proyecto de vida independiente, con el apoyo de la persona", "Organizar el trabajo en la casa junto con la persona", "¿Cómo organizas las tareas del día en la casa? ¿Lo decides con la persona o con la familia?"],
      ["RP2", "Realizar las actividades de aprovisionamiento y control de los productos (alimenticios, limpieza, higiene, y otros)", "Hacer la compra y controlar lo que falta", "¿Haces la compra? ¿Cómo controlas lo que falta y las fechas de caducidad?"],
      ["RP3", "Elaborar preparaciones culinarias de acuerdo con las indicaciones de la persona en situación de dependencia", "Cocinar según sus gustos y su dieta", "¿Cocinas para la persona? ¿Tiene alguna dieta especial?"],
      ["RP4", "Desempeñar las tareas de mantenimiento y acondicionamiento de la unidad de convivencia", "Limpiar y ordenar la casa y cuidar la ropa", "¿Qué tareas de limpieza y de ropa haces en la casa?"],
      ["RP5", "Mantener la unidad convivencial en condiciones de uso, sanitarias, seguridad y confort, garantizando la accesibilidad", "Que la casa sea segura y cómoda (por ejemplo, evitar caídas)", "¿Hiciste algo para que la casa sea más segura, por ejemplo para evitar caídas?"]
    ]
  }
};

const OFICIOS = [
  {
    id: "cuidados",
    nombre: "Cuidado de personas mayores, dependientes o con discapacidad",
    familia: "Servicios Socioculturales y a la Comunidad",
    // Palabras que suelen usar las personas para contar este oficio (se buscan sin tildes).
    // Las "fuertes" valen 2 puntos y las "debiles" 1; hacen falta 2 puntos para reconocer el oficio.
    fuertes: ["geroc", "residencia de mayores", "personas mayores", "persona mayor", "senora mayor", "senor mayor", "gente mayor", "dependien", "ayuda a domicilio", "auxiliar de ayuda", "ancian", "abuel", "alzh", "demencia", "sociosanitari", "asistente personal", "cuidadora", "cuidador "],
    debiles: ["cuid", "residencia", "interna", "mayores", "discapacidad", "centro de dia", "silla de ruedas", "grua", "panal", "aseo"],
    cualificaciones: [
      { codigo: "SSC320_2", nivel: 2, norma: "Real Decreto 151/2022",
        nombre: "Atención sociosanitaria a personas en situación de dependencia y/o con discapacidad en instituciones sociales",
        ambito: "residencias, centros de día y otras instituciones",
        unidades: ["UC2259_2", "UC2260_2", "UC2261_2", "UC0272_2", "UC1018_2"] },
      { codigo: "SSC089_2", nivel: 2, norma: "Real Decreto 151/2022",
        nombre: "Atención sociosanitaria a personas en situación de dependencia y/o con discapacidad en el domicilio",
        ambito: "casas particulares y ayuda a domicilio",
        unidades: ["UC2259_2", "UC2260_2", "UC2261_2", "UC0272_2", "UC2262_2"] }
    ]
  }
];

const sinTildes = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Busca el oficio en lo que escribió la persona (solo sus mensajes).
function detectar(mensajes) {
  const texto = sinTildes((mensajes || []).filter(m => m.role === "user").map(m => m.content).join(" "));
  let mejor = null, puntos = 0;
  for (const o of OFICIOS) {
    const p = o.fuertes.reduce((s, w) => s + (texto.includes(w) ? 2 : 0), 0) + o.debiles.reduce((s, w) => s + (texto.includes(w) ? 1 : 0), 0);
    if (p > puntos) { mejor = o; puntos = p; }
  }
  return puntos >= 2 ? mejor : null;
}

const porId = id => OFICIOS.find(o => o.id === id) || null;

function unidadesDe(oficio, codigos) {
  const lista = [];
  for (const c of oficio.cualificaciones) {
    if (codigos && codigos.length && !codigos.includes(c.codigo)) continue;
    for (const u of c.unidades) if (!lista.includes(u)) lista.push(u);
  }
  return lista;
}

// Texto que se suma a las instrucciones del chat para guiar la entrevista.
function guiaEntrevista(oficio) {
  const lineas = [];
  lineas.push(`GUÍA OFICIAL DEL OFICIO: ${oficio.nombre}`);
  lineas.push(`Según el catálogo oficial (INCUAL), este oficio corresponde a estas cualificaciones de nivel 2:`);
  oficio.cualificaciones.forEach(c => lineas.push(`- ${c.codigo} ${c.nombre} (para ${c.ambito}).`));
  lineas.push(`En la ETAPA 2, además de lo general, asegurate de cubrir estas actividades oficiales, de a una pregunta por mensaje, con palabras simples y pidiendo ejemplos concretos. Empezá por las que tengan que ver con lo que la persona ya contó. Si la persona trabajó en casas particulares, incluí las de UC2262_2; si trabajó en residencias o centros, incluí las de UC1018_2.`);
  for (const u of unidadesDe(oficio)) {
    const un = UNIDADES[u];
    lineas.push(`${u}:`);
    un.rp.forEach(r => lineas.push(`  · ${r[2]} → ejemplo de pregunta: "${r[3]}"`));
  }
  lineas.push(`No leas esta lista a la persona ni le digas códigos, salvo que te los pida. No hace falta preguntar todo en una sola charla: si la persona se cansa, decile que puede seguir otro día.`);
  return lineas.join("\n");
}

// Lista de actividades con identificador, para que la IA relacione lo que contó la persona.
function guiaDossier(oficio) {
  const lineas = [];
  for (const u of unidadesDe(oficio)) {
    UNIDADES[u].rp.forEach(r => lineas.push(`${u}.${r[0]} = ${r[1]} (${r[2]})`));
  }
  return lineas.join("\n");
}

module.exports = { OFICIOS, UNIDADES, INDICADORES, detectar, porId, unidadesDe, guiaEntrevista, guiaDossier };
