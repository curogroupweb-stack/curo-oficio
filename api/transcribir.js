// CURO Oficio - Convierte la grabación de voz en texto (Groq Whisper).
const { transcribir } = require("./_groq.js");

const MAX_BYTES = 3 * 1024 * 1024; // unos 2-3 minutos de audio

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Método no permitido" }); return; }
  const clave = process.env.GROQ_API_KEY;
  if (!clave) { res.status(500).json({ error: "Falta configurar GROQ_API_KEY en Vercel." }); return; }

  let cuerpo = req.body;
  if (typeof cuerpo === "string") { try { cuerpo = JSON.parse(cuerpo); } catch { cuerpo = {}; } }
  const base64 = cuerpo && typeof cuerpo.audio === "string" ? cuerpo.audio : "";
  const tipo = cuerpo && typeof cuerpo.tipo === "string" ? cuerpo.tipo.slice(0, 60) : "audio/webm";
  if (!base64) { res.status(400).json({ error: "No llegó la grabación." }); return; }

  const audio = Buffer.from(base64, "base64");
  if (audio.length < 1000) { res.status(400).json({ error: "La grabación es muy corta. Mantén el micrófono un poco más." }); return; }
  if (audio.length > MAX_BYTES) { res.status(413).json({ error: "La grabación es muy larga. Responde en partes más cortas." }); return; }

  try {
    const texto = await transcribir(clave, audio, tipo);
    if (!texto) { res.status(200).json({ texto: "", aviso: "No te escuché bien. Prueba de nuevo, más cerca del micrófono." }); return; }
    res.status(200).json({ texto });
  } catch (e) {
    console.error("Fallo al transcribir:", e.message);
    res.status(502).json({ error: "No pude entender el audio. Prueba de nuevo o escribe tu respuesta." });
  }
};

module.exports.config = { api: { bodyParser: { sizeLimit: "4mb" } } };
