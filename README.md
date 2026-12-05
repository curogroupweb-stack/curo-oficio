# CURO Oficio · Paso 1

Prepara la acreditación oficial de la experiencia laboral en España, hablando.

## Qué hace esta versión
- Pantalla con la marca CURO (logo, degradado turquesa-azul-violeta, misma línea que Curo Reader).
- La persona responde hablando (micrófono) o escribiendo, y puede escuchar las respuestas en voz alta.
- Etapa 1: revisa si cumple los requisitos para presentarse (Real Decreto 659/2023).
- Etapa 2: entrevista sobre su trabajo para juntar material del historial profesional.
- Botón «Ver resumen»: requisitos, oficio, experiencia en primera persona, formación, papeles para juntar y lo que falta preguntar. Se puede descargar.
- Todavía no guarda nada en Supabase ni pide iniciar sesión (eso llega en el paso 2).

## Archivos
- `index.html` — la pantalla.
- `logo.png` — logo de CURO.
- `api/chat.js` — conecta con la IA (Groq). Contiene las reglas del agente.

## Variable necesaria en Vercel
- `GROQ_API_KEY` — la misma clave de Groq que usás en tus otros proyectos.
- (Opcional) `GROQ_MODEL` — para cambiar el modelo de IA sin tocar el código.
