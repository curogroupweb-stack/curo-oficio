// CURO Oficio - Voz realista (Google Cloud Text-to-Speech, voces Chirp 3 HD).
// Necesita la variable GOOGLE_TTS_API_KEY en Vercel.
// Opcional: GOOGLE_TTS_IDIOMA (por defecto es-ES; por ejemplo es-US para español latinoamericano).

const BASE = "https://texttospeech.googleapis.com/v1";
const IDIOMA = process.env.GOOGLE_TTS_IDIOMA || "es-ES";
let vocesCache = null;

// Límite real: antes de pedir cada audio a Google, se reserva en Supabase.
// La función oficio_reservar_voz deja de autorizar al llegar a 900.000 caracteres en el mes
// (margen bajo el millón gratis de Google). Si Supabase no responde, no se usa Google (para no gastar).
async function reservarCaracteres(cantidad) {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) return false;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/oficio_reservar_voz`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: clave },
      body: JSON.stringify({ p_caracteres: cantidad })
    });
    if (!r.ok) { console.error("Supabase límite voz:", r.status, (await r.text()).slice(0, 200)); return false; }
    return (await r.json()) === true;
  } catch (e) {
    console.error("Supabase límite voz:", e.message);
    return false;
  }
}

async function elegirVoz(clave, genero) {
  if (!vocesCache) {
    const r = await fetch(`${BASE}/voices?languageCode=${encodeURIComponent(IDIOMA)}&key=${encodeURIComponent(clave)}`);
    if (!r.ok) throw new Error(`voces_${r.status}: ${(await r.text()).slice(0, 300)}`);
    const d = await r.json();
    vocesCache = (d.voices || []).filter(v => (v.languageCodes || []).includes(IDIOMA));
  }
  const buscado = genero === "hombre" ? "MALE" : "FEMALE";
  const porCalidad = [/Chirp3-HD/i, /Chirp-HD/i, /Neural2/i, /Wavenet/i, /./];
  for (const patron of porCalidad) {
    const v = vocesCache.filter(x => patron.test(x.name) && x.ssmlGender === buscado).sort((a, b) => a.name.localeCompare(b.name));
    if (v.length) return v[0].name;
  }
  return null;
}

function limpiarTexto(t) {
  return String(t || "")
    .replace(/[*#_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2500);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Método no permitido" }); return; }
  const clave = process.env.GOOGLE_TTS_API_KEY;
  if (!clave) { res.status(501).json({ error: "voz_no_configurada" }); return; }

  let cuerpo = req.body;
  if (typeof cuerpo === "string") { try { cuerpo = JSON.parse(cuerpo); } catch { cuerpo = {}; } }
  const texto = limpiarTexto(cuerpo && cuerpo.texto);
  const genero = cuerpo && cuerpo.genero === "hombre" ? "hombre" : "mujer";
  if (!texto) { res.status(400).json({ error: "Sin texto" }); return; }

  const permitido = await reservarCaracteres(texto.length);
  if (!permitido) { res.status(429).json({ error: "limite_mensual" }); return; }

  try {
    const nombre = await elegirVoz(clave, genero);
    if (!nombre) { res.status(502).json({ error: "No hay voces disponibles" }); return; }
    const r = await fetch(`${BASE}/text:synthesize?key=${encodeURIComponent(clave)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: texto },
        voice: { languageCode: IDIOMA, name: nombre },
        audioConfig: { audioEncoding: "MP3" }
      })
    });
    if (!r.ok) {
      console.error("Google TTS:", r.status, (await r.text()).slice(0, 400));
      res.status(502).json({ error: "La voz no está disponible ahora." });
      return;
    }
    const d = await r.json();
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ audio: d.audioContent, voz: nombre });
  } catch (e) {
    console.error("Fallo en la voz:", e.message);
    res.status(502).json({ error: "La voz no está disponible ahora." });
  }
};
