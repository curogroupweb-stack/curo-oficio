// Ayudante común para hablar con Groq.
// Si un modelo no está disponible para la clave, prueba el siguiente
// y, si hace falta, consulta a Groq qué modelos tiene habilitados.

const BASE = "https://api.groq.com/openai/v1";

const PREFERIDOS_CHAT = [
  process.env.GROQ_MODEL,
  "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-20b",
  "llama-3.1-8b-instant"
].filter(Boolean);

const PREFERIDOS_VOZ = [
  process.env.GROQ_WHISPER_MODEL,
  "whisper-large-v3-turbo",
  "whisper-large-v3"
].filter(Boolean);

let cacheChat = null;
let cacheVoz = null;

async function modelosDisponibles(clave) {
  try {
    const r = await fetch(`${BASE}/models`, { headers: { Authorization: `Bearer ${clave}` } });
    if (!r.ok) return [];
    const d = await r.json();
    return (d.data || []).filter(m => m.active !== false).map(m => m.id);
  } catch {
    return [];
  }
}

function esModeloNoDisponible(status, texto) {
  return status === 404 || /model_not_found|does not exist|do not have access|decommissioned/i.test(texto);
}

async function candidatos(clave, preferidos, tipo) {
  const lista = [...preferidos];
  const disponibles = await modelosDisponibles(clave);
  const filtro = tipo === "voz" ? (id => /whisper/i.test(id)) : (id => !/whisper|guard|tts|playai|orpheus|compound|prompt/i.test(id));
  disponibles.filter(filtro).forEach(id => { if (!lista.includes(id)) lista.push(id); });
  return lista;
}

async function chat(clave, mensajes, { temperature = 0.5, max_tokens = 400, json = false } = {}) {
  const probar = async modelo => {
    const cuerpo = { model: modelo, messages: mensajes, temperature, max_tokens };
    if (json) cuerpo.response_format = { type: "json_object" };
    if (/gpt-oss/i.test(modelo)) { cuerpo.reasoning_effort = "low"; cuerpo.max_tokens = max_tokens + 600; }
    const r = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}` },
      body: JSON.stringify(cuerpo)
    });
    const texto = await r.text();
    return { ok: r.ok, status: r.status, texto };
  };

  const orden = cacheChat ? [cacheChat] : PREFERIDOS_CHAT;
  const probados = new Set();
  for (const lista of [orden, null]) {
    const modelos = lista || await candidatos(clave, PREFERIDOS_CHAT, "chat");
    for (const modelo of modelos) {
      if (probados.has(modelo)) continue;
      probados.add(modelo);
      const r = await probar(modelo);
      if (r.ok) {
        cacheChat = modelo;
        const d = JSON.parse(r.texto);
        return (d?.choices?.[0]?.message?.content || "").trim();
      }
      console.error(`Groq chat (${modelo}):`, r.status, r.texto.slice(0, 300));
      if (!esModeloNoDisponible(r.status, r.texto)) throw new Error(`groq_${r.status}`);
      if (cacheChat === modelo) cacheChat = null;
    }
  }
  throw new Error("sin_modelo");
}

async function transcribir(clave, audio, tipoMime) {
  const extension = /mp4|m4a|aac/i.test(tipoMime) ? "m4a" : /ogg/i.test(tipoMime) ? "ogg" : /wav/i.test(tipoMime) ? "wav" : "webm";
  const probar = async modelo => {
    const fd = new FormData();
    fd.append("file", new Blob([audio], { type: tipoMime || "audio/webm" }), `audio.${extension}`);
    fd.append("model", modelo);
    fd.append("language", "es");
    fd.append("response_format", "json");
    fd.append("temperature", "0");
    const r = await fetch(`${BASE}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}` },
      body: fd
    });
    const texto = await r.text();
    return { ok: r.ok, status: r.status, texto };
  };

  const orden = cacheVoz ? [cacheVoz] : PREFERIDOS_VOZ;
  const probados = new Set();
  for (const lista of [orden, null]) {
    const modelos = lista || await candidatos(clave, PREFERIDOS_VOZ, "voz");
    for (const modelo of modelos) {
      if (probados.has(modelo)) continue;
      probados.add(modelo);
      const r = await probar(modelo);
      if (r.ok) {
        cacheVoz = modelo;
        return (JSON.parse(r.texto).text || "").trim();
      }
      console.error(`Groq voz (${modelo}):`, r.status, r.texto.slice(0, 300));
      if (!esModeloNoDisponible(r.status, r.texto)) throw new Error(`groq_${r.status}`);
      if (cacheVoz === modelo) cacheVoz = null;
    }
  }
  throw new Error("sin_modelo");
}

module.exports = { chat, transcribir };
