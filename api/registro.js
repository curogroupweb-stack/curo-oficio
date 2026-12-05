// CURO Oficio - Registro de errores del navegador (para diagnosticar desde los registros de Vercel).
// No guarda datos personales: solo dónde pasó, el mensaje técnico y el tipo de navegador.
module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).end(); return; }
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  const corto = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").slice(0, n);
  console.error("CLIENTE", JSON.stringify({
    donde: corto(b && b.donde, 40),
    mensaje: corto(b && b.mensaje, 600),
    navegador: corto(req.headers["user-agent"], 200)
  }));
  res.status(204).end();
};
