// Prueba del juego en red: tres copias del juego (anfitrión y dos invitados) en el mismo proceso,
// conectadas por una red de mentira con retraso. Comprueba que los tres ven la misma partida, que
// cada uno maneja su personaje y que una desincronización se corrige sola.
const fs = require("fs");
const vm = require("vm");
const ROOT = require("path").join(__dirname, "..", "src") + "/";

const source =
  fs.readFileSync(ROOT + "levels.js", "utf8") +
  "\n" +
  fs.readFileSync(ROOT + "levels2.js", "utf8") +
  "\n" +
  fs.readFileSync(ROOT + "levels3.js", "utf8") +
  "\n" +
  fs.readFileSync(ROOT + "batalla.js", "utf8") +
  "\n" +
  fs
    .readFileSync(ROOT + "game.js", "utf8")
    .replace(
      /\}\)\(\);\s*$/,
      `globalThis.G = { get players(){return players}, get state(){return state}, get levelIndex(){return levelIndex}, get level(){return level}, get doors(){return doors}, get golem(){return golem}, get roomIndex(){return roomIndex}, get battle(){return battle} };\n})();`,
    );

function makeGame(name) {
  const handlers = {};
  const ctxStub = new Proxy({}, {
    get: (_, k) => {
      if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop() {} });
      if (k === "measureText") return () => ({ width: 10 });
      return () => {};
    },
    set: () => true,
  });
  const canvasStub = () => ({ getContext: () => ctxStub, style: {}, width: 0, height: 0 });
  const storage = new Map();
  const sandbox = {
    document: { getElementById: canvasStub, createElement: canvasStub },
    addEventListener: (n, f) => (handlers[n] = f),
    innerWidth: 1024,
    innerHeight: 576,
    requestAnimationFrame: () => {},
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) },
    performance,
    structuredClone,
    URLSearchParams,
    console,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: `game-${name}.js` });
  return {
    name,
    J: sandbox.Juego,
    G: sandbox.G,
    down: (code) => handlers.keydown({ code, repeat: false, preventDefault() {} }),
    up: (code) => handlers.keyup({ code }),
  };
}

let failures = 0;
const check = (label, ok, extra = "") => {
  console.log(`${ok ? "OK  " : "FAIL"} ${label} ${extra}`);
  if (!ok) failures++;
};

// Red de mentira: estrella con el anfitrión en el centro (como en online.js) y un retraso en pasos.
const host = makeGame("anfitrión");
const g1 = makeGame("invitado 1");
const g2 = makeGame("invitado 2");
const games = [host, g1, g2];
let now = 0;
let latency = 3;
const queue = [];
const deliver = (to, msg) => queue.push({ at: now + latency, to, msg: JSON.parse(JSON.stringify(msg)) });
host.J.net.begin({ host: true, slot: 0, send: (m) => [g1, g2].forEach((g) => deliver(g, m)) });
for (const [g, slot] of [[g1, 1], [g2, 2]]) {
  g.J.net.begin({
    host: false,
    slot,
    send: (m) => {
      deliver(host, m);
      if (m.t === "in") [g1, g2].filter((o) => o !== g).forEach((o) => deliver(o, m)); // el anfitrión reenvía las teclas
    },
  });
}
function step(n = 1) {
  for (let i = 0; i < n; i++) {
    now++;
    for (const g of games) g.J.net.tick();
    for (let k = queue.length - 1; k >= 0; k--) {
      if (queue[k].at > now) continue;
      const { to, msg } = queue.splice(k, 1)[0];
      to.J.net.receive(msg);
    }
  }
}
const tap = (g, code) => { g.down(code); step(1); g.up(code); step(1); };
const pos = (g) => g.G.players.map((p) => `${p.x},${p.y}`).join(" ");
const sameWorld = () => games.every((g) => pos(g) === pos(host)) && games.every((g) => g.J.net.hash() === host.J.net.hash());
// Espera a que los tres estén en el mismo frame (sin teclas nuevas) para comparar.
function settle() {
  for (let i = 0; i < 60 && !games.every((g) => g.J.net.frame === host.J.net.frame); i++) step(1);
}

console.log("Juego en red");
check("El anfitrión está en la portada y los invitados esperan", host.G.state === "title" && g1.G.state === "netwait" && g2.G.state === "netwait");
tap(host, "Enter"); // temporada 1
tap(host, "Enter"); // nivel 1
step(latency + 2);
check("El anfitrión elige nivel y empieza para los tres", games.every((g) => g.G.state === "playing" && g.G.levelIndex === 0), games.map((g) => g.G.state).join(", "));
const x0 = host.G.players.map((p) => p.x);
host.down("KeyD"); g1.down("ArrowRight"); g2.down("KeyL");
step(14); // poco: a la derecha está la lava
host.up("KeyD"); g1.up("ArrowRight"); g2.up("KeyL");
settle();
check("Cada uno mueve su personaje (con las teclas que quiera)", host.G.players.every((p, i) => p.x > x0[i]), host.G.players.map((p, i) => `${x0[i]}→${p.x}`).join(" "));
check("…y los tres ven exactamente lo mismo", sameWorld(), games.map(pos).join(" | "));
const y1 = host.G.players[1].y;
g1.down("ArrowUp"); step(6); g1.up("ArrowUp");
step(10);
check("Gota salta en el PC de su jugador y en los otros dos", games.every((g) => g.G.players[1].y < y1), games.map((g) => g.G.players[1].y).join(", "));
settle();
check("…y siguen igual (y nadie ha muerto)", sameWorld() && host.G.state === "playing");
// Con más retraso de red también se mantienen iguales (el juego espera a las teclas que faltan).
latency = 12;
host.down("KeyA"); g2.down("KeyJ");
step(50);
host.up("KeyA"); g2.up("KeyJ");
latency = 3;
step(30);
settle();
check("Con más retraso, sigue sincronizado", sameWorld());
// Los botones táctiles (Juego.input) también valen online: el de Gota aprieta la flecha de Chispa
// (la que mandan los botones con el personaje por defecto) y se mueve Gota, en los tres PCs.
const gx = host.G.players[1].x;
g1.J.input.down("KeyD"); step(12); g1.J.input.up("KeyD");
settle();
check("Online, los botones táctiles mueven al personaje propio", games.every((g) => g.G.players[1].x > gx) && sameWorld(), games.map((g) => g.G.players[1].x).join(", "));
// Una desincronización (por ejemplo, un navegador que redondea distinto) se corrige sola.
g2.G.players[0].x += 40;
check("(Se desincroniza un invitado)", pos(g2) !== pos(host));
step(90);
settle();
check("El anfitrión lo detecta y le manda el estado completo", g2.J.net.syncs >= 1 && sameWorld(), `${g2.J.net.syncs} correcciones`);
// R (reintentar) de cualquiera reinicia el nivel para los tres.
host.down("KeyD"); step(20); host.up("KeyD"); step(10);
tap(g1, "KeyR");
step(20);
settle();
check("R de un invitado reinicia el nivel para los tres", sameWorld() && host.G.players[0].x === x0[0], `${host.G.players[0].x}`);
// Llegar a las puertas: gana en los tres y el anfitrión pasa al siguiente nivel para todos.
for (const g of games) for (const p of g.G.players) { const d = g.G.doors[p.ch.door]; p.x = d.c * 32 + 5; p.y = (d.r + 1) * 32 - p.h; p.vx = p.vy = 0; }
step(30);
check("Ganan en los tres PCs", games.every((g) => g.G.state === "won"), games.map((g) => g.G.state).join(", "));
tap(g1, "Enter");
check("Un invitado no puede pasar de nivel", games.every((g) => g.G.state === "won"));
tap(host, "Enter");
step(latency + 3);
check("El anfitrión pasa al siguiente nivel para todos", games.every((g) => g.G.state === "playing" && g.G.levelIndex === 1));
// La corrección del estado completo funciona en niveles con de todo (portales, ventiladores,
// banderas, marea, oscuridad, jefes…): se desincroniza un invitado y tiene que volver a coincidir.
const LEVELS_TO_SYNC = [[0, 8, "Portales"], [0, 3, "Corrientes de aire"], [0, 20, "El Guardián"], [1, 0, "1-1 (bandera)"], [1, 5, "1-6 (Gólem)"], [1, 7, "2-2 (marea y desagüe)"], [1, 11, "2-6 (Hidra)"], [1, 13, "3-2 (oscuridad y farol)"], [1, 17, "3-6 (Sombra)"], [1, 19, "4-2 (géiseres)"], [1, 22, "4-5 (relevos)"], [1, 23, "4-6 (Cangrejo)"], [1, 24, "5-1 (cintas)"], [1, 25, "5-2 (prensas)"], [1, 26, "5-3 (ascensores)"], [1, 27, "5-4 (cadena de montaje)"], [1, 29, "5-6 (Autómata)"], [2, 0, "T3 1-1 (hielo)"], [2, 1, "T3 1-2 (cornisas heladas)"], [2, 2, "T3 1-3 (cajas que patinan)"], [2, 5, "T3 1-6 (Yeti)"], [2, 6, "T3 2-1 (entre nubes)"], [2, 7, "T3 2-2 (ráfagas)"], [2, 8, "T3 2-3 (corrientes entre nubes)"], [2, 9, "T3 2-4 (tablones al viento)"], [2, 10, "T3 2-5 (isla del viento)"], [2, 11, "T3 2-6 (Ave de la tormenta)"], [2, 12, "T3 3-1 (lluvia)"], [2, 13, "T3 3-2 (metal y truenos)"], [2, 14, "T3 3-3 (tejados)"], [2, 15, "T3 3-4 (escaleras de metal)"], [2, 16, "T3 3-5 (corazón de la tormenta)"], [2, 17, "T3 3-6 (Nube negra)"]];
for (const [season, level, label] of LEVELS_TO_SYNC) {
  for (const g of games) g.J.net.receive({ t: "start", season, level });
  host.down("KeyD"); g1.down("ArrowLeft"); g2.down("KeyI");
  step(25);
  host.up("KeyD"); g1.up("ArrowLeft"); g2.up("KeyI");
  step(40);
  settle();
  const before = g2.J.net.syncs;
  g2.G.players[2].x += 23;
  g2.G.players[0].y -= 5;
  step(100);
  settle();
  check(`Corrige una desincronización en ${label}`, g2.J.net.syncs > before && sameWorld(), `${pos(g2)} / ${pos(host)}`);
}

// El desafío final: al pasar de sala, los tres pasan a la vez y siguen iguales; una
// desincronización dentro de una sala se corrige sin volver a la primera.
for (const g of games) g.J.net.receive({ t: "start", season: 2, level: 18 });
step(60);
settle();
for (const g of games) {
  g.G.golem.state = "dying";
  g.G.golem.timer = 1;
}
step(150);
settle();
for (const g of games) for (const p of g.G.players) { const d = g.G.doors[p.ch.door]; p.x = d.c * 32 + 5; p.y = (d.r + 1) * 32 - p.h; p.vx = p.vy = 0; }
step(30);
settle();
check("En el desafío final pasan los tres a la segunda sala a la vez", games.every((g) => g.G.roomIndex === 1 && g.G.state === "playing") && sameWorld(), games.map((g) => `sala ${g.G.roomIndex}`).join(", "));
const syncsBefore = g2.J.net.syncs;
g2.G.players[1].x += 30;
step(100);
settle();
check("Una desincronización en la segunda sala se corrige sin volver a la primera", g2.J.net.syncs > syncsBefore && sameWorld() && games.every((g) => g.G.roomIndex === 1), `${g2.J.net.syncs}`);

// Batalla en red: empieza para los tres, una desincronización se corrige sin salir de la batalla
// y el fin de una ronda (y la siguiente) llega a la vez a los tres.
for (const g of games) g.J.net.receive({ t: "start", battle: 0 });
step(40);
settle();
check("La batalla empieza para los tres en la misma arena", games.every((g) => g.G.battle?.arena === 0 && g.G.state === "playing" && g.G.level.battle) && sameWorld());
const syncBattle = g2.J.net.syncs;
g2.G.players[0].x += 30;
step(100);
settle();
check("Una desincronización en batalla se corrige sin salir de ella", g2.J.net.syncs > syncBattle && sameWorld() && games.every((g) => g.G.battle?.round === 1), `${g2.J.net.syncs}`);
// Gota y Acidito caen en charcos ajenos en los tres PCs a la vez: Chispa gana la ronda.
for (const g of games) {
  const [, w, a] = g.G.players;
  w.x = 34 * 32 + 5; w.y = 17 * 32 - w.h; a.x = 5 * 32 + 5; a.y = 17 * 32 - a.h;
}
step(220);
settle();
check("La ronda la gana Chispa en los tres y empieza la segunda para todos", games.every((g) => g.G.battle.scores.join() === "1,0,0" && g.G.battle.round === 2) && sameWorld(), games.map((g) => g.G.battle.scores.join() + "/" + g.G.battle.round).join(" | "));

// Caza de gemas en red: las gemas aparecen en el mismo sitio en los tres PCs.
for (const g of games) g.J.net.receive({ t: "start", battle: 3, mode: "gems" });
step(150);
settle();
check("La Caza de gemas empieza para los tres y las gemas salen en los mismos sitios", games.every((g) => g.G.battle?.mode === "gems" && g.G.battle.gems.length > 0) && games.every((g) => JSON.stringify(g.G.battle.gems) === JSON.stringify(host.G.battle.gems)) && sameWorld(), JSON.stringify(host.G.battle.gems));
const syncGems = g2.J.net.syncs;
g2.G.battle.gems.pop();
step(100);
settle();
check("Si un PC se desincroniza en la Caza de gemas, se corrige", g2.J.net.syncs > syncGems && JSON.stringify(g2.G.battle.gems) === JSON.stringify(host.G.battle.gems) && sameWorld(), `${g2.J.net.syncs}`);

// Si alguien se va, la partida termina con un aviso.
for (const g of games) g.J.net.end("Gota se desconectó");
check("Al desconectarse, todos vuelven a la portada", games.every((g) => g.G.state === "title" && !g.J.net.active));

process.exitCode = failures ? 1 : 0;
console.log(failures ? `\n${failures} fallos` : "\nTodo bien");
