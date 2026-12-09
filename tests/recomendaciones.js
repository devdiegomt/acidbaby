// Prueba de la función que recibe las recomendaciones (api/recomendaciones.js): valida lo que
// llega, arma la issue y la manda a GitHub (aquí, a un fetch de mentira).
const handler = require("../api/recomendaciones.js");

let failures = 0;
const check = (label, ok, extra = "") => {
  console.log(`${ok ? "OK  " : "FAIL"} ${label} ${extra}`);
  if (!ok) failures++;
};
const fakeRes = () => {
  const res = { statusCode: 0, headers: {}, body: "" };
  res.setHeader = (k, v) => (res.headers[k] = v);
  res.end = (b) => (res.body = b);
  return res;
};
let calls = [];
const fakeFetch = (ok = true) => async (url, opts) => {
  calls.push({ url, opts });
  return { ok, json: async () => ({ number: 42 }) };
};
let clock = 1e9;
async function send(body, { token = "secreto", ok = true, ip = "1.1.1.1", method = "POST" } = {}) {
  const res = fakeRes();
  await handler({ method, headers: { "x-forwarded-for": ip }, body }, res, { fetch: fakeFetch(ok), token, now: () => clock });
  clock += 60 * 1000;
  return { status: res.statusCode, data: JSON.parse(res.body) };
}

(async () => {
  console.log("Recomendaciones");
  let r = await send({ texto: "Un jefe que sea un volcán gigante", nombre: "Juli", tema: "Jefes", contexto: { pantalla: "title", online: "no" } });
  check("Una recomendación válida se guarda como issue", r.status === 200 && r.data.ok && r.data.numero === 42, JSON.stringify(r));
  const sent = JSON.parse(calls[0].opts.body);
  check("…en el repositorio del juego, con el token", calls[0].url === "https://api.github.com/repos/devdiegomt/acidbaby/issues" && calls[0].opts.headers.Authorization === "Bearer secreto");
  check("…con el tema y el comienzo del texto en el título", sent.title.startsWith("[Recomendación · Jefes] Un jefe que sea un volcán"), sent.title);
  check("…y el texto, el nombre y dónde estaba en el cuerpo", sent.body.includes("> Un jefe que sea un volcán gigante") && sent.body.includes("**De:** Juli") && sent.body.includes("- pantalla: title"));
  calls = [];
  r = await send({ texto: "Hola @devdiegomt mira esto", tema: "Raro" });
  const s2 = JSON.parse(calls[0].opts.body);
  check("No puede mencionar a nadie con @ y un tema raro pasa a «Otra cosa»", !/@devdiegomt/.test(s2.body) && s2.title.includes("Otra cosa"), s2.body.split("\n")[3]);
  calls = [];
  r = await send({ texto: "hey" });
  check("Muy corta: se rechaza sin llamar a GitHub", r.status === 400 && !calls.length, r.data.error);
  r = await send({ texto: "x".repeat(801) });
  check("Muy larga: se rechaza", r.status === 400);
  r = await send({ texto: "Compra relojes baratos aquí", web: "http://spam" });
  check("Con el campo trampa lleno (un robot): dice que sí pero no guarda nada", r.status === 200 && r.data.ok && !calls.length);
  r = await send("{no es json");
  check("Algo que no es JSON: se rechaza", r.status === 400);
  r = await send({ texto: "Una idea bonita para el juego" }, { token: "" });
  check("Sin token configurado: avisa que por ahora no se puede", r.status === 503 && !calls.length);
  r = await send({ texto: "Una idea bonita para el juego" }, { method: "GET" });
  check("Solo se aceptan envíos (POST)", r.status === 405);
  r = await send({ texto: "Otra idea para el juego" }, { ok: false, ip: "2.2.2.2" });
  check("Si GitHub falla, avisa que lo intenten más tarde", r.status === 502 && !r.data.ok);
  // Dos seguidas desde la misma IP: la segunda espera.
  const res1 = fakeRes(), res2 = fakeRes();
  await handler({ method: "POST", headers: { "x-forwarded-for": "3.3.3.3" }, body: { texto: "Primera idea del día" } }, res1, { fetch: fakeFetch(), token: "t", now: () => clock });
  await handler({ method: "POST", headers: { "x-forwarded-for": "3.3.3.3" }, body: { texto: "Segunda idea del día" } }, res2, { fetch: fakeFetch(), token: "t", now: () => clock + 1000 });
  check("Dos seguidas desde el mismo sitio: la segunda tiene que esperar", res1.statusCode === 200 && res2.statusCode === 429);
  process.exitCode = failures ? 1 : 0;
  console.log(failures ? `\n${failures} fallos` : "\nTodo bien");
})();
