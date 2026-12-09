// Recibe una recomendación desde el juego (panel «¿Tienes recomendaciones?») y la guarda como una
// issue en el repositorio del juego. GitHub avisa por correo a quien sigue el repositorio.
//
// Configuración en Vercel (Settings → Environment Variables):
//   IDEAS_GITHUB_TOKEN  token de GitHub con permiso para crear issues en el repositorio (obligatorio)
//   IDEAS_REPO          "dueño/repositorio" (por defecto devdiegomt/acidbaby)
// Sin IDEAS_GITHUB_TOKEN responde 503 y el juego dice que por ahora no se pueden enviar.

const REPO = process.env.IDEAS_REPO || "devdiegomt/acidbaby";
const MAX_TEXT = 800;
const MAX_NAME = 40;
const TOPICS = ["Niveles", "Jefes", "Batalla", "Online o celular", "Otra cosa"];
const COOLDOWN_MS = 30 * 1000; // por IP, mientras la función siga despierta (protección básica)
const recent = new Map();

// Limpia y comprueba lo que llega. Devuelve { error } o los datos listos.
function validate(body) {
  if (!body || typeof body !== "object") return { error: "No llegó nada." };
  if (body.web) return { error: "spam" }; // campo trampa: una persona no lo ve ni lo llena
  const text = String(body.texto || "").replace(/\r/g, "").trim();
  if (text.length < 5) return { error: "Escribe un poquito más (al menos 5 letras)." };
  if (text.length > MAX_TEXT) return { error: `Es muy largo: máximo ${MAX_TEXT} letras.` };
  const name = String(body.nombre || "").replace(/[\r\n]/g, " ").trim().slice(0, MAX_NAME);
  const topic = TOPICS.includes(body.tema) ? body.tema : "Otra cosa";
  const ctx = body.contexto && typeof body.contexto === "object" ? body.contexto : {};
  const context = Object.fromEntries(
    Object.entries(ctx)
      .slice(0, 8)
      .map(([k, v]) => [String(k).slice(0, 20), String(v).slice(0, 80)]),
  );
  return { text, name, topic, context };
}

// Arma la issue: el título con el tema y el comienzo del texto; el cuerpo, todo lo demás.
// Lo que escribió el jugador va citado y sin poder mencionar a nadie (@ se escapa).
function issueFor({ text, name, topic, context }) {
  const safe = (s) => s.replace(/@/g, "@​");
  const first = text.split("\n")[0];
  const title = `[Recomendación · ${topic}] ${first.length > 60 ? first.slice(0, 57) + "…" : first}`;
  const lines = [
    `**Tema:** ${topic}`,
    `**De:** ${name ? safe(name) : "(sin nombre)"}`,
    "",
    ...text.split("\n").map((l) => `> ${safe(l)}`),
  ];
  const ctx = Object.entries(context);
  if (ctx.length) lines.push("", "<details><summary>Dónde estaba en el juego</summary>", "", ...ctx.map(([k, v]) => `- ${k}: ${safe(v)}`), "", "</details>");
  lines.push("", "_Enviada desde el juego con «¿Tienes recomendaciones?»._");
  return { title: safe(title), body: lines.join("\n") };
}

async function handler(req, res, deps = {}) {
  const fetchFn = deps.fetch || globalThis.fetch;
  const token = deps.token ?? process.env.IDEAS_GITHUB_TOKEN;
  const now = deps.now || Date.now;
  const reply = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(data));
  };
  if (req.method !== "POST") return reply(405, { ok: false, error: "Solo se puede enviar (POST)." });
  if (!token) return reply(503, { ok: false, error: "Por ahora no se pueden enviar recomendaciones desde aquí." });

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const data = validate(body);
  // Al campo trampa se le contesta que sí, para que un robot no aprenda nada.
  if (data.error === "spam") return reply(200, { ok: true });
  if (data.error) return reply(400, { ok: false, error: data.error });

  const ip = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  const last = recent.get(ip) || 0;
  if (now() - last < COOLDOWN_MS) return reply(429, { ok: false, error: "Espera un momentico antes de mandar otra." });
  recent.set(ip, now());

  try {
    const r = await fetchFn(`https://api.github.com/repos/${REPO}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "acidito-recomendaciones",
      },
      body: JSON.stringify(issueFor(data)),
    });
    if (!r.ok) {
      recent.delete(ip);
      return reply(502, { ok: false, error: "No se pudo guardar. Inténtalo más tarde." });
    }
    const issue = await r.json();
    return reply(200, { ok: true, numero: issue.number });
  } catch {
    recent.delete(ip);
    return reply(502, { ok: false, error: "No se pudo guardar. Inténtalo más tarde." });
  }
}

module.exports = handler;
module.exports.validate = validate;
module.exports.issueFor = issueFor;
module.exports.TOPICS = TOPICS;
module.exports._recent = recent;
