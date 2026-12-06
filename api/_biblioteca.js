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
//  - INCUAL, cualificación SSC413_1 Empleo doméstico (Orden PRA/260/2017):
//    https://incual.educacion.gob.es/documents/20195/94271/SSC413_1_RV+-+Q_Documento+publicado/e3f6fd79-12c6-4fb5-b078-10ec7f15b84a
//  - INCUAL, cualificación SSC319_1 Limpieza de superficies y mobiliario en edificios y locales (Orden PRE/2053/2015):
//    https://incual.educacion.gob.es/documents/20195/94271/SSC319_1_RV+-+Q_Documento+publicado/fe1837d8-3fb7-4c86-93b4-83070351067b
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
  },
  // ---------- Limpieza en domicilios (SSC413_1 Empleo doméstico) ----------
  UC1330_1: {
    nombre: "Realizar la limpieza de domicilios particulares, en domicilio particular",
    rp: [
      ["RP1", "Limpiar el mobiliario y los objetos ubicados en el interior de domicilios particulares, empleando los útiles y productos", "Limpiar muebles y objetos de la casa", "¿Cómo limpias los muebles y los objetos delicados? ¿Qué productos usas?"],
      ["RP2", "Limpiar las paredes, puertas, suelos, rodapiés y alfombras, entre otros, seleccionando los útiles", "Limpiar suelos, paredes, puertas y alfombras", "¿Cómo limpias los suelos? ¿Cambias de producto según si es madera, baldosa o alfombra?"],
      ["RP3", "Limpiar los cristales de las ventanas y elementos del entorno circundante", "Limpiar ventanas y cristales", "¿Cómo limpias las ventanas para que no queden marcas?"],
      ["RP4", "Limpiar el cuarto de baño y los sanitarios del domicilio particular utilizando útiles y productos de higienización", "Limpiar y desinfectar el baño", "Cuéntame cómo limpias un baño, paso a paso."],
      ["RP5", "Limpiar la cocina del domicilio particular, utilizando útiles y productos de higienización para la desinfección", "Limpiar y desinfectar la cocina", "¿Cómo limpias la cocina, el horno o la nevera?"]
    ]
  },
  UC1331_1: {
    nombre: "Realizar el proceso de elaboración de alimentos en sus fases de compra, organización, manipulación, cocinado y conservación, en domicilio particular",
    rp: [
      ["RP1", "Comprar alimentos y productos para surtir y reponer la despensa, de acuerdo con las indicaciones", "Hacer la compra", "¿Haces la compra? ¿Cómo sabes qué hace falta?"],
      ["RP2", "Almacenar los productos adquiridos en los espacios habilitados según indicaciones, para preservar la conservación", "Guardar los alimentos para que se conserven bien", "¿Cómo guardas lo que compras? ¿Qué va a la nevera y qué al congelador?"],
      ["RP3", "Cocinar los alimentos para su consumo posterior, en función de la planificación indicada, respetando los tiempos", "Cocinar", "¿Qué platos cocinas? ¿Alguien de la casa tiene una dieta especial?"],
      ["RP4", "Limpiar la vajilla, utensilios, electrodomésticos y superficies utilizadas tras el proceso de elaboración y consumo", "Lavar la vajilla y dejar la cocina limpia después de cocinar", "Después de cocinar y comer, ¿cómo dejas la cocina?"]
    ]
  },
  UC1332_1: {
    nombre: "Efectuar el proceso de lavado, planchado y cosido básico manual de prendas de vestir y ropa de hogar, y la preparación de camas, en domicilio particular",
    rp: [
      ["RP1", "Efectuar el proceso de lavado y secado de la ropa de hogar (sábanas, toallas, cortinas, entre otras)", "Lavar y secar la ropa", "¿Cómo separas la ropa antes de lavarla? ¿Te fijas en las etiquetas?"],
      ["RP2", "Planchar la ropa para garantizar su higiene, conservación y estética efectuando su posterior distribución", "Planchar y guardar la ropa", "¿Planchas? ¿Cómo cuidas las prendas delicadas?"],
      ["RP3", "Realizar el cosido básico manual de la ropa, utilizando los útiles y técnicas acordes al tejido", "Coser a mano: botones, dobladillos, arreglos pequeños", "¿Coses botones o haces pequeños arreglos?"],
      ["RP4", "Preparar las camas para permitir su utilización, contribuyendo al descanso, limpieza y orden", "Hacer las camas y cambiar las sábanas", "¿Cada cuánto cambias las sábanas y cómo haces las camas?"]
    ]
  },
  // ---------- Limpieza de edificios y locales (SSC319_1) ----------
  UC0972_1: {
    nombre: "Realizar la limpieza de suelos, paredes y techos en edificios y locales",
    rp: [
      ["RP1", "Seleccionar las tareas de limpieza en función de los tipos de intervención", "Organizar qué limpiar según el lugar (oficina, hospital, comercio…)", "¿Cómo organizas la limpieza de un lugar? ¿Cambia según si es oficina, hospital o comercio?"],
      ["RP2", "Seleccionar útiles, procedimientos y productos para la limpieza e higienización", "Elegir los útiles y productos adecuados", "¿Cómo eliges el producto y los útiles para cada superficie? ¿Usas colores distintos de bayetas?"],
      ["RP3", "Identificar la ubicación previa de los enseres, así como de puertas, ventanas o aberturas disponibles", "Revisar el lugar antes de empezar y dejar todo como estaba", "Antes de empezar, ¿qué miras del lugar? ¿Mueves cosas y después las dejas en su sitio?"],
      ["RP4", "Ejecutar la limpieza de suelos, paredes y techos verificando la retirada de suciedad y residuos", "Limpiar suelos, paredes y techos", "Cuéntame cómo fregas un pasillo grande o limpias paredes y techos."],
      ["RP5", "Ejecutar la revisión visual y almacenamiento de los útiles electromecánicos de fácil manejo", "Revisar y guardar los aparatos sencillos (aspiradora y similares)", "Al terminar, ¿cómo revisas y guardas la aspiradora u otros aparatos?"]
    ]
  },
  UC0996_1: {
    nombre: "Llevar a cabo la limpieza del mobiliario ubicado en el interior de los espacios a intervenir",
    rp: [
      ["RP1", "Seleccionar el tratamiento a aplicar en función del tipo y de las propiedades del mobiliario", "Limpiar cada mueble según su material", "¿Limpias igual una mesa de madera que una de metal o una pantalla? ¿Qué cambias?"],
      ["RP2", "Eliminar los residuos situados en las papeleras comprobando su total vaciado", "Vaciar papeleras y separar residuos", "¿Cómo vacías las papeleras? ¿Separas el reciclaje?"],
      ["RP3", "Realizar la higienización de los aseos aplicando técnicas y productos de limpieza", "Limpiar y desinfectar aseos", "Cuéntame cómo limpias un aseo de uso público, paso a paso."],
      ["RP4", "Ejecutar la revisión visual y almacenaje de los útiles, herramientas y productos de limpieza", "Revisar y guardar útiles y productos", "¿Dónde y cómo guardas los productos de limpieza al terminar?"]
    ]
  },
  UC1087_1: {
    nombre: "Realizar la limpieza de cristales en edificios y locales",
    rp: [
      ["RP1", "Preparar la superficie acristalada y el espacio para realizar la limpieza de los cristales", "Preparar la zona antes de limpiar cristales", "Antes de limpiar cristales grandes o escaparates, ¿qué preparas?"],
      ["RP2", "Seleccionar el procedimiento de limpieza de cristales empleando útiles y productos", "Elegir cómo limpiar cada cristal", "¿Qué útiles usas para los cristales: mojador, rasqueta, pértiga…?"],
      ["RP3", "Emplear los útiles, máquinas, accesorios y productos de limpieza conforme a las especificaciones", "Usar bien útiles, máquinas y productos para cristales", "¿Limpiaste cristales en altura? ¿Con qué medidas de seguridad?"]
    ]
  },
  UC1088_1: {
    nombre: "Realizar la limpieza y tratamiento de superficies en edificios y locales utilizando maquinaria",
    rp: [
      ["RP1", "Limpiar las superficies, determinando procedimientos, máquinas, accesorios, útiles y productos", "Limpiar con máquinas eligiendo el método adecuado", "¿Usas máquinas de limpieza? ¿Cuáles?"],
      ["RP2", "Utilizar la máquina barredora garantizando la retirada de residuos del suelo", "Usar la barredora", "¿Manejaste una máquina barredora?"],
      ["RP3", "Utilizar la máquina fregadora según el tipo de suelo, conforme a las especificaciones", "Usar la fregadora", "¿Manejaste una fregadora? ¿Cómo la preparas y la limpias después?"],
      ["RP4", "Ejecutar el decapado para eliminar los restos de cera y/o la suciedad excesiva del suelo", "Decapar suelos (quitar cera vieja)", "¿Alguna vez quitaste la cera vieja de un suelo (decapado)?"],
      ["RP5", "Aplicar al suelo una cera para su protección y abrillantado, atendiendo a las recomendaciones", "Encerar suelos", "¿Enceraste suelos? ¿Cómo lo haces?"],
      ["RP6", "Ejecutar el abrillantado y cristalizado del suelo utilizando la máquina correspondiente", "Abrillantar o cristalizar suelos con máquina", "¿Abrillantaste o cristalizaste suelos de mármol o terrazo?"],
      ["RP7", "Ejecutar la limpieza de superficies (textiles, entre otras) y mobiliarios", "Limpiar moquetas, tapizados y otras superficies textiles", "¿Limpiaste moquetas o sillas tapizadas con máquina?"],
      ["RP8", "Ejecutar la revisión visual y almacenaje de los útiles, herramientas y productos de limpieza", "Revisar y guardar las máquinas y productos", "Al terminar, ¿cómo limpias y guardas las máquinas?"]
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
    ],
    nota: "Si la persona trabajó en casas particulares, incluí las de UC2262_2; si trabajó en residencias o centros, incluí las de UC1018_2."
  },
  {
    id: "limpieza",
    nombre: "Limpieza y empleo doméstico",
    familia: "Servicios Socioculturales y a la Comunidad",
    fuertes: ["limpio casas", "limpieza de casas", "limpiando casas", "empleada de hogar", "empleado de hogar", "empleada domestica", "trabajo domestico", "servicio domestico", "limpiadora", "limpiador", "limpieza de oficinas", "limpio oficinas", "empresa de limpieza", "limpiando oficinas", "fregadora", "barredora", "limpiacristales", "interna en una casa", "trabajo en casas"],
    debiles: ["limpi", "plancha", "friego", "fregar", "cocino", "casas", "oficinas", "cristales", "aseos", "lavadora", "sabanas"],
    cualificaciones: [
      { codigo: "SSC413_1", nivel: 1, norma: "Orden PRA/260/2017",
        nombre: "Empleo doméstico",
        ambito: "casas particulares",
        unidades: ["UC1330_1", "UC1331_1", "UC1332_1"] },
      { codigo: "SSC319_1", nivel: 1, norma: "Orden PRE/2053/2015",
        nombre: "Limpieza de superficies y mobiliario en edificios y locales",
        ambito: "oficinas, hospitales, comercios, colegios y otros edificios",
        unidades: ["UC0972_1", "UC0996_1", "UC1087_1", "UC1088_1"] }
    ],
    nota: "Si la persona limpia casas particulares, cubrí UC1330_1, UC1331_1 y UC1332_1. Si limpia oficinas, hospitales, comercios u otros edificios, cubrí UC0972_1, UC0996_1, UC1087_1 y UC1088_1 (las de maquinaria solo si las usa)."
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
  lineas.push(`Según el catálogo oficial (INCUAL), este oficio corresponde a estas cualificaciones:`);
  oficio.cualificaciones.forEach(c => lineas.push(`- ${c.codigo} ${c.nombre}, nivel ${c.nivel} (para ${c.ambito}).`));
  lineas.push(`En la ETAPA 2, además de lo general, asegurate de cubrir estas actividades oficiales, de a una pregunta por mensaje, con palabras simples y pidiendo ejemplos concretos. Empezá por las que tengan que ver con lo que la persona ya contó. ${oficio.nota || ""}`);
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
