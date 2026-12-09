// Panel «¿Tienes recomendaciones?»: un cuadrito para escribir una idea para el juego y enviarla.
// Se manda a /api/recomendaciones (api/recomendaciones.js), que la guarda como una issue en el
// repositorio del juego. Con el juego abierto desde un archivo o sin internet, avisa que no se pudo.
(() => {
  if (!globalThis.document?.body) return;
  const TOPICS = ["Niveles", "Jefes", "Batalla", "Online o celular", "Otra cosa"];
  const MAX = 800;
  const WAIT_KEY = "acidito-ultima-recomendacion";
  const WAIT_MS = 30 * 1000;

  const panel = document.createElement("div");
  panel.id = "ideas-panel";
  panel.className = "overlay-panel";
  panel.hidden = true;
  panel.innerHTML = `
    <div class="box" role="dialog" aria-label="¿Tienes recomendaciones?">
      <header><h1>¿Tienes recomendaciones?</h1><button data-act="close" title="Cerrar (Esc)">✕</button></header>
      <p class="help">Cuéntennos qué les gustaría: un nivel, un jefe, una arena, algo que no funciona… ¡Todo sirve!</p>
      <p class="label">¿Sobre qué es?</p>
      <div class="topics">${TOPICS.map((t, i) => `<button data-topic="${t}"${i === 0 ? ' class="on"' : ""}>${t}</button>`).join("")}</div>
      <p class="label">Su idea:</p>
      <textarea id="ideas-text" rows="5" maxlength="${MAX}" placeholder="Por ejemplo: un jefe que sea un volcán…"></textarea>
      <p class="count"></p>
      <p class="label">Su nombre o apodo (si quieren):</p>
      <input id="ideas-name" maxlength="40" autocomplete="off" placeholder="Opcional" />
      <input id="ideas-web" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <div class="row"><button data-act="send" class="primary">Enviar</button></div>
      <p class="status"></p>
      <p class="note">Las recomendaciones se pueden ver en internet: no escriban datos personales (teléfono, dirección, apellidos).</p>
    </div>`;
  document.body.appendChild(panel);
  const $ = (sel) => panel.querySelector(sel);
  let topic = TOPICS[0];
  let sending = false;

  const status = (msg, ok = false) => {
    $(".status").textContent = msg;
    $(".status").classList.toggle("ok", ok);
  };
  const updateCount = () => ($(".count").textContent = `${$("#ideas-text").value.length} / ${MAX}`);

  function open() {
    panel.hidden = false;
    status("");
    updateCount();
    setTimeout(() => $("#ideas-text").focus(), 0);
  }
  function close() {
    panel.hidden = true;
    document.activeElement?.blur();
  }

  async function send() {
    if (sending) return;
    const texto = $("#ideas-text").value.trim();
    if (texto.length < 5) {
      status("Escriban un poquito más (al menos 5 letras).");
      return;
    }
    let last = 0;
    try {
      last = Number(localStorage.getItem(WAIT_KEY)) || 0;
    } catch {
      // Sin almacenamiento: no pasa nada.
    }
    if (Date.now() - last < WAIT_MS) {
      status("Esperen un momentico antes de mandar otra.");
      return;
    }
    sending = true;
    $('[data-act="send"]').disabled = true;
    status("Enviando…");
    try {
      const r = await fetch("api/recomendaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto,
          nombre: $("#ideas-name").value.trim(),
          tema: topic,
          web: $("#ideas-web").value,
          contexto: globalThis.Juego?.context?.() || {},
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) {
        try {
          localStorage.setItem(WAIT_KEY, String(Date.now()));
        } catch {
          // No pasa nada.
        }
        $("#ideas-text").value = "";
        updateCount();
        status("¡Gracias! Su recomendación ya llegó. 💡", true);
      } else status(data.error || "No se pudo enviar. Inténtenlo más tarde.");
    } catch {
      status("No se pudo enviar: revisen que haya internet.");
    } finally {
      sending = false;
      $('[data-act="send"]').disabled = false;
    }
  }

  panel.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.topic) {
      topic = b.dataset.topic;
      panel.querySelectorAll("[data-topic]").forEach((x) => x.classList.toggle("on", x === b));
    } else if (b.dataset.act === "close") close();
    else if (b.dataset.act === "send") send();
  });
  $("#ideas-text").addEventListener("input", updateCount);
  addEventListener("keydown", (e) => {
    if (!panel.hidden && e.key === "Escape") close();
  });

  globalThis.Recomendaciones = {
    open,
    close,
    get isOpen() {
      return !panel.hidden;
    },
  };
})();
