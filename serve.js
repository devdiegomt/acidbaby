// Servidor estático mínimo para probar el juego: node serve.js  →  http://localhost:8080
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".wav": "audio/wav", ".mp3": "audio/mpeg" };

// /api/recomendaciones: la misma función que en Vercel (sin IDEAS_GITHUB_TOKEN contesta que no está lista).
const ideas = require("./api/recomendaciones.js");

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath === "/api/recomendaciones") {
      let raw = "";
      req.on("data", (d) => (raw += d));
      req.on("end", () => ideas({ method: req.method, headers: req.headers, body: raw }, res));
      return;
    }
    const file = path.join(ROOT, urlPath === "/" ? "index.html" : urlPath);
    if (!file.startsWith(ROOT)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end("No encontrado");
        return;
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(data);
    });
  })
  .listen(PORT, () => console.log(`Juego en http://localhost:${PORT}`));
