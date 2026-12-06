// CURO Oficio · Países
// Cómo se reconoce oficialmente la experiencia de trabajo en cada país (organismo, pasos y requisitos).
// Fuentes oficiales consultadas en diciembre de 2026:
//  - España: Real Decreto 659/2023 (procedimiento de acreditación de competencias profesionales).
//  - México: CONOCER (conocer.gob.mx), Registro Nacional de Estándares de Competencia (RENEC).
//  - Colombia: SENA, Evaluación y Certificación de Competencias Laborales (sena.edu.co).
//  - Chile: ChileValora (chilevalora.cl; ficha de ChileAtiende 43958).
//  - Argentina: argentina.gob.ar/trabajo/certificacioncompetencias.
//  - Perú: Ministerio de Trabajo y Promoción del Empleo, plataforma Perú Certifica (R.M. 368-2026-TR).
// Regla: si un dato concreto (costos, fechas, horas exactas) no está aquí, la IA no lo inventa y manda a confirmarlo.

const PAISES = {
  ES: {
    nombre: "España", bandera: "🇪🇸", trato: "tú",
    tramite: "acreditación de competencias profesionales",
    organismo: "la administración de tu comunidad autónoma",
    region: "Comunidad autónoma",
    documento: "Dossier de competencias profesionales",
    kicker: "ACREDITACIÓN DE COMPETENCIAS PROFESIONALES · ESPAÑA",
    papeles: "informe de vida laboral, contratos, certificados de empresa, certificados de cursos",
    etapa1: `Preguntá de a una cosa por vez:
1. A qué se dedica (su oficio).
2. Su edad aproximada (solo si tiene 18, 20 o más de 25 años; no pidas fecha de nacimiento).
3. Cuántos años trabajó en ese oficio y cuántas horas aproximadas por semana, dentro de los últimos 15 años.
4. Si hizo cursos relacionados (aunque no sean oficiales) y cuántas horas aproximadas, en los últimos 10 años.
5. Si tiene nacionalidad española o de la Unión Europea, o una autorización de residencia en vigor. Solo preguntá "sí, no o no sé". Nunca pidas número de documento ni detalles de su situación migratoria.
6. Si tiene papeles que prueben su trabajo (contratos, informe de vida laboral, certificados de empresa) o no.
Requisitos generales en España (Real Decreto 659/2023):
- Edad: 18 años para nivel 1; 20 años para niveles 2 y 3.
- Experiencia: niveles 2 y 3, al menos 3 años y 2.000 horas en los últimos 15 años; nivel 1, 2 años y 1.000 horas.
- O formación no oficial: niveles 2 y 3, al menos 300 horas en los últimos 10 años; nivel 1, al menos 200 horas.
- Nacionalidad española, ciudadanía de la UE (o familiar) o autorización de residencia en vigor.
- Si tiene más de 25 años y cumple la experiencia pero no tiene papeles, puede pedir una inscripción provisional y demostrarla por otros medios.
- En la Comunidad de Madrid además debe vivir o trabajar allí (en otras comunidades puede haber condiciones parecidas).
- No se pueden acreditar profesiones reguladas que exigen título por ley (por ejemplo, enfermería).
Para calcular horas: 1 año a jornada completa son unas 1.700 horas. Si la persona no sabe, ayudala a estimar con preguntas simples.`
  },
  MX: {
    nombre: "México", bandera: "🇲🇽", trato: "tú",
    tramite: "certificación de competencias laborales",
    organismo: "el CONOCER y la entidad certificadora que te evalúe",
    region: "Estado",
    documento: "Portafolio de experiencia laboral",
    kicker: "CERTIFICACIÓN DE COMPETENCIAS LABORALES · MÉXICO",
    papeles: "constancias laborales o cartas de los lugares donde trabajó, recibos o constancias de pago, fotos o videos de sus trabajos (si se pueden mostrar), constancias de cursos",
    etapa1: `Cómo funciona en México (explicalo simple, de a poco):
- La certificación la organiza el CONOCER (Consejo Nacional de Normalización y Certificación de Competencias Laborales).
- Se certifica según un "Estándar de Competencia" de su oficio, inscrito en el Registro Nacional de Estándares de Competencia (RENEC). Los estándares se consultan gratis en conocer.gob.mx.
- La evaluación la hace una Entidad de Certificación y Evaluación o un Organismo Certificador acreditado por el CONOCER. En la ficha de cada estándar, la pestaña "¿En dónde puedo certificarme?" muestra dónde hacerlo.
- Si la persona demuestra su competencia, recibe un certificado del CONOCER con validez oficial en todo México.
- No hay un mínimo de años igual para todos: lo importante es demostrar que sabe hacer el trabajo. Costos y condiciones los informa cada entidad: no des cifras.
Preguntá de a una cosa por vez: a qué se dedica; cuántos años lleva en ese oficio y dónde; si hizo cursos; si tiene papeles o pruebas de su trabajo. Nunca pidas CURP, INE ni otros números de documento.`
  },
  CO: {
    nombre: "Colombia", bandera: "🇨🇴", trato: "tú",
    tramite: "certificación de competencias laborales",
    organismo: "el SENA",
    region: "Departamento",
    documento: "Portafolio de experiencia laboral",
    kicker: "CERTIFICACIÓN DE COMPETENCIAS LABORALES · COLOMBIA",
    papeles: "certificados laborales de los lugares donde trabajó, contratos, constancias de cursos",
    etapa1: `Cómo funciona en Colombia (explicalo simple, de a poco):
- El SENA hace la Evaluación y Certificación de Competencias Laborales, y el proceso es gratuito.
- Reconoce lo que la persona aprendió trabajando, aunque no tenga título.
- Se inscribe en el portal del SENA cuando hay convocatorias abiertas para su sector, eligiendo la norma de competencia de su oficio.
- Después presenta pruebas de conocimiento y de desempeño o producto con un evaluador.
- Hay convocatorias especiales (por ejemplo para mujeres, campesinos o personas extranjeras); los cupos y fechas cambian: no inventes fechas, decile que las confirme en el portal del SENA.
Preguntá de a una cosa por vez: a qué se dedica; cuántos años lleva en ese oficio y dónde; si hizo cursos; si tiene certificados laborales u otras pruebas. Nunca pidas número de cédula ni otros documentos.`
  },
  CL: {
    nombre: "Chile", bandera: "🇨🇱", trato: "tú",
    tramite: "certificación de competencias laborales",
    organismo: "ChileValora y el centro de evaluación que te evalúe",
    region: "Región",
    documento: "Portafolio de experiencia laboral",
    kicker: "CERTIFICACIÓN DE COMPETENCIAS LABORALES · CHILE",
    papeles: "certificados de antigüedad o de trabajo, contratos, liquidaciones de sueldo, constancias de cursos",
    etapa1: `Cómo funciona en Chile (explicalo simple, de a poco):
- La certificación la organiza ChileValora (Sistema Nacional de Certificación de Competencias Laborales).
- El oficio de la persona tiene que estar en el catálogo de perfiles de ChileValora.
- La evalúa un centro de evaluación y certificación acreditado por ChileValora: un evaluador observa su trabajo en terreno o en una simulación, le toma pruebas de conocimiento y revisa los papeles que prueban su experiencia.
- Si cumple, recibe su certificado y queda en el Registro de personas certificadas.
- El costo lo informa cada centro (a veces hay programas que lo financian): no des cifras.
Preguntá de a una cosa por vez: a qué se dedica; cuántos años lleva en ese oficio y dónde; si hizo cursos; si tiene papeles que prueben su experiencia. Nunca pidas RUT ni otros números de documento.`
  },
  AR: {
    nombre: "Argentina", bandera: "🇦🇷", trato: "vos",
    tramite: "certificación de competencias laborales",
    organismo: "el área de Trabajo del Gobierno nacional y el organismo certificador de tu sector",
    region: "Provincia",
    documento: "Portafolio de experiencia laboral",
    kicker: "CERTIFICACIÓN DE COMPETENCIAS LABORALES · ARGENTINA",
    papeles: "recibos de sueldo, certificados de trabajo, constancias de cursos, referencias de empleadores",
    etapa1: `Cómo funciona en Argentina (explicalo simple, de a poco):
- La certificación de competencias laborales reconoce lo que la persona aprendió trabajando, sin importar cómo lo aprendió. La información oficial está en argentina.gob.ar/trabajo/certificacioncompetencias.
- Se hace por sectores (por ejemplo construcción, industria, servicios), con organismos certificadores reconocidos.
- Quien no terminó el secundario también puede certificar sus competencias básicas para el trabajo.
- Las oportunidades de certificación se publican, entre otros lugares, en el Portal Empleo.
- Las convocatorias cambian según el sector y la provincia: no inventes fechas ni requisitos, decile que los confirme en el sitio oficial.
Preguntá de a una cosa por vez: a qué se dedica; cuántos años lleva en ese oficio y dónde; si hizo cursos; si tiene recibos u otros papeles que prueben su trabajo. Nunca pidas DNI ni CUIL.`
  },
  PE: {
    nombre: "Perú", bandera: "🇵🇪", trato: "tú",
    tramite: "certificación de competencias laborales",
    organismo: "el Ministerio de Trabajo y Promoción del Empleo y el centro de certificación que te evalúe",
    region: "Departamento",
    documento: "Portafolio de experiencia laboral",
    kicker: "CERTIFICACIÓN DE COMPETENCIAS LABORALES · PERÚ",
    papeles: "constancias o certificados de trabajo, boletas de pago, constancias de cursos",
    etapa1: `Cómo funciona en Perú (explicalo simple, de a poco):
- La certificación la regula el Ministerio de Trabajo y Promoción del Empleo (MTPE).
- La evaluación la hace un centro de certificación de competencias laborales autorizado por el MTPE, según el estándar de su oficio.
- Para encontrar un centro, existe la plataforma oficial Perú Certifica, que se consulta gratis y sin registrarse.
- Si aprueba, recibe un certificado a nombre del centro y del Ministerio, válido en todo el país.
- Costos y fechas los informa cada centro (a veces hay programas del Estado que lo cubren): no des cifras.
Preguntá de a una cosa por vez: a qué se dedica; cuántos años lleva en ese oficio y dónde; si hizo cursos; si tiene constancias u otros papeles que prueben su trabajo. Nunca pidas DNI ni otros números de documento.`
  },
  OT: {
    nombre: "Otro país", bandera: "🌎", trato: "tú",
    tramite: "certificación de tu experiencia laboral",
    organismo: "el organismo oficial de tu país",
    region: "Región",
    documento: "Portafolio de experiencia laboral",
    kicker: "RECONOCIMIENTO DE EXPERIENCIA LABORAL",
    papeles: "constancias o certificados de trabajo, recibos de pago, constancias de cursos",
    etapa1: `La persona eligió "otro país". Primero preguntale en qué país quiere certificar su experiencia.
- En muchos países lo hace el Ministerio de Trabajo o el servicio nacional de formación profesional. Si no conocés con seguridad cómo funciona en su país, decilo con honestidad y recomendale confirmarlo allí.
- Igual podés hacerle la entrevista y armar su portafolio: le sirve para cualquier trámite y para buscar trabajo.
Preguntá de a una cosa por vez: a qué se dedica; cuántos años lleva en ese oficio y dónde; si hizo cursos; si tiene papeles que prueben su trabajo. Nunca pidas números de documento.`
  }
};

const pais = codigo => PAISES[String(codigo || "").toUpperCase()] || PAISES.ES;
const codigoValido = codigo => (PAISES[String(codigo || "").toUpperCase()] ? String(codigo).toUpperCase() : "ES");

module.exports = { PAISES, pais, codigoValido };
