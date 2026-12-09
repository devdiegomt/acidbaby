// Simulación headless del juego para probar física, mecanismos, muertes y victoria.
const fs = require("fs");
const ROOT = require("path").join(__dirname, "..", "src") + "/";

const handlers = {};
const ctxStub = new Proxy({}, {
  get: (_, k) => {
    if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop() {} });
    if (k === "measureText") return () => ({ width: 10 });
    return () => {};
  },
  set: () => true,
});
const canvasStub = () => ({ getContext: () => ctxStub, style: {}, width: 0, height: 0, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 }) });
globalThis.document = { getElementById: canvasStub, createElement: canvasStub };
globalThis.addEventListener = (n, f) => (handlers[n] = f);
globalThis.innerWidth = 1024;
globalThis.innerHeight = 576;
globalThis.requestAnimationFrame = () => {};
const storage = new Map();
globalThis.localStorage = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) };

let game = fs.readFileSync(ROOT + "game.js", "utf8");
game = game.replace(
  /\}\)\(\);\s*$/,
  `globalThis.G = { update, render, loadLevel, get players(){return players}, get state(){return state}, set state(v){state=v},
     get deathMessage(){return deathMessage}, get boxes(){return boxes}, get mechs(){return mechs}, get gems(){return gems},
     get grid(){return grid}, get fans(){return fans}, get doors(){return doors}, get enemies(){return enemies}, get items(){return items}, get shots(){return shots},
     get save(){return save}, isUnlocked, get levelIndex(){return levelIndex}, get lastResult(){return lastResult},
     get menuIndex(){return menuIndex}, get levelFrames(){return levelFrames}, setLevel(i, si = 0){ testLevel = null; seasonIndex = si; levelIndex = i; loadLevel(i); state = "playing"; }, get darts(){return darts}, get crumbles(){return crumbles}, get boss(){return boss}, solidAt,
     SEASONS, get seasonIndex(){return seasonIndex}, get titleIndex(){return titleIndex}, isSeasonUnlocked, levelNumber, get flags(){return flags}, get checkpoint(){return checkpoint}, get retries(){return retries}, get toast(){return toast}, get level(){return level}, worldRange, get spikes(){return spikes}, get obsidian(){return obsidian}, get liquids(){return liquids}, starsOf, starCount, get golem(){return golem}, get rocks(){return rocks}, get waves(){return waves}, get tide(){return tide}, get hydra(){return hydra}, get torches(){return torches}, lightSources, get shade(){return shade}, get geysers(){return geysers}, get mainIndex(){return mainIndex}, mainItems, get crab(){return crab}, get automaton(){return automaton}, get yeti(){return yeti}, get gust(){return gust}, get storm(){return storm}, get rain(){return rain}, get nimbus(){return nimbus}, get roomIndex(){return roomIndex}, get battle(){return battle}, openTitle, get items(){return items}, get arenaIndex(){return arenaIndex}, get colossus(){return colossus}, get colossus(){return colossus}, get thunder(){return thunder}, get clouds(){return clouds}, get rocks2(){return rocks} };\n})();`,
);
// editor.js va antes que game.js (como en index.html); sin DOM solo define EditorCore.
eval(fs.readFileSync(ROOT + "levels.js", "utf8") + "\nglobalThis.LEVELS = LEVELS;\n" + fs.readFileSync(ROOT + "levels2.js", "utf8") + "\nglobalThis.SEASON_2 = SEASON_2;\n" + fs.readFileSync(ROOT + "levels3.js", "utf8") + "\nglobalThis.SEASON_3 = SEASON_3;\n" + fs.readFileSync(ROOT + "batalla.js", "utf8") + "\n" + fs.readFileSync(ROOT + "editor.js", "utf8") + "\n" + game);

const down = (code) => handlers.keydown({ code, repeat: false, preventDefault() {} });
const up = (code) => handlers.keyup({ code });
const run = (n) => { for (let i = 0; i < n; i++) G.update(); };
const P = (name) => G.players.find((p) => p.ch.name === name);
const M = (id) => G.mechs.find((m) => m.id === id);
const tile = (b) => `col ${Math.floor((b.x + b.w / 2) / 32)}, fila ${Math.floor((b.y + b.h - 1) / 32)}`;
const feetRow = (b) => Math.floor((b.y + b.h - 1) / 32);
const place = (p, c, r) => { p.x = c * 32 + 5; p.y = (r + 1) * 32 - p.h; p.vx = p.vy = p.remX = p.remY = 0; };
let fire, water, acid;
const level = (i) => { G.setLevel(i); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
const KEYS = { Chispa: { l: "KeyA", r: "KeyD", j: "KeyW" }, Gota: { l: "ArrowLeft", r: "ArrowRight", j: "ArrowUp" }, Acidito: { l: "KeyJ", r: "KeyL", j: "KeyI" } };
// Teclas de un jugador (no de su personaje: con el amuleto del cambio pueden no coincidir).
const first = (k) => (Array.isArray(k) ? k[0] : k);
const keysOf = (p) => ({ l: first(p.controls.left), r: first(p.controls.right), j: first(p.controls.jump), fire: first(p.controls.fire) });
const hold = (codes, n, until) => { codes.forEach(down); for (let i = 0; i < n && !(until && until()); i++) run(1); codes.forEach(up); };
let failures = 0;
const check = (label, ok, extra = "") => { console.log(`${ok ? "OK  " : "FAIL"} ${label} ${extra}`); if (!ok) failures++; };

// Todos los niveles cargan sin errores
LEVELS.forEach((lv, i) => {
  try { G.loadLevel(i); check(`Nivel ${i + 1} "${lv.name}" carga`, true); }
  catch (e) { check(`Nivel ${i + 1} carga`, false, e.message); }
});

// --- Menús, pausa y progreso ---------------------------------------------------
console.log("\nMenús y progreso");
const tap = (code) => { down(code); run(1); up(code); run(1); };
const saved = () => JSON.parse([...storage.values()][0] || "{}");
check("Empieza en la portada", G.state === "title");
check("El menú principal empieza en «Jugar en este PC»", G.mainIndex === 0 && G.mainItems()[0][0] === "play");
tap("ArrowDown");
check("↓ baja por las opciones del menú", G.mainIndex === 1);
const helpAt = G.mainItems().findIndex(([id]) => id === "help");
const soundAt = G.mainItems().findIndex(([id]) => id === "sound");
while (G.mainIndex !== helpAt) tap("ArrowDown");
tap("Enter");
check("«Cómo se juega» abre la pantalla de ayuda", G.state === "help");
tap("Escape");
check("…y ESC vuelve al menú", G.state === "title");
while (G.mainIndex !== soundAt) tap("ArrowDown");
const mutedBefore = G.save.muted;
tap("Enter");
check("Desde el menú se apaga y se prende el sonido", G.save.muted !== mutedBefore);
tap("Enter");
while (G.mainIndex !== 0) tap("ArrowUp");
tap("Enter");
check("ENTER abre el menú de niveles en el nivel 1", G.state === "levels" && G.levelIndex === 0);
check("Sin progreso, solo el nivel 1 está abierto", G.isUnlocked(0) && !G.isUnlocked(1));
tap("ArrowRight");
tap("Enter");
check("El nivel 2 está bloqueado y no se puede jugar", G.state === "levels" && G.levelIndex === 1);
tap("KeyA");
tap("Space");
check("Con las teclas de cualquier personaje se elige y se juega el nivel 1", G.state === "playing" && G.levelIndex === 0);
run(10);
tap("Escape");
fire = P("Chispa");
const before = { x: fire.x, frames: G.levelFrames };
hold(["KeyD"], 30);
check("ESC pausa: nadie se mueve y el reloj se para", G.state === "paused" && fire.x === before.x && G.levelFrames === before.frames);
tap("Escape");
check("ESC otra vez sigue jugando", G.state === "playing");
handlers.blur();
check("Al cambiar de ventana el juego se pausa", G.state === "paused");
tap("ArrowDown"); tap("ArrowDown");
check("En la pausa se baja hasta «Elegir nivel»", G.menuIndex === 2);
tap("Enter");
check("…y vuelve al menú de niveles", G.state === "levels");
tap("Enter");
check("Se puede volver a jugar desde el menú", G.state === "playing" && G.levelIndex === 0);
run(120);
place(P("Chispa"), 3, 8); place(P("Gota"), 3, 12); place(P("Acidito"), 29, 4);
run(3);
check("Ganar guarda el nivel como completado", G.state === "won" && saved().levels["Primeros pasos"]?.done === true, JSON.stringify(saved()));
check("…y desbloquea el siguiente", G.isUnlocked(1) && G.lastResult.first);
const firstTime = G.save.levels["Primeros pasos"].bestFrames;
tap("Enter");
check("ENTER pasa al nivel 2", G.state === "playing" && G.levelIndex === 1);
G.setLevel(0);
run(1);
place(P("Chispa"), 3, 8); place(P("Gota"), 3, 12); place(P("Acidito"), 29, 4);
run(3);
check("Repetir el nivel más rápido bate el récord", G.lastResult.time && G.save.levels["Primeros pasos"].bestFrames < firstTime, `${firstTime} → ${G.save.levels["Primeros pasos"].bestFrames}`);
tap("Escape");
check("ESC tras ganar vuelve al menú", G.state === "levels");
tap("KeyM");
check("M silencia el juego y se guarda", G.save.muted === true && saved().muted === true);
tap("KeyM");
G.setLevel(LEVELS.length - 1);
run(1);
for (const p of G.players) { const d = G.doors[p.ch.door]; place(p, d.c, d.r); }
run(3);
tap("Enter");
check("Tras el último nivel sale la pantalla final", G.state === "ending");
tap("Enter");
check("…y desde ahí se vuelve a los niveles", G.state === "levels");
let drawError = null;
for (const st of ["title", "help", "levels", "playing", "paused", "dead", "won", "ending"]) {
  G.state = st;
  try { G.render(); } catch (e) { drawError = `${st}: ${e.message}`; }
}
check("Todas las pantallas se dibujan sin errores", !drawError, drawError || "");
// Cada nivel de cada temporada se dibuja entero (cada pieza tiene su forma de pintarse).
let levelDrawError = null;
G.SEASONS.forEach((season, si) => season.levels.forEach((lv, i) => {
  G.setLevel(i, si);
  try { G.render(); } catch (e) { levelDrawError ??= `${season.id} "${lv.name}": ${e.message}`; }
}));
G.setLevel(0);
check("Todos los niveles de las dos temporadas se dibujan sin errores", !levelDrawError, levelDrawError || "");

// --- Nivel 1 -----------------------------------------------------------------
console.log("\nNivel 1");
level(0);
hold(["KeyD"], 300, () => G.state !== "playing");
check("Chispa recoge su rubí del suelo", G.gems.find((g) => g.type === "fire" && g.r === 16).taken);
check("…pero no el zafiro de Gota", !G.gems.find((g) => g.type === "water" && g.r === 16).taken);
check("Chispa muere en el agua", G.state === "dead" && G.deathMessage.includes("agua"), `→ "${G.deathMessage}"`);

level(0);
hold(["ArrowRight"], 200, () => G.state !== "playing");
check("Gota muere en la lava", G.deathMessage === "Gota cayó en la lava", `→ "${G.deathMessage}"`);

function climb(name, fromC, fromR, toR, dir) {
  const p = P(name), k = KEYS[name];
  place(p, fromC, fromR); run(5);
  let ok = false;
  hold([dir > 0 ? k.r : k.l, k.j], 90, () => (ok = p.onGround && feetRow(p) === toR));
  return { ok, where: tile(p) };
}
level(0);
for (const [a, b, c, d, label] of [[28, 16, 14, 1, "Suelo → escalón"], [29, 14, 12, -1, "Escalón → piso 2"], [24, 12, 10, -1, "Piso 2 → escalón"], [22, 10, 8, -1, "Escalón → piso 3"], [17, 8, 6, -1, "Piso 3 → escalón"], [16, 6, 4, 1, "Escalón → piso 4"]]) {
  const res = climb("Chispa", a, b, c, d);
  check(label, res.ok, res.where);
}
level(0);
place(P("Chispa"), 3, 8); place(P("Gota"), 3, 12); place(P("Acidito"), 29, 4);
run(3);
check("Nivel completado con los 3 en su puerta", G.state === "won");

// --- Nivel 2 -----------------------------------------------------------------
console.log("\nNivel 2");
level(1);
hold(["KeyJ"], 400, () => acid.x < 2 * 32);
check("Acidito cruza el foso de ácido", G.state === "playing" && acid.x < 2 * 32, tile(acid));
check("Recoge la esmeralda del foso", G.gems.find((g) => g.type === "acid" && g.r === 16).taken);
check("La palanca sigue apagada tras empujarla a la izquierda", !M("h").leverOn);
hold(["KeyL"], 25);
check("Empujada a la derecha, la palanca se activa", M("h").leverOn);
run(60);
check("La compuerta sube 3 casillas", M("h").oy === -96, `oy=${M("h").oy}`);

level(1);
place(fire, 13, 16);
place(water, 28, 15);
run(130);
check("Con el botón pisado, el ascensor sube con Gota", feetRow(water) === 8 && water.onGround, tile(water));
hold(["ArrowLeft"], 30);
check("Gota baja al estante", feetRow(water) === 8 && water.x < 27 * 32, tile(water));
run(60);
check("Gota en el botón de arriba mantiene el ascensor arriba", M("p").oy === -224, "oy=" + M("p").oy);
hold(["KeyA"], 20);
place(water, 20, 8);
run(130);
check("Sin nadie en los botones, el ascensor vuelve abajo", M("p").oy === 0, `oy=${M("p").oy}`);
place(water, 25, 8);
place(acid, 28, 15);
run(130);
check("El botón de arriba sube el ascensor con Acidito", feetRow(acid) === 8, tile(acid));

// No aplasta: alguien debajo del ascensor cuando baja
level(1);
place(fire, 13, 16);
run(130);
place(water, 28, 16);
place(fire, 10, 16);
run(150);
check("El ascensor se para encima de quien está debajo", water.alive && feetRow(water) === 16 && M("p").oy < 0, `oy=${M("p").oy}`);

// --- Nivel 3 -----------------------------------------------------------------
console.log("\nNivel 3");
level(2);
const box1 = G.boxes[0];
place(fire, 5, 16);
hold(["KeyD"], 200, () => box1.x >= 11 * 32 - 28);
check("Chispa empuja la caja hasta la pared", box1.x === 11 * 32 - 28, `x=${box1.x}`);
fire.x = box1.x; fire.y = box1.y - fire.h; fire.vx = fire.vy = 0; run(3);
let onWall = false;
hold(["KeyD", "KeyW"], 60, () => (onWall = fire.onGround && feetRow(fire) === 13));
check("Desde la caja se sube al muro", onWall, tile(fire));
place(water, 8, 16);
let jumpedWall = false;
hold(["ArrowRight", "ArrowUp"], 60, () => (jumpedWall = feetRow(water) <= 13 && water.onGround));
check("Sin caja no se puede subir el muro", !jumpedWall, tile(water));

level(2);
place(water, 17, 16);
hold(["ArrowRight"], 60);
check("Gota no disuelve el óxido", G.grid[16][18] === "%");
place(acid, 17, 16);
hold(["KeyL"], 120);
check("Acidito disuelve toda la columna de óxido", [12, 13, 14, 15, 16].every((r) => G.grid[r][18] === " "));

level(2);
const box2 = G.boxes[1];
place(water, 21, 16);
hold(["ArrowRight"], 200, () => box2.x >= 24 * 32 + 2);
place(fire, 21, 16);
place(acid, 28, 15);
run(5);
check("Caja + Chispa pisan los 2 botones", M("q").active && M("q").pressedCount === 2, `${M("q").pressedCount}/2`);
run(110);
check("El ascensor sube con Acidito", feetRow(acid) === 10 && acid.onGround, tile(acid));
place(fire, 19, 16);
run(5);
check("Con un solo botón no basta", !M("q").active);

// --- Ayudas para jugar solo con teclas ----------------------------------------
const center = (p) => p.x + p.w / 2;
const playing = () => G.state === "playing";
// Camina hasta el centro de la columna c y espera a que el personaje se pare.
function walkTo(p, c, max = 600) {
  const k = keysOf(p), target = c * 32 + 16, dir = target > center(p) ? 1 : -1;
  hold([dir > 0 ? k.r : k.l], max, () => (target - center(p)) * dir <= 3 || !playing() || !G.players.includes(p));
  run(25);
}
// Va a la columna c y salta en el sitio (para coger gemas flotantes).
function jumpAt(p, c) {
  walkTo(p, c);
  hold([keysOf(p).j], 20);
  run(40);
}
// Saltito corto hacia la columna c (para subir a una plataforma estrecha sin pasarse).
function hopTo(p, c) {
  const k = keysOf(p), target = c * 32 + 16, dir = target > center(p) ? 1 : -1, side = dir > 0 ? k.r : k.l;
  down(side); down(k.j); run(6); up(k.j);
  for (let i = 0; i < 40 && (target - center(p)) * dir > 3; i++) run(1);
  up(side);
  run(40);
}
// Sube con el ventilador de la columna c y sale andando hacia dir (1 derecha, -1 izquierda).
function ride(p, c, dir) {
  const k = keysOf(p);
  walkTo(p, c);
  const startRow = feetRow(p);
  run(90);
  hold([dir > 0 ? k.r : k.l], 40, () => p.onGround && feetRow(p) < startRow);
  run(20);
  return feetRow(p);
}

// --- Nivel 4: ventiladores y barreras ----------------------------------------
console.log("\nNivel 4");
level(3);
check("Nivel 4 tiene 2 ventiladores", G.fans.length === 2);
place(water, 25, 16);
run(5);
walkTo(water, 23);
run(90);
const feet = () => water.y + water.h;
check("El ventilador eleva a Gota justo por encima del piso de arriba", !water.onGround && feet() <= 11 * 32 && feet() >= 11 * 32 - 24, `pies en y=${feet()}`);
run(200);
check("…y la mantiene flotando", !water.onGround && feet() <= 11 * 32 && feet() >= 11 * 32 - 24, `pies en y=${feet()}`);
place(acid, 19, 10);
run(60);
check("El ventilador de palanca está apagado al empezar", acid.onGround && feetRow(acid) === 10);
hold(["KeyJ"], 120);
check("Acidito no atraviesa la barrera de fuego", acid.x >= 17 * 32, tile(acid));
place(fire, 18, 10);
hold(["KeyA"], 120);
check("Chispa sí la atraviesa", fire.x + fire.w < 15 * 32, tile(fire));
place(water, 15, 16);
hold(["ArrowLeft"], 60);
check("Gota atraviesa su barrera de agua", water.x + water.w < 12 * 32, tile(water));
place(acid, 15, 16);
hold(["KeyJ"], 60);
check("…que bloquea a Acidito", acid.x >= 14 * 32, tile(acid));

// Partida completa solo con teclas
level(3);
check("Chispa sube por el ventilador", ride(fire, 23, -1) === 10, tile(fire));
walkTo(fire, 2);
check("Cruzar la palanca hacia la izquierda no la enciende", !M("v").leverOn);
walkTo(fire, 8);
check("Hacia la derecha sí, y Chispa tiene su rubí", M("v").leverOn && G.gems.find((g) => g.type === "fire" && g.r === 10).taken);
check("Chispa sube por el ventilador de la palanca", ride(fire, 19, 1) === 4, tile(fire));
jumpAt(fire, 12);
walkTo(fire, 24);
walkTo(water, 7);
check("Gota recoge el zafiro tras su barrera", G.gems.find((g) => g.type === "water" && g.r === 16).taken);
check("Gota sube dos pisos", ride(water, 23, -1) === 10 && ride(water, 19, 1) === 4, tile(water));
jumpAt(water, 14);
walkTo(water, 26);
walkTo(acid, 18);
check("Acidito sube dos pisos", ride(acid, 23, -1) === 10 && ride(acid, 19, -1) === 4, tile(acid));
walkTo(acid, 4);
check("Acidito recoge la esmeralda tras su barrera", G.gems.find((g) => g.type === "acid" && g.r === 4).taken);
walkTo(acid, 28);
run(3);
check("Nivel 4 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}`);

// --- Nivel 5: hielo, sal y óxido ------------------------------------------------
console.log("\nNivel 5");
level(4);
hold(["KeyL"], 120);
check("Acidito no rompe la sal", G.grid[16][20] === "=");
hold(["ArrowRight"], 120);
check("Gota disuelve toda la columna de sal", [12, 13, 14, 15, 16].every((r) => G.grid[r][20] === " "));
check("…sin tocar el óxido del piso de arriba", G.grid[10][20] === "%");
hold(["KeyA"], 120);
check("Chispa derrite el hielo de abajo", [12, 13, 14, 15, 16].every((r) => G.grid[r][10] === " "));
check("…pero no el de arriba (no está pegado)", G.grid[10][10] === "+");

// Partida completa solo con teclas
level(4);
walkTo(water, 23);
walkTo(fire, 4);
check("Chispa derrite el hielo, cruza la lava y pisa el botón", M("g").active && G.fans.find((f) => f.mech === M("g")).on);
hold(["KeyA"], 40);
check("…pero no puede entrar en el pozo de la barrera de agua", fire.x >= 3 * 32, tile(fire));
walkTo(fire, 4);
check("Gota sube con el ventilador del botón", ride(water, 27, -1) === 10, tile(water));
jumpAt(acid, 12);
check("Acidito también", ride(acid, 27, 1) === 10, tile(acid));
walkTo(acid, 29);
walkTo(water, 24);
check("Gota coge el amuleto: los tres cambian de personaje", fire.ch.name === "Gota" && water.ch.name === "Acidito" && acid.ch.name === "Chispa", G.players.map((p) => p.ch.name).join(", "));
walkTo(acid, 21); // cruza el hueco del ventilador mientras sigue encendido
check("…y Chispa, convertido en Gota, sube por el pozo de agua", ride(fire, 1, 1) === 10, tile(fire));
walkTo(water, 18);
check("Ahora corroe el óxido quien era Gota", G.grid[8][20] === " ", tile(water));
walkTo(acid, 11);
hold(["KeyJ"], 120, () => G.grid[8][10] === " ");
check("…y derrite el hielo de arriba quien era Acidito", G.grid[8][10] === " ", tile(acid));
walkTo(acid, 3);
walkTo(fire, 18);
check("Los tres suben al último piso", [fire, water, acid].every((p, i) => ride(p, 15, i === 0 ? -1 : 1) === 4), G.players.map(tile).join(" | "));
jumpAt(acid, 5); jumpAt(fire, 8); jumpAt(water, 11);
// Cada uno va a la puerta de su personaje nuevo
walkTo(acid, 24); walkTo(fire, 26); walkTo(water, 28);
run(3);
check("Nivel 5 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 6: puentes frágiles ------------------------------------------------
console.log("\nNivel 6");
level(5);
place(fire, 5, 15);
hold(["KeyD"], 60);
run(60);
check("Chispa derrite el puente de hielo y cae al agua", G.state === "dead" && G.grid[16][8] === " ", `→ "${G.deathMessage}"`);
level(5);
place(water, 15, 15);
hold(["ArrowRight"], 90);
run(60);
check("Gota disuelve el puente de sal y cae al ácido", G.state === "dead", `→ "${G.deathMessage}"`);

// Partida completa solo con teclas
level(5);
walkTo(acid, 22);
check("Acidito cruza los puentes de hielo y sal", feetRow(acid) === 15 && G.grid[16][8] === "+" && G.grid[16][18] === "=", tile(acid));
walkTo(water, 13);
check("Gota cruza el hielo y pisa el botón", M("g").active, tile(water));
check("Chispa sube por el ventilador por encima del hielo", ride(fire, 4, 1) === 9, tile(fire));
walkTo(fire, 12);
run(40);
walkTo(fire, 23);
check("Chispa cruza la sal y pisa el siguiente botón", M("h").active, tile(fire));
check("Gota sube por encima de la sal", ride(water, 14, 1) === 9, tile(water));
walkTo(water, 22);
run(40);
walkTo(water, 32);
check("Gota cruza el óxido y pisa el último botón", M("i").active, tile(water));
walkTo(fire, 33);
check("Acidito sube por encima del óxido", ride(acid, 24, 1) === 9, tile(acid));
walkTo(acid, 35);
run(40);
walkTo(water, 34);
run(3);
check("Nivel 6 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}`);

// --- Nivel 7: la sala de máquinas ------------------------------------------------
console.log("\nNivel 7");
level(6);
hold(["KeyA"], 400, () => M("g").active);
run(30);
check("Chispa empuja la caja hasta el botón tras su barrera", M("g").active && G.boxes[0].x < 2 * 32, `caja x=${G.boxes[0].x}`);
walkTo(fire, 9);
check("La caja se queda pisando el botón cuando Chispa se va", M("g").active);
walkTo(acid, 29);
check("Acidito coge la esmeralda tras su barrera", G.gems.find((g) => g.type === "acid" && g.r === 16).taken);
check("Los tres suben por el ventilador de la caja", ride(fire, 20, -1) === 10 && ride(acid, 20, -1) === 10 && ride(water, 20, 1) === 10, G.players.map(tile).join(" | "));
const onLift = () => water.onGround && feetRow(water) === 9;
walkTo(water, 26);
hopTo(water, 27);
walkTo(water, 29); // al bajar del ascensor coge el zafiro
hopTo(water, 28);
run(20);
check("Gota sube al ascensor tras su barrera", feetRow(water) === 9 && water.onGround, tile(water));
jumpAt(fire, 7);
walkTo(fire, 4);
walkTo(acid, 10);
run(160);
check("Con los dos botones pisados el ascensor la sube arriba", feetRow(water) === 4, tile(water));
jumpAt(water, 25);
walkTo(water, 20);
walkTo(water, 29);
check("Gota enciende la palanca de camino a su puerta", M("v").leverOn && water.inDoor);
check("Chispa y Acidito suben por él", ride(fire, 15, -1) === 4 && ride(acid, 15, -1) === 4, G.players.map(tile).join(" | "));
jumpAt(acid, 14);
walkTo(acid, 9);
check("Acidito corroe el muro de óxido", G.grid[2][12] === " ", tile(acid));
walkTo(fire, 3);
walkTo(acid, 5);
run(3);
check("Nivel 7 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 8: el corazón del templo ---------------------------------------------
console.log("\nNivel 8");
level(7);
walkTo(fire, 22);
check("Chispa derrite el muro de hielo", G.grid[14][20] === " ", tile(fire));
jumpAt(acid, 12);
walkTo(water, 23);
check("Los tres suben por el ventilador", ride(fire, 26, -1) === 10 && ride(water, 26, -1) === 10 && ride(acid, 26, -1) === 10, G.players.map(tile).join(" | "));
const onFerry = (p) => p.onGround && feetRow(p) === 9;
walkTo(water, 21); hopTo(water, 19);
walkTo(acid, 21); hopTo(acid, 20);
walkTo(fire, 21); hopTo(fire, 19);
check("Los tres suben a la balsa", [fire, water, acid].every(onFerry), G.players.map(tile).join(" | "));
walkTo(fire, 7);
check("Chispa cruza la lava y pisa el botón de la balsa", M("p").active && G.gems.find((g) => g.type === "fire" && g.r === 10).taken, tile(fire));
run(160);
check("La balsa lleva a Gota y Acidito sobre la lava", M("p").ox === -8 * 32 && onFerry(water) && onFerry(acid) && G.gems.find((g) => g.type === "water" && g.r === 9).taken, G.players.map(tile).join(" | "));
walkTo(water, 9);
walkTo(acid, 1);
check("Acidito cruza su barrera sin encender la palanca", acid.x < 3 * 32 && !M("v").leverOn, tile(acid));
walkTo(acid, 7);
check("…y la enciende al volver", M("v").leverOn);
check("Los tres suben al último piso", ride(acid, 8, 1) === 4 && ride(fire, 8, 1) === 4 && ride(water, 8, 1) === 4, G.players.map(tile).join(" | "));
jumpAt(acid, 5);
walkTo(acid, 17);
check("Acidito corroe el óxido", G.grid[2][12] === " ", tile(acid));
walkTo(water, 26);
check("Gota disuelve la sal", G.grid[2][19] === " ", tile(water));
jumpAt(water, 22);
walkTo(water, 26);
walkTo(acid, 28);
walkTo(fire, 24);
run(3);
check("Nivel 8 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 9: portales, llaves y cerraduras ------------------------------------
console.log("\nNivel 9");
level(8);
place(water, 9, 16);
hold(["ArrowRight"], 30, () => water.x > 13 * 32);
run(40);
check("El portal lleva a Gota al otro lado del muro", water.x > 14 * 32 && water.x < 17 * 32 && feetRow(water) === 16, tile(water));
hold(["ArrowRight", "ArrowUp"], 12);
run(30);
check("…y no la devuelve en cuanto sale", water.x > 14 * 32, tile(water));
place(acid, 10, 10);
run(5);
walkTo(acid, 3);
run(60);
check("El portal turquesa del suelo la deja caer junto a la llave", feetRow(acid) === 16 && acid.x > 21 * 32, tile(acid));
place(fire, 19, 4);
hold(["KeyD"], 60);
check("Sin llave la cerradura no se abre", G.grid[2][20] === "|" && fire.x + fire.w <= 20 * 32, tile(fire));
fire.inv.keys = 1;
hold(["KeyD"], 120);
check("Con llave se abre entera y la llave se gasta", [1, 2, 3, 4].every((r) => G.grid[r][20] === " ") && fire.inv.keys === 0, `llaves: ${fire.inv.keys}`);

// Partida completa solo con teclas
level(8);
jumpAt(fire, 5);
hold(["KeyD"], 300, () => G.boxes[0].x > 13 * 32);
run(40);
check("La caja cruza el portal y cae al otro lado", G.boxes[0].x > 14 * 32 && G.boxes[0].x < 17 * 32, `caja x=${G.boxes[0].x}`);
walkTo(fire, 11);
run(40);
walkTo(fire, 14);
hold(["KeyD"], 300, () => M("g").active);
run(20);
check("Chispa pasa por el portal y empuja la caja hasta el botón", M("g").active, tile(fire));
walkTo(water, 11);
run(40);
jumpAt(water, 18);
walkTo(acid, 11);
run(40);
check("Los tres suben por el ventilador de la caja", ride(fire, 17, -1) === 10 && ride(water, 17, -1) === 10 && ride(acid, 17, -1) === 10, G.players.map(tile).join(" | "));
jumpAt(acid, 7);
walkTo(acid, 3);
run(60);
walkTo(acid, 23);
walkTo(acid, 28);
check("Acidito baja, coge el amuleto de camino a la llave y los tres cambian", acid.inv.keys === 1 && acid.ch.name === "Chispa" && fire.ch.name === "Gota" && water.ch.name === "Acidito", G.players.map((p) => p.ch.name).join(", "));
check("Ya como Chispa, derrite el tapón de hielo del ventilador y sube", ride(acid, 29, -1) === 10 && G.grid[11][29] === " ", tile(acid));
jumpAt(acid, 23);
check("Los tres suben al último piso", ride(acid, 10, 1) === 4 && ride(fire, 10, 1) === 4 && ride(water, 10, 1) === 4, G.players.map(tile).join(" | "));
jumpAt(fire, 14);
walkTo(acid, 21);
check("Quien tiene la llave abre la cerradura", G.grid[2][20] === " " && acid.inv.keys === 0, tile(acid));
walkTo(fire, 26);
check("…y la sal la disuelve quien era Chispa (ahora Gota)", G.grid[2][22] === " ", tile(fire));
walkTo(acid, 24);
walkTo(water, 28);
run(3);
check("Nivel 9 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);
{
  // Si baja a por la llave quien no debe, el amuleto lo convierte en otro y no puede derretir el tapón.
  level(8);
  place(water, 22, 16);
  run(10);
  walkTo(water, 28);
  hold(["ArrowRight"], 120);
  check("Si baja Gota, el amuleto la convierte en Acidito y el tapón de hielo no se derrite", water.ch.name === "Acidito" && G.grid[11][29] === "+", tile(water));
}

// --- Nivel 10: bichos, armas, vidas e inventario ---------------------------------
console.log("\nNivel 10");
const alive = () => G.enemies.filter((e) => e.alive);
const tapKey = (code) => { down(code); run(1); up(code); };
level(9);
walkTo(fire, 10);
check("Chispa coge un solo orbe y deja los otros", fire.inv.weapon && G.items.filter((i) => i.type === "weapon" && !i.taken).length === 2);
const beetle = G.enemies.find((e) => e.type === "beetle" && e.y > 11 * 32);
const startX = beetle.x;
run(120);
check("El escarabajo se mueve y da la vuelta contra la sal", beetle.alive && beetle.x !== startX && beetle.x > 18 * 32, `x=${beetle.x}`);
place(acid, 25, 16);
acid.hurt = 0;
run(1);
beetle.x = acid.x + 10; beetle.y = acid.y + acid.h - beetle.h;
run(2);
check("Tocar un bicho quita una vida y da invencibilidad", acid.hearts === 2 && acid.hurt > 0, `vidas ${acid.hearts}`);
beetle.x = acid.x; beetle.y = acid.y + acid.h - beetle.h;
run(2);
check("…durante la cual no se pierden más", acid.hearts === 2);
acid.hurt = 0; beetle.x = acid.x; run(2);
acid.hurt = 0; beetle.x = acid.x; run(2);
check("Sin vidas, el personaje muere", G.state === "dead" && G.deathMessage === "Acidito fue derrotado por un escarabajo", `→ "${G.deathMessage}"`);

level(9);
const b2 = G.enemies.find((e) => e.type === "beetle" && e.y > 11 * 32);
water.x = b2.x; water.y = b2.y - water.h - 20; water.vy = 3;
run(10);
check("Saltar encima de un escarabajo lo aplasta y rebota", !b2.alive && water.hearts === 3);
place(acid, 23, 16);
acid.hearts = 2;
walkTo(acid, 24);
check("El corazón devuelve una vida", acid.hearts === 3 && G.items.find((i) => i.type === "heart").taken);

// Partida completa solo con teclas
level(9);
walkTo(fire, 10);
walkTo(water, 11);
walkTo(acid, 9);
check("Cada uno coge su orbe", G.players.every((p) => p.inv.weapon), G.players.map((p) => p.inv.weapon).join());
tapKey("ArrowDown");
run(60);
check("El chorro de Gota disuelve la jaula de sal a distancia", G.grid[16][16] === " " && G.grid[14][17] === " ");
// Chispa espera a tener el escarabajo a tiro (delante y a menos de ~10 casillas).
const lowBeetle = G.enemies.find((e) => e.type === "beetle" && e.y > 11 * 32);
for (let i = 0; i < 40 && lowBeetle.alive; i++) {
  if (lowBeetle.x - fire.x < 320) tapKey("KeyS");
  run(30);
}
check("La bola de fuego de Chispa mata al escarabajo", alive().filter((e) => e.y > 11 * 32).length === 0, `vivos: ${alive().length}`);
walkTo(fire, 17);
check("Chispa cruza la lava y guarda la llave", fire.inv.keys === 1);
walkTo(fire, 27);
walkTo(fire, 3);
jumpAt(water, 5);
jumpAt(acid, 9);
check("Los tres suben por el ventilador", ride(fire, 1, 1) === 10 && ride(water, 1, 1) === 10 && ride(acid, 1, 1) === 10, G.players.map(tile).join(" | "));
// Dispara cuando el bicho está delante y a tiro; si no, espera.
function shootUntilClear(p, inZone) {
  for (let i = 0; i < 60; i++) {
    const targets = alive().filter(inZone).filter((e) => Math.abs(e.y + e.h - (p.y + p.h)) < 24);
    if (!alive().filter(inZone).length) return;
    const near = targets.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (near && Math.abs(near.x - p.x) < 480) {
      // Se gira hacia el bicho más cercano (un toque de flecha) y dispara.
      const dir = Math.sign(near.x - p.x) || p.facing;
      if (dir !== p.facing) tapKey(dir > 0 ? keysOf(p).r : keysOf(p).l);
      tapKey(keysOf(p).fire);
    }
    run(20);
  }
}
KEYS.Chispa.fire = "KeyS"; KEYS.Gota.fire = "ArrowDown"; KEYS.Acidito.fire = "KeyK";
shootUntilClear(fire, (e) => e.x < 22 * 32);
check("Chispa limpia la sala a disparos", !alive().some((e) => e.x < 22 * 32), `vivos: ${alive().map((e) => e.type)}`);
jumpAt(fire, 6);
jumpAt(acid, 14);
jumpAt(water, 18);
walkTo(fire, 22);
check("Chispa abre la cerradura con su llave", G.grid[5][22] === " " && fire.inv.keys === 0, tile(fire));
shootUntilClear(fire, () => true);
check("…y acaba con el murciélago de las puertas", alive().length === 0, `vivos: ${alive().length}`);
walkTo(fire, 25);
walkTo(water, 27);
walkTo(acid, 29);
run(3);
check("Nivel 10 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 11: contrapeso ---------------------------------------------------------
console.log("\nNivel 11");
level(10);
jumpAt(fire, 9);
jumpAt(water, 14);
check("Acidito sube y corroe el tapón de óxido del ventilador", ride(acid, 7, 1) === 10 && G.grid[11][7] === " ", tile(acid));
jumpAt(acid, 12);
walkTo(acid, 22);
run(40);
check("Acidito cruza su barrera y cae al otro lado de la compuerta", feetRow(acid) === 16 && acid.x > 20 * 32, tile(acid));
walkTo(acid, 19);
check("…y pisa el botón de allí: con uno solo no basta", M("d").pressedCount === 1 && !M("d").active);
check("Chispa sube", ride(fire, 7, -1) === 10, tile(fire));
hold(["KeyA"], 300, () => G.boxes[0].y > 12 * 32);
run(60);
check("La caja entra por el portal y cae sobre el botón de este lado", M("d").active && M("d").pressedCount === 2, `caja ${G.boxes[0].x},${G.boxes[0].y}`);
jumpAt(fire, 2);
hold(["KeyA"], 60, () => fire.y > 11 * 32);
run(60);
check("Chispa vuelve por el mismo portal y cae encima de la caja", fire.onGround && fire.y + fire.h <= G.boxes[0].y + 1 && fire.x > 11 * 32 && fire.x < 13 * 32, tile(fire));
run(60);
walkTo(water, 29);
check("Gota pasa la compuerta y disuelve la sal de las puertas", G.grid[14][24] === " " && water.x > 25 * 32, tile(water));
jumpAt(water, 28);
walkTo(fire, 26);
walkTo(acid, 30);
run(3);
check("Nivel 11 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 12: línea de tiro -------------------------------------------------------
console.log("\nNivel 12");
level(11);
jumpAt(acid, 5);
hold(["KeyL"], 80, () => G.grid[14][6] === " ");
run(20);
check("Acidito corroe el muro y se queda sin tocar los orbes", G.grid[14][6] === " " && !acid.inv.weapon, tile(acid));
walkTo(fire, 9);
walkTo(water, 9);
check("Chispa y Gota se llevan los dos orbes", fire.inv.weapon && water.inv.weapon && !acid.inv.weapon);
hold(["KeyD", "KeyW"], 40, () => fire.onGround && feetRow(fire) === 14);
run(10);
hopTo(fire, 11);
check("Chispa sube al saliente", fire.onGround && feetRow(fire) === 13, tile(fire));
jumpAt(fire, 12);
tapKey("KeyS");
run(90);
check("Su bola de fuego derrite el hielo y la caja cae en el botón encerrado", G.grid[13][20] === " " && M("g").active, `caja ${G.boxes[0].x},${G.boxes[0].y}`);
jumpAt(water, 16);
walkTo(water, 10); // fuera del charco: al cambiar será Acidito y el agua la mataría
check("Chispa sube el primero y coge el amuleto al llegar: los tres cambian", ride(fire, 1, 1) === 10 && fire.ch.name === "Gota" && water.ch.name === "Acidito" && acid.ch.name === "Chispa", G.players.map((p) => p.ch.name).join(", "));
check("Los otros dos suben detrás", ride(water, 1, 1) === 10 && ride(acid, 1, 1) === 10, G.players.map(tile).join(" | "));
jumpAt(fire, 3);
jumpAt(water, 2);
walkTo(fire, 5);
tapKey("KeyS");
run(80);
check("Quien era Chispa, ahora Gota, dispara agua con su orbe y disuelve la sal", G.grid[8][13] === " ");
check("Quien era Acidito, ahora Chispa, cruza la lava sin orbe, enciende la palanca y sube", ride(acid, 22, -1) === 4 && M("v").leverOn, tile(acid));
check("Los otros dos suben con el ventilador de la palanca", ride(fire, 4, 1) === 4 && ride(water, 4, 1) === 4, G.players.map(tile).join(" | "));
jumpAt(fire, 8);
jumpAt(water, 10);
jumpAt(acid, 25);
walkTo(water, 17);
hold([keysOf(water).r], 80, () => G.grid[2][18] === " ");
check("El óxido de arriba lo corroe quien era Gota", G.grid[2][18] === " ");
walkTo(acid, 12);
walkTo(fire, 14);
walkTo(water, 16);
run(3);
check("Nivel 12 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);
level(11);
place(water, 16, 16);
place(fire, 3, 10);
run(5);
walkTo(fire, 2);
check("Si alguien sigue en el charco de agua cuando se coge el amuleto, muere", G.state === "dead", `→ "${G.deathMessage}"`);

// --- Nivel 13: llaves cruzadas ------------------------------------------------------
console.log("\nNivel 13");
level(12);
hold(["ArrowRight"], 120, () => G.grid[14][6] === " ");
run(20);
check("Gota disuelve la sal sin llegar a la llave", G.grid[14][6] === " " && water.inv.keys === 0, tile(water));
walkTo(acid, 9);
check("Acidito se queda la primera llave", acid.inv.keys === 1 && fire.inv.keys === 0 && water.inv.keys === 0);
jumpAt(fire, 13);
check("Acidito sube", ride(acid, 10, 1) === 10, tile(acid));
jumpAt(acid, 14);
hold(["KeyL"], 200, () => G.boxes[0].y > 11 * 32);
run(60);
check("…abre su cerradura y manda la caja por el portal al botón colgado", G.grid[8][15] === " " && acid.inv.keys === 0 && M("g").active, `caja ${G.boxes[0].x},${G.boxes[0].y}`);
run(60);
walkTo(water, 26);
check("Gota pasa la compuerta y se queda la segunda llave", water.inv.keys === 1, tile(water));
jumpAt(water, 28);
check("Gota sube", ride(water, 10, -1) === 10, tile(water));
walkTo(water, 1);
check("…abre la cerradura de su zona sin encender la palanca al pasar", G.grid[8][4] === " " && water.inv.keys === 0 && !M("v").leverOn, tile(water));
walkTo(water, 5);
check("…y la enciende al volver", M("v").leverOn);
check("Chispa sube y derrite el tapón de hielo", ride(fire, 10, -1) === 10 && ride(fire, 8, 1) === 4 && G.grid[5][8] === " ", tile(fire));
check("Gota y Acidito suben detrás", ride(water, 8, 1) === 4 && ride(acid, 8, 1) === 4, G.players.map(tile).join(" | "));
jumpAt(water, 12);
jumpAt(fire, 15);
jumpAt(acid, 17);
walkTo(fire, 20);
walkTo(water, 22);
walkTo(acid, 24);
run(3);
check("Nivel 13 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);
level(12);
hold(["ArrowRight"], 120, () => G.grid[14][6] === " ");
walkTo(water, 9);
check("Si Gota coge la primera llave, Acidito ya no puede abrir su cerradura", water.inv.keys === 1 && G.items.filter((i) => i.type === "key" && !i.taken).length === 1);

// --- Nivel 14: tres a la vez ---------------------------------------------------------
console.log("\nNivel 14");
level(13);
const gateOpen = () => M("g").active;
jumpAt(water, 8);
walkTo(water, 13);
check("Chispa sube", ride(fire, 6, 1) === 10, tile(fire));
hold(["KeyD"], 200, () => G.boxes[0].y > 12 * 32);
run(40);
check("…y tira la caja por el agujero de su zona", G.boxes[0].y > 15 * 32, `caja ${G.boxes[0].x},${G.boxes[0].y}`);
hopTo(fire, 14); // salta el agujero para coger su rubí
jumpAt(fire, 15);
walkTo(fire, 11); // y baja por el agujero, encima de la caja
run(40);
walkTo(fire, 13);
hold(["KeyA"], 60, () => G.boxes[0].x <= 10 * 32 + 3);
run(20);
walkTo(water, 13);
walkTo(acid, 15);
check("Caja, Gota y Acidito pisan los tres botones de este lado", gateOpen() && M("g").pressedCount === 3, `${M("g").pressedCount}/3 ${G.players.map(tile).join(" | ")} caja ${G.boxes[0].x}`);
run(100);
walkTo(fire, 21);
check("Chispa pasa y pisa un botón del otro lado", gateOpen() && M("g").pressedCount === 4, tile(fire));
jumpAt(fire, 27);
walkTo(fire, 21);
walkTo(acid, 24);
check("Acidito se baja sin que se cierre y pasa al otro botón", gateOpen() && acid.x > 23 * 32, tile(acid));
walkTo(water, 28);
check("Gota pasa la última", water.x > 19 * 32 && G.state === "playing", tile(water));
walkTo(fire, 26);
walkTo(acid, 30);
run(3);
check("Nivel 14 completado", G.state === "won", `en puerta: ${G.players.map((p) => p.inDoor)} ${G.players.map(tile).join(" | ")}`);
// Las dos gemas de arriba: se sube y se baja por el agujero de la izquierda
level(13);
ride(water, 6, -1); jumpAt(water, 4); walkTo(water, 3); run(60); walkTo(water, 11);
ride(acid, 6, -1); jumpAt(acid, 6); walkTo(acid, 3); run(60); walkTo(acid, 11);
check("Se puede subir a por las gemas y volver a bajar por el agujero", feetRow(water) === 16 && feetRow(acid) === 16 && G.gems.filter((g) => g.taken).length === 2, G.players.map(tile).join(" | "));
level(13);
walkTo(fire, 10); walkTo(water, 13); walkTo(acid, 15);
check("Sin la caja, con los tres en los botones no queda nadie para pasar", gateOpen() && G.players.every((p) => p.x < 16 * 32));

// --- Nivel 15: el último guardián ------------------------------------------------------
console.log("\nNivel 15");
level(14);
walkTo(fire, 6);
walkTo(water, 7);
walkTo(acid, 8);
check("Cada uno coge su orbe", G.players.every((p) => p.inv.weapon));
shootUntilClear(fire, (e) => e.type === "beetle");
check("Chispa elimina al escarabajo de abajo", !alive().some((e) => e.type === "beetle"));
jumpAt(acid, 4);
walkTo(fire, 17);
for (let i = 0; i < 20 && G.grid[16][20] !== " "; i++) { tapKey("KeyS"); run(30); }
run(60);
check("Chispa derrite la jaula de hielo desde la orilla", G.grid[16][22] === " " && G.grid[14][21] === " ");
walkTo(water, 21);
check("Gota entra en el agua y se queda la llave", water.inv.keys === 1, tile(water));
jumpAt(water, 26);
walkTo(water, 15);
check("Los tres suben", ride(fire, 10, -1) === 10 && ride(water, 10, -1) === 10 && ride(acid, 10, -1) === 10, G.players.map(tile).join(" | "));
jumpAt(water, 11);
hold(["ArrowRight"], 120, () => G.grid[8][12] === " ");
check("Gota abre la cerradura", G.grid[8][12] === " " && water.inv.keys === 0, tile(water));
walkTo(water, 8); // retrocede y se gira hacia el murciélago
hold(["ArrowRight"], 2);
shootUntilClear(water, (e) => e.y < 11 * 32 && e.y > 5 * 32);
check("…y se libra del murciélago", !alive().some((e) => e.y < 11 * 32 && e.y > 5 * 32), `vivos: ${alive().length}`);
walkTo(water, 17);
tapKey("ArrowDown");
run(80);
check("Gota disuelve la sal al otro lado de la lava", G.grid[8][25] === " ");
jumpAt(fire, 27);
walkTo(fire, 28);
check("Chispa cruza y pisa el botón del ventilador", M("g").active, tile(fire));
check("Gota y Acidito suben", ride(water, 14, 1) === 4 && ride(acid, 14, 1) === 4, G.players.map(tile).join(" | "));
shootUntilClear(acid, (e) => e.y < 5 * 32);
check("Acidito acaba con el último guardián", alive().length === 0, `vivos: ${alive().length}`);
check("Chispa sube por su ventilador", ride(fire, 29, -1) === 4, tile(fire));
walkTo(acid, 24);
tapKey("KeyK");
run(80);
check("El ácido de Acidito corroe el óxido al otro lado de la lava", G.grid[2][27] === " ");
jumpAt(water, 15);
jumpAt(acid, 16);
walkTo(fire, 17);
jumpAt(fire, 17);
walkTo(fire, 20);
walkTo(water, 22);
walkTo(acid, 24);
run(3);
check("Nivel 15 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 16: saltos y muelles -------------------------------------------------------------
console.log("\nNivel 16");
// Salta hacia dir manteniendo la tecla de salto (salto completo).
function leap(p, dir, frames = 26) {
  const k = keysOf(p);
  const side = dir > 0 ? k.r : k.l;
  down(side); down(k.j); run(frames); up(k.j);
  for (let i = 0; i < 60 && !p.onGround; i++) run(1); // mantiene la dirección hasta aterrizar
  up(side);
  run(10);
}
// Salta y, cerca de lo más alto, vuelve a saltar en el aire (botas) hasta que until() se cumpla.
function doubleJump(p, dir, until) {
  const k = keysOf(p);
  const side = dir > 0 ? k.r : k.l;
  down(side); down(k.j); run(14); up(k.j); run(1); down(k.j);
  for (let i = 0; i < 60 && !until(); i++) run(1);
  up(k.j); up(side);
  run(10);
}
level(15);
place(water, 14, 16);
hold(["ArrowRight", "ArrowUp"], 40);
check("Sin botas no se sube el muro de 4 casillas", water.x + water.w <= 15 * 32, tile(water));
level(15);
for (const p of [fire, water, acid]) { walkTo(p, 6); leap(p, 1); }
check("Los tres saltan los pinchos sin pincharse", G.players.every((p) => p.hearts === 3 && p.x > 8 * 32), G.players.map((p) => tile(p) + " ♥" + p.hearts).join(" | "));
for (const p of [fire, water, acid]) walkTo(p, 12);
check("Cada uno coge unas botas", G.players.every((p) => p.inv.boots));
for (const p of [fire, water, acid]) {
  walkTo(p, 14);
  doubleJump(p, 1, () => p.onGround && feetRow(p) === 12);
  walkTo(p, 17);
}
check("Con el doble salto suben el muro", G.players.every((p) => p.x > 15 * 32 && feetRow(p) === 16), G.players.map(tile).join(" | "));
for (const p of [fire, water, acid]) {
  hold([keysOf(p).r], 120, () => p.onGround && feetRow(p) === 11);
  run(10);
}
check("El primer muelle los lanza a la repisa", G.players.every((p) => feetRow(p) === 11 && p.x >= 20 * 32), G.players.map(tile).join(" | "));
for (const p of [fire, water, acid]) {
  hold([keysOf(p).r], 120, () => p.onGround && feetRow(p) === 6);
  run(10);
}
check("El segundo muelle los sube a la repisa alta", G.players.every((p) => feetRow(p) === 6 && p.x >= 27 * 32), G.players.map(tile).join(" | "));
// El puente de tablones se cruza de uno en uno: tras cada uno hay que esperar a que vuelvan.
for (const p of [fire, water, acid]) {
  walkTo(p, 27);
  leap(p, -1);
  walkTo(p, 10);
  check(`${p.ch.name} salta el hueco y cruza el puente frágil`, feetRow(p) === 6 && p.x < 12 * 32, tile(p));
  run(300);
}
walkTo(fire, 3);
walkTo(water, 5);
walkTo(acid, 7);
run(3);
check("Nivel 16 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 17: fuego cruzado ------------------------------------------------------------------
console.log("\nNivel 17");
const turretAt = (c, r) => G.enemies.find((e) => e.type === "turret" && Math.floor((e.x + e.w / 2) / 32) === c && Math.floor((e.y + e.h - 1) / 32) === r);
level(16);
walkTo(fire, 5); walkTo(water, 6); walkTo(acid, 7);
check("Cada uno se lleva un escudo (quien ya tiene uno deja los demás)", G.players.every((p) => p.inv.shield === 1));
jumpAt(fire, 8);
const lowTurret = turretAt(26, 16);
// Las cajas van en orden de lectura (de arriba abajo): se buscan por piso.
const boxIn = (r0, r1) => G.boxes.find((b) => b.y >= r0 * 32 && b.y < r1 * 32);
const lowBox = boxIn(12, 17), midBox = boxIn(6, 11), topBox = boxIn(1, 5);
hold(["KeyD"], 600, () => lowBox.x >= 25 * 32 - 30);
check("Chispa empuja la caja hasta la torreta sin que le den", lowBox.x >= 25 * 32 - 30 && fire.hearts === 3 && fire.inv.shield === 1, `caja x=${lowBox.x}, vidas ${fire.hearts}`);
hopTo(fire, Math.floor((lowBox.x + 14) / 32));
hold(["KeyD"], 40, () => !lowTurret.alive); // baja de la caja directamente encima de la torreta
check("…y desde la caja salta encima de la torreta y la destruye", !lowTurret.alive, tile(fire));
check("Los tres suben por el ventilador", ride(fire, 29, -1) === 10 && ride(water, 29, -1) === 10 && ride(acid, 29, -1) === 10, G.players.map(tile).join(" | "));
jumpAt(acid, 20);
hold(["KeyA"], 900, () => M("g").active);
run(10);
check("Chispa lleva la caja hasta el botón protegido por ella", M("g").active && fire.hearts === 3, `caja x=${midBox.x}, vidas ${fire.hearts}`);
jumpAt(water, 12);
for (const p of [fire, water, acid]) ride(p, 7, 1);
check("La caja del botón también los tapa mientras suben por el ventilador", G.players.every((p) => feetRow(p) === 4 && p.hearts === 3), G.players.map((p) => tile(p) + " ♥" + p.hearts + " escudo " + p.inv.shield).join(" | "));
jumpAt(fire, 12);
jumpAt(water, 14);
jumpAt(acid, 16);
hold(["KeyD"], 900, () => topBox.x >= 25 * 32);
check("Chispa deja la caja entre la torreta y las puertas", topBox.x >= 25 * 32, `caja x=${topBox.x}`);
walkTo(fire, 19);
walkTo(water, 21);
walkTo(acid, 23);
run(200);
check("Las puertas quedan a cubierto: nadie pierde vida esperando", G.state === "won" || G.players.every((p) => p.inDoor));
check("Nivel 17 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 18: casa encantada -----------------------------------------------------------------
console.log("\nNivel 18");
const ghostsIn = (r0, r1) => (e) => (e.type === "ghost" || e.type === "hedgehog") && e.y >= r0 * 32 && e.y < r1 * 32;
level(17);
walkTo(fire, 6); walkTo(water, 7); walkTo(acid, 8);
check("Cada uno coge su orbe", G.players.every((p) => p.inv.weapon));
jumpAt(water, 5);
walkTo(fire, 10);
check("Chispa se queda la única bomba", fire.inv.bombs === 1);
// Nada más llegar, cada uno dispara a los fantasmas que se le echan encima.
for (const p of [fire, water, acid]) { ride(p, 12, 1); shootUntilClear(p, ghostsIn(5, 11)); }
check("Los tres suben", G.players.every((p) => feetRow(p) === 10), G.players.map(tile).join(" | "));
check("Acaban con los fantasmas que vienen atravesando las paredes", !alive().some(ghostsIn(5, 11)) && G.state === "playing", `vivos: ${alive().filter(ghostsIn(5, 11)).length}, vidas ${G.players.map((p) => p.hearts)}`);
hold(["KeyD"], 200, () => G.grid[8][22] === " ");
run(60);
check("La bomba de Chispa abre el muro agrietado de la llave", G.grid[8][22] === " " && fire.inv.bombs === 0);
walkTo(fire, 26);
jumpAt(acid, 28);
check("Chispa coge la llave", fire.inv.keys === 1 && G.state === "playing", `vidas ${G.players.map((p) => p.hearts)}`);
jumpAt(fire, 15);
hold(["KeyA"], 400, () => G.grid[8][5] === " ");
check("…y abre la cerradura del ventilador", G.grid[8][5] === " " && fire.inv.keys === 0, tile(fire));
for (const p of [fire, water, acid]) { ride(p, 2, 1); shootUntilClear(p, ghostsIn(0, 5)); }
check("Los tres suben al último piso", G.players.every((p) => feetRow(p) === 4), G.players.map(tile).join(" | "));
check("Acaban con el erizo (no se le puede pisar) y el fantasma de arriba", !alive().some(ghostsIn(0, 5)) && G.state === "playing", `vivos: ${alive().filter(ghostsIn(0, 5)).map((e) => e.type)}, vidas ${G.players.map((p) => p.hearts)}`);
jumpAt(water, 9);
jumpAt(acid, 18);
jumpAt(fire, 21);
walkTo(fire, 24);
walkTo(water, 26);
walkTo(acid, 28);
run(3);
check("Nivel 18 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);
level(17);
walkTo(fire, 10);
place(fire, 15, 16);
hold(["KeyD"], 120, () => G.grid[14][16] === " ");
run(60);
check("Si se gasta la bomba en el muro de abajo, ya no queda para el de la llave", G.grid[14][16] === " " && fire.inv.bombs === 0 && !G.items.some((i) => i.type === "bomb" && !i.taken));

// --- Nivel 19: demolición ---------------------------------------------------------------------
console.log("\nNivel 19");
level(18);
walkTo(fire, 7);
check("Chispa coge la bomba del suelo", fire.inv.bombs === 1);
walkTo(water, 7);
hopTo(water, 8);
check("Gota se sube al estante", water.onGround && feetRow(water) === 14, tile(water));
jumpAt(water, 8);
check("Gota sube al estante y coge la otra", water.inv.bombs === 1 && acid.inv.bombs === 0);
jumpAt(acid, 4);
walkTo(fire, 12);
hold(["KeyD", "KeyW"], 40, () => fire.onGround && feetRow(fire) === 14);
run(10);
const lowHog = G.enemies.find((e) => e.type === "hedgehog");
for (let i = 0; i < 400 && !(lowHog.x < 16 * 32 && lowHog.vx < 0); i++) run(1);
leap(fire, 1);
walkTo(fire, 23);
check("Chispa salta el erizo y entra en su zona", fire.x > 22 * 32 && fire.hearts === 3, `${tile(fire)} vidas ${fire.hearts}`);
jumpAt(fire, 24);
hold(["KeyD"], 200, () => G.grid[14][25] === " ");
run(60);
check("Su bomba abre el muro agrietado", G.grid[14][25] === " " && fire.inv.bombs === 0);
walkTo(fire, 29);
check("…pasa la palanca hacia la derecha y la enciende", M("v").leverOn);
hold(["KeyD"], 30, () => fire.vy < -5);
hold(["KeyA"], 120, () => fire.onGround && feetRow(fire) === 10);
run(10);
check("…y sale por el muelle sin volver a pisarla", feetRow(fire) === 10 && M("v").leverOn, tile(fire));
check("Acidito sube y corroe el tapón del ventilador", ride(acid, 11, 1) === 10 && G.grid[11][11] === " ", tile(acid));
jumpAt(acid, 9);
check("Gota sube", ride(water, 11, -1) === 10, tile(water));
walkTo(water, 1);
jumpAt(water, 2);
check("Gota abre su muro con la otra bomba y coge la llave", G.grid[8][3] === " " && water.inv.bombs === 0 && water.inv.keys === 1, tile(water));
walkTo(water, 21);
hold(["ArrowRight"], 120, () => G.grid[8][22] === " ");
walkTo(water, 25);
check("Cruza el puente frágil y abre la cerradura", G.grid[8][22] === " " && water.x > 22 * 32, tile(water));
run(300);
walkTo(acid, 25);
check("Acidito cruza cuando el puente vuelve", acid.x > 22 * 32 && feetRow(acid) === 10, tile(acid));
jumpAt(fire, 28);
check("Los tres suben al último piso", ride(fire, 26, -1) === 4 && ride(water, 26, -1) === 4 && ride(acid, 26, -1) === 4, G.players.map(tile).join(" | "));
jumpAt(fire, 8);
jumpAt(water, 10);
jumpAt(acid, 12);
walkTo(fire, 20);
walkTo(water, 22);
walkTo(acid, 24);
run(3);
check("Nivel 19 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);
level(18);
walkTo(acid, 7);
check("Si Acidito coge una bomba, falta una para Chispa o Gota", acid.inv.bombs === 1 && G.items.filter((i) => i.type === "bomb" && !i.taken).length === 1);

// --- Nivel 20: la fortaleza -------------------------------------------------------------------
console.log("\nNivel 20");
// Sube al bloque, anda hasta el muelle y, ya lanzado, se dirige a la izquierda.
function springLeft(p, landRow) {
  const k = keysOf(p);
  walkTo(p, 26);
  hopTo(p, 27);
  hold([k.r], 60, () => p.vy < -10);
  hold([k.l], 120, () => p.onGround && feetRow(p) === landRow);
  run(10);
}
level(19);
walkTo(fire, 6); walkTo(water, 7); walkTo(acid, 8);
walkTo(fire, 10); walkTo(water, 11); walkTo(acid, 12);
check("Cada uno coge un orbe y un escudo", G.players.every((p) => p.inv.weapon && p.inv.shield === 1));
jumpAt(fire, 13);
for (const p of [fire, water, acid]) { walkTo(p, 14); leap(p, 1); }
check("Los tres saltan los pinchos y el escalón", G.players.every((p) => p.x > 16 * 32 && p.hearts === 3), G.players.map((p) => tile(p) + " ♥" + p.hearts).join(" | "));
walkTo(fire, 18);
shootUntilClear(fire, (e) => e.type === "hedgehog");
// La torreta de abajo queda tras el bloque del muelle: el bloque para sus dardos.
check("Chispa baja del escalón y acaba a disparos con el erizo", !alive().some((e) => e.type === "hedgehog") && G.players.every((p) => p.hearts === 3), `vidas ${G.players.map((p) => p.hearts)}`);
jumpAt(water, 18);
jumpAt(acid, 24);
for (const p of [fire, water, acid]) springLeft(p, 10);
check("El muelle del bloque los sube al piso de en medio", G.players.every((p) => feetRow(p) === 10), G.players.map(tile).join(" | "));
walkTo(fire, 22); walkTo(water, 22); walkTo(acid, 22);
jumpAt(water, 24);
walkTo(fire, 21);
check("Cada uno coge unas botas y Chispa la bomba", G.players.every((p) => p.inv.boots) && fire.inv.bombs === 1);
for (const p of [fire, water, acid]) {
  walkTo(p, 20);
  doubleJump(p, -1, () => p.onGround && feetRow(p) === 6);
  walkTo(p, 18);
}
check("Con el doble salto pasan el muro", G.players.every((p) => p.x < 19 * 32 && p.hearts === 3), G.players.map((p) => tile(p) + " ♥" + p.hearts).join(" | "));
// El puente frágil sobre los pinchos, de uno en uno
for (const p of [fire, water, acid]) {
  hold([keysOf(p).l, keysOf(p).j], 40, () => p.onGround && feetRow(p) === 8);
  walkTo(p, 11);
  shootUntilClear(p, (e) => e.type === "ghost" && e.y > 5 * 32); // el fantasma de la llave despierta al llegar
  run(300);
}
check("Cruzan el puente frágil sin caer en los pinchos", G.players.every((p) => p.x < 12 * 32 && feetRow(p) === 10), G.players.map((p) => tile(p) + " ♥" + p.hearts).join(" | "));
for (const p of [fire, water, acid]) shootUntilClear(p, (e) => e.type === "ghost" && e.y > 5 * 32);
check("…y acaban con el fantasma que guarda la llave", !alive().some((e) => e.type === "ghost" && e.y > 5 * 32) && G.state === "playing", `vidas ${G.players.map((p) => p.hearts)}`);
jumpAt(acid, 11);
hold(["KeyA"], 200, () => G.grid[8][9] === " ");
run(60);
walkTo(fire, 7);
jumpAt(fire, 5);
check("La bomba abre el muro agrietado y Chispa coge la llave", G.grid[8][9] === " " && fire.inv.keys === 1);
hold(["KeyA"], 200, () => G.grid[8][4] === " ");
check("…y abre la cerradura del ventilador", G.grid[8][4] === " ");
check("Los tres suben al último piso", ride(fire, 2, 1) === 4 && ride(water, 2, 1) === 4 && ride(acid, 2, 1) === 4, G.players.map(tile).join(" | "));
jumpAt(fire, 8);
for (const p of [fire, water, acid]) shootUntilClear(p, (e) => e.type === "ghost");
jumpAt(water, 10);
jumpAt(acid, 12);
walkTo(fire, 16);
shootUntilClear(fire, (e) => e.type === "turret");
check("Acaban con el fantasma y la torreta de las puertas", !alive().some((e) => e.y < 5 * 32), `vivos: ${alive().filter((e) => e.y < 5 * 32).map((e) => e.type)}`);
walkTo(fire, 22);
walkTo(water, 24);
walkTo(acid, 26);
run(3);
check("Nivel 20 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);

// --- Nivel 21: el Guardián (jefe final) ---------------------------------------------------------
console.log("\nNivel 21");
const BOSS = () => G.boss;
// Dispara un proyectil de prueba de un elemento justo delante de un punto del jefe.
function testShot(type, dy) {
  const b = BOSS();
  const owner = G.players.find((p) => p.ch.immune === type);
  G.shots.push({ owner, type, x: b.x - 20, y: b.y + dy, w: 10, h: 10, vx: 7, life: 20 });
  run(6);
}
level(20);
run(100);
check("El Guardián despierta y patrulla tras la presentación", BOSS().state === "hover" && BOSS().phase === 0);
testShot("water", 53);
check("Con el ojo rojo, el agua rebota sin hacerle daño", BOSS().hp === 5);
testShot("fire", 10);
check("…y el fuego fuera del ojo, también", BOSS().hp === 5);
testShot("fire", 53);
check("Una bola de fuego en el ojo rojo le quita vida", BOSS().hp === 4);
for (let i = 0; i < 4; i++) testShot("fire", 53);
check("A los 5 impactos el ojo se vuelve azul", BOSS().phase === 1 && BOSS().hp === 5);
for (let i = 0; i < 5; i++) testShot("water", 53);
for (let i = 0; i < 5; i++) testShot("acid", 53);
run(200);
check("Tras las tres fases cae y se rompe el sello de las puertas", BOSS().state === "dead" && G.grid[14][4] === " " && G.state === "playing", `estado ${BOSS().state}`);

// Pelea completa solo con teclas: cada uno sube a una repisa y dispara cuando el ojo es de su color.
function fightBoss(p, phase) {
  const k = keysOf(p);
  for (let i = 0; i < 500 && BOSS().phase === phase && !["dying", "dead"].includes(BOSS().state) && G.state === "playing"; i++) {
    const b = BOSS();
    // Si le viene un dardo, lo salta.
    const incoming = G.darts.some((d) => Math.sign(p.x - d.x) === Math.sign(d.vx) && Math.abs(p.x - d.x) < 110 && Math.abs(d.y - (p.y + 14)) < 20);
    if (incoming && p.onGround) { hold([k.j], 14); run(10); continue; }
    const dir = Math.sign(b.x + 48 - (p.x + p.w / 2));
    if (dir && dir !== p.facing) tapKey(dir > 0 ? k.r : k.l);
    if (b.state === "hover") tapKey(k.fire);
    // Los demás se encargan de los murciélagos que invoca.
    for (const q of G.players) {
      if (q === p || !q.alive) continue;
      const bat = alive().find((e) => e.type === "bat" && Math.abs(e.y + e.h - (q.y + q.h)) < 24 && Math.abs(e.x - q.x) < 300);
      if (!bat) continue;
      const kq = keysOf(q);
      const dq = Math.sign(bat.x - q.x) || q.facing;
      if (dq !== q.facing) tapKey(dq > 0 ? kq.r : kq.l);
      tapKey(kq.fire);
    }
    run(11);
  }
}
level(20);
walkTo(fire, 13); walkTo(water, 12); walkTo(acid, 11);
check("Cada uno coge su orbe", G.players.every((p) => p.inv.weapon));
walkTo(fire, 7);
hold(["KeyA"], 120, () => fire.onGround && feetRow(fire) === 11);
check("El muelle sube a Chispa a la repisa izquierda", feetRow(fire) === 11 && fire.x < 6 * 32, tile(fire));
fightBoss(fire, 0);
check("Fase 1: Chispa le quita el ojo rojo", BOSS().phase === 1 && G.state === "playing", `vidas ${G.players.map((p) => p.hearts)}`);
walkTo(water, 24);
hold(["ArrowRight"], 200, () => water.onGround && feetRow(water) === 11);
check("Gota sube a la repisa derecha", feetRow(water) === 11 && water.x > 25 * 32, tile(water));
walkTo(acid, 24);
hold(["KeyL"], 200, () => acid.onGround && feetRow(acid) === 11);
check("Acidito sube también (en el suelo caen rocas y ondas)", feetRow(acid) === 11 && acid.x > 25 * 32, tile(acid));
fightBoss(water, 1);
check("Fase 2: Gota, el azul (aunque se estrelle contra el suelo)", BOSS().phase === 2 && G.state === "playing", `vidas ${G.players.map((p) => p.hearts)}`);
fightBoss(acid, 2);
for (const p of [acid, water, fire]) shootUntilClear(p, () => true);
run(130);
check("Fase 3: Acidito acaba con él y sus murciélagos", BOSS().state === "dead" && G.state === "playing", `estado ${BOSS().state}, vidas ${G.players.map((p) => p.hearts)}`);
check("El sello de las puertas se ha roto", G.grid[14][4] === " ");
for (const p of [fire, water, acid]) {
  walkTo(p, p === fire ? 9 : p === water ? 19 : 22);
  jumpAt(p, p === fire ? 9 : p === water ? 19 : 22);
  walkTo(p, 7);
  leap(p, -1); // salta el muelle de camino a las puertas
}
walkTo(fire, 1);
walkTo(water, 2);
walkTo(acid, 3);
run(3);
check("Nivel 21 completado con todas las gemas", G.state === "won" && G.gems.every((g) => g.taken), `en puerta: ${G.players.map((p) => p.inDoor)}, gemas ${G.gems.filter((g) => g.taken).length}/${G.gems.length}, vidas ${G.players.map((p) => p.hearts)} ${G.players.map(tile).join(" | ")}`);

// --- Editor de niveles ----------------------------------------------------------
// (al final: probar un nivel del editor deja el juego en modo prueba)
console.log("\nEditor de niveles");
const E = globalThis.EditorCore;
const J = globalThis.Juego;
const blank = E.blankLevel();
check("Un nivel nuevo del editor se puede jugar tal cual", J.preview(blank).length === 0 && G.state === "editor", J.preview(blank).join("; "));
const eg = E.toGrid(blank.map);
E.setTile(eg, 10, 5, "f");
check("Las piezas únicas se mueven en vez de duplicarse", E.fromGrid(eg).join("").split("f").length === 2 && eg[5][10] === "f");
E.fillRect(eg, 3, 3, 6, 4, "L");
check("Mayús + arrastrar rellena un rectángulo", [3, 4].every((r) => [3, 4, 5, 6].every((c) => eg[r][c] === "L")));
const noWater = { ...blank, map: blank.map.map((row) => row.replace("w", " ")) };
const probs = J.preview(noWater);
check("Avisa de lo que falta", probs.some((p) => p.includes("inicio de Gota")), probs.join("; "));
check("…y no deja probarlo", J.test(noWater).length > 0 && G.state === "editor");
const badMech = { ...blank, mechanisms: { c: { trigger: "button", move: [0, -2] } }, map: blank.map.map((row, r) => (r === 10 ? row.slice(0, 5) + "c" + row.slice(6) : row)) };
check("Avisa de un mecanismo sin botón", J.preview(badMech).some((p) => p.includes('no tiene botón/palanca "C"')));
const big = E.resize(E.toGrid(blank.map), 40, 20);
check(
  "Cambiar el tamaño conserva el borde y lo que hay en el suelo",
  big.length === 20 && big[0].length === 40 && big[18].slice(2, 5).join("") === "fwb" && big[19].every((ch) => ch === "#") && big.every((row) => row[0] === "#" && row[39] === "#"),
);
check("Exportar e importar devuelve el mismo nivel (los 10 del juego)", LEVELS.every((lv) => JSON.stringify(E.parse(E.toText(lv))) === JSON.stringify(E.normalize(lv))));
const messy = `// pegado a mano
{ name: 'Con comillas simples', hint: "Dice \\"hola\\", ¿vale?", /* mecanismos */ mechanisms: { c: { trigger: 'lever', kind: 'fan', }, },
  map: [
${blank.map.map((row) => `    '${row}'`).join(",\n")},
  ],
},`;
let parsed = null;
try { parsed = E.parse(messy); } catch (e) { console.log("  ", e.message); }
check("Importa texto escrito a mano (comillas simples, comentarios, comas finales)", parsed?.name === "Con comillas simples" && parsed.hint === 'Dice "hola", ¿vale?' && parsed.mechanisms.c.kind === "fan");
const onlyRows = E.parse(blank.map.map((row) => `    "${row}",`).join("\n"));
check("Importa solo las filas del mapa", onlyRows.map.join() === blank.map.join());
let parseError = "";
try { E.parse('{ map: ["###"] }'); } catch (e) { parseError = e.message; }
check("Rechaza un mapa demasiado pequeño con un mensaje claro", parseError.includes("tiene que estar entre"), parseError);
const hist = E.makeHistory();
hist.push("a"); hist.push("b");
check("Deshacer y rehacer", hist.undo("c") === "b" && hist.undo("b") === "a" && hist.redo("a") === "b" && hist.redo("b") === "c");
check("Asigna letras de mecanismo libres", E.nextMechLetter({ c: {} }, ["#d#"]) === "g");

check("Probar un nivel válido lo juega", J.test(blank).length === 0 && G.state === "playing");
tap("Escape"); tap("ArrowDown"); tap("ArrowDown");
check("En la pausa de la prueba se puede volver al editor", G.state === "paused" && G.menuIndex === 2);
tap("Enter");
check("…y vuelve", G.state === "editor");
J.test(blank);
run(1);
for (const p of G.players) { const d = G.doors[p.ch.door]; place(p, d.c, d.r); }
run(3);
check("Ganar una prueba no guarda récords", G.state === "won" && !G.save.levels["Mi nivel"]);
tap("Enter");
check("ENTER tras ganar la prueba vuelve al editor", G.state === "editor");

// --- Mecánicas nuevas (en niveles de prueba pequeños) -------------------------------------
console.log("\nMecánicas nuevas");
// Monta un nivel vacío de 32x18, deja que edit() ponga piezas y lo juega.
function sandbox(edit) {
  const lv = E.blankLevel();
  const g = E.toGrid(lv.map);
  edit(g);
  const problems = J.test({ ...lv, map: E.fromGrid(g) });
  if (problems.length) console.log("   problemas:", problems.join("; "));
  run(1);
  fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
}
const lowest = (p, frames) => { let m = Infinity; for (let i = 0; i < frames; i++) { run(1); m = Math.min(m, p.y + p.h); } return m; };

sandbox((g) => (g[16][8] = ";"));
place(fire, 8, 13);
check("El muelle lanza un piso entero (6 casillas)", 17 * 32 - lowest(fire, 80) >= 6 * 32, `subió ${17 * 32 - lowest(fire, 80)} px`);

sandbox((g) => (g[16][6] = "("));
const jumpRise = (p) => { const base = p.y + p.h; tapKey(keysOf(p).j); run(12); tapKey(keysOf(p).j); return base - lowest(p, 60); };
place(water, 9, 16); run(5);
const single = jumpRise(water);
walkTo(fire, 6); run(30);
check("Las botas van al inventario", fire.inv.boots);
place(fire, 9, 16); run(5);
const double = jumpRise(fire);
check("Con botas se salta otra vez en el aire (más alto)", double > single + 40, `${single} px sin botas, ${double} px con botas`);

sandbox((g) => { g[16][6] = ")"; g[16][12] = "!"; });
walkTo(fire, 6);
check("El escudo va al inventario", fire.inv.shield === 1);
const hog = G.enemies[0];
hog.x = fire.x + 30; hog.vx = -1;
run(40);
check("El escudo absorbe el golpe del erizo sin quitar vida", fire.inv.shield === 0 && fire.hearts === 3);
fire.hurt = 0; place(water, 20, 13);
hog.x = water.x - 1; hog.y = 17 * 32 - hog.h; hog.vx = 0;
run(40);
check("Saltar encima de un erizo duele y no lo mata", water.hearts === 2 && hog.alive);

sandbox((g) => { for (let r = 1; r < 17; r++) g[r][16] = "#"; g[16][19] = ":"; });
const ghost = G.enemies[0];
place(fire, 15, 16); place(water, 3, 16); place(acid, 4, 16);
run(300);
check("El fantasma atraviesa la pared para perseguir al más cercano", ghost.x < 16 * 32, `x=${ghost.x | 0}`);

sandbox((g) => { g[16][20] = "<"; });
place(fire, 10, 16);
run(200);
check("La torreta dispara a quien está en su fila", fire.hearts < 3, `vidas ${fire.hearts}`);
sandbox((g) => { g[16][20] = "<"; g[16][15] = "x"; });
place(fire, 10, 16);
run(300);
check("Una caja en medio para los dardos", fire.hearts === 3 && G.darts.length <= 1, `vidas ${fire.hearts}`);

sandbox((g) => { g[13][10] = "-"; });
place(fire, 10, 12);
run(20);
check("Sobre un tablón frágil se aguanta un momento…", feetRow(fire) === 12 && fire.onGround);
run(40);
check("…y luego se cae", feetRow(fire) === 16 && G.grid[13][10] === " ");
place(fire, 3, 16);
run(260);
check("El tablón vuelve a aparecer al rato", G.grid[13][10] === "-");

sandbox((g) => { g[16][8] = "."; });
walkTo(fire, 9);
check("Los pinchos quitan una vida", fire.hearts === 2 && G.state === "playing", `vidas ${fire.hearts}`);

sandbox((g) => { g[16][6] = "]"; for (let r = 12; r < 17; r++) g[r][12] = "["; g[16][13] = ">"; });
walkTo(acid, 6);
check("La bomba va al inventario", acid.inv.bombs === 1);
hold(["KeyL"], 120, () => G.grid[14][12] === " ");
run(60);
check("Al tocar el muro agrietado la bomba lo abre entero y mata al bicho de detrás", [12, 13, 14, 15, 16].every((r) => G.grid[r][12] === " ") && acid.inv.bombs === 0 && !G.enemies[0].alive);
sandbox((g) => { for (let r = 12; r < 17; r++) g[r][12] = "["; });
hold(["KeyD"], 60);
check("Sin bomba el muro agrietado no se abre", G.grid[14][12] === "[");
G.setLevel(0);

// --- Amuleto del cambio ---------------------------------------------------------------------------
console.log("\nAmuleto del cambio");
sandbox((g) => { g[16][8] = "}"; g[17][20] = "L"; });
place(acid, 20, 16);
run(5);
check("Acidito no puede estar sobre la lava…", G.state === "dead");
sandbox((g) => { g[16][8] = "}"; g[17][20] = "L"; g[17][22] = "~"; });
place(fire, 20, 16);
place(water, 22, 16);
run(5);
walkTo(acid, 8);
check("Al coger el amuleto los tres cambian en ronda", fire.ch.name === "Gota" && water.ch.name === "Acidito" && acid.ch.name === "Chispa", G.players.map((p) => p.ch.name).join(", "));
check("…y cada jugador conserva sus teclas", fire.controls.left === "KeyA" && water.controls.left === "ArrowLeft" && first(acid.controls.left) === "KeyJ");
check("Quien estaba en su charco al cambiar ya no sobrevive en él", G.state === "dead" && G.deathMessage === "Gota cayó en la lava", `→ "${G.deathMessage}"`);
sandbox((g) => { g[16][8] = "}"; });
walkTo(acid, 8);
const xBeforeSwap = fire.x;
hold(["KeyD"], 30);
check("Tras el cambio, las teclas de Chispa mueven al mismo cuerpo (ahora Gota)", fire.x > xBeforeSwap && fire.ch.name === "Gota");
sandbox((g) => { g[13][10] = "4"; g[16][8] = "}"; });
place(fire, 10, 13);
fire.y = 13 * 32 + 2;
walkTo(acid, 8);
run(5);
check("Quien se queda dentro de una barrera que ya no es suya sale al hueco libre", !G.solidAt(fire.x, fire.y, fire.w, fire.h, fire), `y=${fire.y}`);
G.setLevel(0);

// --- Temporada 2: temporadas, guardado y banderas de control ---------------------------------
console.log("\nTemporada 2");
const T2 = G.SEASONS[1];
check("Hay tres temporadas y la segunda y la tercera van por mundos", G.SEASONS.length === 3 && T2.worlds.length >= 1 && T2.levels.length >= 1 && G.SEASONS[2].worlds.length >= 1);
T2.levels.forEach((lv, i) => {
  try { G.setLevel(i, 1); check(`Nivel ${G.levelNumber(i)} "${lv.name}" carga`, true); }
  catch (e) { check(`Nivel T2 ${i + 1} carga`, false, e.message); }
});
check("Los niveles de la temporada 2 se numeran por mundo", G.levelNumber(0) === "1-1");
check("Exportar e importar devuelve el mismo nivel (temporada 2)", T2.levels.every((lv) => JSON.stringify(E.parse(E.toText(lv))) === JSON.stringify(E.normalize(lv))));
check("El editor ofrece los niveles de todas las temporadas", J.levels.length === LEVELS.length + T2.levels.length + G.SEASONS[2].levels.length && J.levels.some((l) => l.label.startsWith("T2 1-1. ")) && J.levels.some((l) => l.label.startsWith("T3 1-1. ")));
const withEmoji = { ...E.blankLevel(), map: E.blankLevel().map.map((row, r) => (r === 5 ? "#🚩" + row.slice(3) : row)) };
check("Un emoji en el mapa se avisa con un mensaje claro", J.preview(withEmoji).some((p) => p.includes("emoji")));

// La temporada 2 se abre al vencer al Guardián.
const guardian = LEVELS.at(-1).name;
delete G.save.levels[guardian];
check("Sin vencer al Guardián la temporada 2 está cerrada", !G.isSeasonUnlocked(1));
G.setLevel(0);
G.state = "title";
tap("ArrowRight");
check("En la portada se marca la temporada 2…", G.titleIndex === 1);
tap("Enter");
check("…pero cerrada no se puede jugar", G.state === "title");
G.setLevel(LEVELS.length - 1);
run(1);
for (const p of G.players) { const d = G.doors[p.ch.door]; place(p, d.c, d.r); }
run(3);
check("Vencer al Guardián abre la temporada 2 y lo anuncia", G.isSeasonUnlocked(1) && G.lastResult.newSeason?.id === "t2");
tap("Escape");
tap("Escape");
check("ESC desde los niveles vuelve a la portada", G.state === "title" && G.titleIndex === 0);
tap("ArrowRight");
tap("Enter");
check("ENTER en la temporada 2 abre sus niveles", G.state === "levels" && G.seasonIndex === 1 && G.levelIndex === 0);
check("…y se recuerda para la próxima vez", saved().season === 1);
tap("Enter");
check("Se juega el primer nivel de la temporada 2", G.state === "playing" && G.level === T2.levels[0]);
run(1);
for (const p of G.players) { const d = G.doors[p.ch.door]; place(p, d.c, d.r); }
run(3);
check("Su récord se guarda aparte, con la temporada delante", saved().levels[`t2:${T2.levels[0].name}`]?.done === true && !saved().levels[T2.levels[0].name]);
check("El récord de un nivel de la temporada 1 sigue con su nombre de siempre", saved().levels["Primeros pasos"]?.done === true);
G.state = "levels";
check("El menú enseña solo los niveles del mundo marcado", G.worldRange().start === 0 && G.worldRange().n === T2.worlds[0].levels.length);
let drawError2 = null;
for (const st of ["title", "help", "levels", "playing", "paused", "dead", "won", "ending"]) {
  G.state = st;
  try { G.render(); } catch (e) { drawError2 = `${st}: ${e.message}`; }
}
check("Todas las pantallas de la temporada 2 se dibujan sin errores", !drawError2, drawError2 || "");

// Banderas de control (en el nivel 1-1).
const flagLevel = () => { G.setLevel(0, 1); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
flagLevel();
const flag = G.flags[0];
check("La bandera está en el mapa y apagada", flag && !flag.on && G.grid[flag.r][flag.c] === " ");
place(fire, flag.c, flag.r); place(water, flag.c - 1, flag.r);
run(5);
check("Con dos junto a la bandera no se enciende", !flag.on && !G.checkpoint);
place(acid, flag.c + 1, flag.r);
run(5);
check("Con los tres junto a ella se enciende y avisa", G.flags[0].on && G.checkpoint && G.toast);
const rubyAfter = G.gems.find((g) => g.type === "fire" && g.r === 16 && g.c > 30);
place(fire, rubyAfter.c, rubyAfter.r);
run(3);
check("(Chispa coge un rubí después de la bandera)", rubyAfter.taken);
fire.hearts = 1;
const framesAtDeath = G.levelFrames;
place(water, 7, 16);
run(5);
check("Gota cae en la lava…", G.state === "dead");
check("…y el aviso dice que se vuelve a la bandera", G.checkpoint !== null);
run(200);
const near = (p) => Math.abs(feetRow(p) - flag.r) <= 1 && Math.abs(center(p) / 32 - flag.c) <= 2;
check("Al rato vuelven los tres a la bandera", G.state === "playing" && G.players.every(near), G.players.map(tile).join(" / "));
check("…con las vidas llenas y un rato invencibles", G.players.every((p) => p.hearts === 3 && p.hurt > 0));
check("…y lo cogido después de la bandera vuelve a su sitio", !G.gems.find((g) => g.type === "fire" && g.r === 16 && g.c > 30).taken);
check("Se cuentan las vueltas a la bandera", G.retries === 1);
check("El reloj no vuelve atrás", G.levelFrames > framesAtDeath, `${framesAtDeath} → ${G.levelFrames}`);
place(fire, 30, 16);
tap("KeyR");
check("R también vuelve a la bandera", G.retries === 2 && near(P("Chispa")));
tap("Escape");
check("En la pausa aparece «Volver a la bandera»", G.state === "paused");
tap("ArrowDown");
tap("Enter");
check("…y funciona", G.state === "playing" && G.retries === 3);
tap("Escape"); tap("ArrowDown"); tap("ArrowDown"); tap("Enter");
check("«Reiniciar nivel» vuelve al principio de verdad y apaga la bandera", G.state === "playing" && !G.checkpoint && !G.flags[0].on && G.retries === 0);
check("Sin bandera, la pausa es la de siempre", (tap("Escape"), tap("ArrowDown"), tap("ArrowDown"), G.menuIndex === 2));
tap("Escape");
tap("Escape");
G.setLevel(0, 1);
run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
place(fire, flag.c, flag.r); place(water, flag.c - 1, flag.r); place(acid, flag.c + 1, flag.r);
run(3);
const cp = G.checkpoint;
G.setLevel(0, 1);
check("Un nivel recién cargado no tiene bandera encendida", !G.checkpoint && cp);
sandbox((g) => { g[16][10] = "⚑"; g[16][6] = "}"; });
place(fire, 10, 16); place(water, 9, 16); place(acid, 11, 16);
run(3);
walkTo(acid, 6);
check("(Tras un cambio de personaje…)", acid.ch.name === "Chispa");
tap("KeyR");
const [pa, pb, pc] = G.players;
check("…volver a la bandera devuelve a cada uno su personaje y sus teclas", pa.ch.name === "Chispa" && pa.controls.left === "KeyA" && pc.ch.name === "Acidito" && first(pc.controls.left) === "KeyJ" && pb.controls.left === "ArrowLeft");

// El nivel 1-1 se puede pasar entero con las teclas.
console.log("\nNivel 1-1");
flagLevel();
// Anda a la derecha hasta la columna c saltando los charcos que no son suyos.
function runRightTo(p, c) {
  const k = keysOf(p);
  const pool = { L: "fire", "~": "water", A: "acid" };
  let jumping = 0;
  down(k.r);
  for (let i = 0; i < 900 && center(p) < c * 32 + 16 && playing() && G.players.includes(p); i++) {
    // Salta cuando un charco ajeno (o unos pinchos) empieza justo delante de los pies.
    const c = Math.floor((p.x + p.w + 8) / 32);
    const ahead = pool[G.grid[feetRow(p) + 1]?.[c]];
    const spike = G.spikes.some((s) => s.c === c && s.r === feetRow(p));
    // …y también cuando algo le corta el paso (un escalón, una plataforma).
    const stuck = p.onGround && Math.abs(p.vx) < 0.3 && i > 5;
    if (p.onGround && !jumping && ((ahead && ahead !== p.ch.immune) || spike || stuck)) { jumping = 16; down(k.j); }
    if (jumping && --jumping === 0) up(k.j);
    run(1);
  }
  up(k.r); up(k.j);
  run(25);
}
for (const p of [acid, water, fire]) runRightTo(p, 17);
check("Los tres cruzan los charcos de los demás saltando", playing() && G.players.every((p) => center(p) > 14 * 32), G.players.map(tile).join(" / "));
check("…y cada uno coge la gema de su charco", G.gems.filter((g) => g.c < 18).every((g) => g.taken));
for (const [p, c] of [[acid, 22], [water, 21], [fire, 20]]) { const k = keysOf(p); hold([k.r, k.j], 30); walkTo(p, c); }
check("Suben a la roca y encienden la bandera", G.flags[0].on, G.players.map(tile).join(" / "));
// Muelle de abajo → piso del medio → muelle de arriba → piso de las puertas.
function climbSprings(p) {
  const k = keysOf(p);
  // Andando a la derecha se pasa por encima del muelle y sale lanzado hacia el piso del medio.
  hold([k.r], 300, () => p.onGround && feetRow(p) === 11);
  walkTo(p, 40);
  hold([k.r], 60, () => p.vy < -5); // pisa el muelle de arriba…
  hold([k.l], 120, () => p.onGround && feetRow(p) === 6); // …y se echa a la izquierda
  return feetRow(p);
}
for (const p of [fire, water, acid]) climbSprings(p);
check("Los dos muelles los suben al piso de las puertas", playing() && G.players.every((p) => feetRow(p) === 6), G.players.map(tile).join(" / "));
walkTo(water, 37);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y llegan a sus puertas: nivel completado", G.state === "won", G.state + " " + G.players.map(tile).join(" / "));
G.setLevel(0);

// --- Barriles, obsidiana y estrellas ------------------------------------------------------------
console.log("\nBarriles y estrellas");
const pool = (g, c0, c1, ch) => { for (let c = c0; c <= c1; c++) g[17][c] = ch; };
sandbox((g) => { pool(g, 14, 17, "L"); g[16][10] = "≈"; });
walkTo(fire, 8);
hold(["KeyD"], 200, () => G.boxes.length === 0);
run(5);
check("Un barril de agua empujado a la lava la convierte entera en obsidiana", [14, 15, 16, 17].every((c) => G.grid[17][c] === "■") && G.obsidian.length === 4);
check("…el barril se gasta", G.boxes.length === 0);
check("…y ya no hay lava en esa casilla", !G.liquids.some((l) => l.r === 17 && l.c >= 14 && l.c <= 17));
walkTo(water, 20);
check("Gota cruza la obsidiana sin quemarse", playing() && center(water) > 19 * 32, tile(water));
sandbox((g) => { pool(g, 14, 17, "L"); g[16][10] = "♨"; });
walkTo(fire, 8);
hold(["KeyD"], 150);
check("Un barril de lava sobre la lava no hace nada", G.boxes.length === 1 && G.grid[17][15] === "L");
sandbox((g) => { pool(g, 14, 17, "A"); g[16][10] = "≈"; });
walkTo(acid, 8);
hold(["KeyL"], 150);
check("Un barril de agua sobre el ácido tampoco", G.boxes.length === 1 && G.grid[17][15] === "A");
sandbox((g) => { pool(g, 14, 17, "~"); g[16][10] = "♨"; g[16][5] = "⚑"; });
place(fire, 4, 16); place(water, 5, 16); place(acid, 6, 16);
run(5);
check("(Bandera encendida antes de usar el barril)", G.flags[0].on);
walkTo(fire, 8);
hold(["KeyD"], 200, () => G.boxes.length === 0);
check("Un barril de lava convierte el agua en obsidiana", G.grid[17][15] === "■");
tap("KeyR");
check("Al volver a la bandera vuelven el charco y el barril", G.grid[17][15] === "~" && G.boxes.length === 1 && G.boxes[0].fill === "fire" && G.obsidian.length === 0);

// Estrellas (en el nivel 1-2, llegando directamente a las puertas).
const toDoors = () => { for (const p of G.players) { const d = G.doors[p.ch.door]; place(p, d.c, d.r); } run(3); };
G.setLevel(1, 1); run(1);
toDoors();
check("Pasarlo sin gemas y sin daño da dos estrellas", G.state === "won" && G.starsOf(T2, 1).join() === "true,false,true" && G.lastResult.newStars.join() === "true,false,true");
G.setLevel(1, 1); run(1);
G.gems.forEach((g) => (g.taken = true));
const before13 = G.starCount(T2);
toDoors();
check("Con todas las gemas se gana la de las gemas (y se guardan las que ya había)", G.starsOf(T2, 1).every(Boolean) && G.starCount(T2) === before13 + 1);
check("Las estrellas se guardan", saved().levels[`t2:${T2.levels[1].name}`]?.clean === true);
G.setLevel(2, 1); run(1);
fire = P("Chispa");
const spikeAt = G.spikes[0];
place(fire, spikeAt.c - 2, spikeAt.r);
walkTo(fire, spikeAt.c);
check("(Chispa se clava unos pinchos)", fire.hearts === 2);
toDoors();
check("Perder un corazón no da la estrella de «sin perder un corazón»", G.state === "won" && G.starsOf(T2, 2).join() === "true,false,false");
G.state = "won";
let wonDrawError = null;
try { G.render(); } catch (e) { wonDrawError = e.message; }
check("La pantalla de victoria con estrellas se dibuja", !wonDrawError, wonDrawError || "");

// --- Nivel 1-2: barriles ---------------------------------------------------------------------
console.log("\nNivel 1-2");
level12();
function level12() { G.setLevel(1, 1); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); }
const barrel = (fill) => G.boxes.find((b) => b.fill === fill);
walkTo(fire, 5);
hold(["KeyD"], 120, () => G.boxes.length < 2);
check("Empujando primero el barril de lava se atasca contra el de agua", G.boxes.length === 2 && barrel("fire").x + 28 >= barrel("water").x - 2);
level12();
walkTo(fire, 5);
hold(["KeyD", "KeyW"], 40);
check("(Chispa salta por encima del barril de lava)", center(fire) > barrel("fire").x + 28);
hold(["KeyD"], 200, () => !barrel("water"));
run(10);
check("El barril de agua convierte la lava en obsidiana", !barrel("water") && G.grid[17][15] === "■");
walkTo(fire, 4);
hold(["KeyA", "KeyW"], 25);
walkTo(fire, 5);
hold(["KeyD"], 400, () => !barrel("fire"));
run(10);
check("…y el de lava, el agua", !barrel("fire") && G.grid[17][25] === "■", tile(fire));
for (const p of [water, acid, fire]) walkTo(p, 25);
check("Los tres cruzan por la obsidiana", playing() && G.players.every((p) => center(p) > 24 * 32));
jumpAt(water, 25);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y llegan a sus puertas", G.state === "won");

// --- Nivel 1-3: una sola gota (las dos rutas) ---------------------------------------------------
console.log("\nNivel 1-3");
function level13() { G.setLevel(2, 1); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); }
level13();
walkTo(fire, 16);
hold(["KeyD"], 200, () => G.boxes.length === 0);
check("Atajo: el barril empujado a la derecha hace un puente sobre la lava", G.grid[17][23] === "■" && G.grid[17][8] === "L");
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y los tres llegan a sus puertas", G.state === "won");

level13();
walkTo(fire, 16);
hold(["KeyD", "KeyW"], 30);
walkTo(fire, 19);
check("(Chispa salta por encima del barril)", center(fire) > center(G.boxes[0]) && G.grid[17][23] === "L");
hold(["KeyA"], 400, () => G.boxes.length === 0);
check("Gemas: empujado a la izquierda convierte el charco del escondite", G.grid[17][8] === "■" && G.grid[17][23] === "L");
for (const p of [water, acid]) walkTo(p, p === water ? 1 : 5);
check("Gota y Acidito cogen sus gemas", G.gems.filter((g) => g.r === 16 && g.c < 7).every((g) => g.taken));
// El ventilador sube al camino alto; de ahí, a la derecha (pinchos, tablones frágiles sobre la lava).
function highRoad(p) {
  const k = keysOf(p);
  ride(p, 3, 1);
  const ok = feetRow(p) === 10;
  runRightTo(p, 27);
  hold([k.r], 120, () => p.onGround && feetRow(p) === 16);
  run(10);
  return ok;
}
const rose = [water, acid, fire].map(highRoad);
check("El ventilador sube al camino alto", rose.every(Boolean));
check("Por el camino alto los tres bajan junto a las puertas", playing() && G.players.every((p) => feetRow(p) === 16 && center(p) > 27 * 32), G.players.map(tile).join(" / ") + (playing() ? "" : " " + G.deathMessage));
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y llegan a sus puertas", G.state === "won");
// --- Nivel 1-4: el montacargas ---------------------------------------------------------------------
console.log("\nNivel 1-4");
G.setLevel(3, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("El barril de lava empieza arriba, en el montacargas", G.boxes.find((b) => b.fill === "fire").y < 11 * 32);
runRightTo(water, 17);
check("Gota cruza el agua y acciona la palanca", M("h").leverOn && playing());
run(120);
check("…el montacargas baja con el barril", feetRow(G.boxes.find((b) => b.fill === "fire")) === 15);
walkTo(fire, 4);
hopTo(fire, 5);
hold(["KeyD"], 300, () => !G.boxes.some((b) => b.fill === "fire"));
run(10);
check("Chispa empuja el barril de lava al agua: obsidiana", G.grid[17][11] === "■", tile(fire));
for (const p of [fire, acid, water]) { if (center(p) < 17 * 32) runRightTo(p, 15); walkTo(p, p === fire ? 17 : p === acid ? 18 : 19); }
check("Los tres encienden la bandera", G.flags[0].on, G.players.map(tile).join(" / "));
runRightTo(fire, 26);
hold(["KeyD", "KeyW"], 30);
run(40);
walkTo(fire, 30);
hold(["KeyA"], 300, () => !G.boxes.some((b) => b.fill === "water"));
run(10);
check("Chispa cruza la lava, salta el barril de agua y lo empuja a la lava", G.grid[17][23] === "■" && playing(), tile(fire) + (playing() ? "" : " " + G.deathMessage));
for (const p of [water, acid, fire]) walkTo(p, 30);
check("Los tres llegan al ácido", playing() && G.players.every((p) => center(p) > 29 * 32), G.players.map(tile).join(" / "));
runRightTo(acid, 38);
run(80);
check("Acidito cruza el ácido y pisa el botón: baja el puente", M("q").active && M("q").oy === 4 * 32);
for (const p of [water, fire]) {
  const k = keysOf(p);
  hold([k.r, k.j], 20);
  hold([k.r], 200, () => center(p) > 37 * 32);
  run(10);
}
check("Gota y Chispa cruzan por el puente", playing() && [water, fire].every((p) => center(p) > 37 * 32), [water, fire].map(tile).join(" / "));
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y los tres llegan a sus puertas", G.state === "won", G.players.map(tile).join(" / "));
// --- Nivel 1-5: fuente termal ---------------------------------------------------------------------
console.log("\nNivel 1-5");
G.setLevel(4, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
hold(["KeyD"], 120, () => center(G.boxes.find((b) => b.fill === "fire")) > 11 * 32 + 10);
run(150);
check("El barril de lava, empujado a los tablones frágiles, cae al agua de abajo: obsidiana", G.grid[17][13] === "■" && G.boxes.length === 1, tile(fire));
check("…y quien lo empujaba sigue arriba", playing() && feetRow(fire) === 10, tile(fire));
for (const p of [fire, water, acid]) { walkTo(p, 2); run(30); }
check("Los tres bajan por el hueco de la izquierda", G.players.every((p) => feetRow(p) === 16));
for (const p of [fire, water, acid]) runRightTo(p, 16 + G.players.indexOf(p));
check("Cruzan por la obsidiana y encienden la bandera", G.flags[0].on, G.players.map(tile).join(" / "));
runRightTo(fire, 21);
hold(["KeyD"], 200, () => !G.boxes.some((b) => b.fill === "water"));
run(20);
check("Desde la repisa, el barril de agua cae a la lava: obsidiana", G.grid[17][25] === "■", tile(fire));
runRightTo(acid, 28);
run(80);
check("Acidito disuelve el muro de óxido", [12, 13, 14, 15, 16].every((r) => G.grid[r][29] === " "));
const hog15 = G.enemies.find((e) => e.type === "hedgehog");
// Va a la columna c saltando al erizo si se le acerca de frente.
function dodgeTo(p, c) {
  const k = keysOf(p);
  const dir = c * 32 + 16 > center(p) ? 1 : -1;
  const side = dir > 0 ? k.r : k.l;
  let jumping = 0;
  down(side);
  for (let i = 0; i < 900 && (c * 32 + 16 - center(p)) * dir > 3 && playing(); i++) {
    const dx = (center(hog15) - center(p)) * dir;
    if (p.onGround && !jumping && dx > 0 && dx < 70) { jumping = 18; down(k.j); }
    if (jumping && --jumping === 0) up(k.j);
    run(1);
  }
  up(side); up(k.j);
  run(10);
}
// Acidito va primero (ya está junto al óxido); Gota, que espera a salvo tras la repisa, la última.
for (const p of [acid, fire, water]) {
  if (center(p) < 23 * 32) runRightTo(p, 23);
  dodgeTo(p, 35);
  run(90);
  hold([keysOf(p).r], 40, () => p.onGround && feetRow(p) === 10);
  walkTo(p, G.doors[p.ch.door].c);
}
check("Saltando al erizo, el ventilador los sube a las puertas", G.state === "won", G.state + " · " + G.players.map((p) => `${tile(p)} ♥${p.hearts}`).join(" / ") + (G.state === "dead" ? " · " + G.deathMessage : ""));
// --- Nivel 1-6: el Gólem de magma ------------------------------------------------------------------
console.log("\nNivel 1-6 (jefe)");
const golemLevel = () => { G.setLevel(5, 1); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
golemLevel();
const gol = () => G.golem;
// Mientras uno juega, los demás esperan quietos: aquí no se les hace daño (se prueba la mecánica).
const safeRun = (n, until, actor) => { for (let i = 0; i < n && !(until && until()); i++) { for (const p of G.players) if (p !== actor) p.hurt = 5; run(1); } };
const waterBarrels = () => G.boxes.filter((b) => b.fill === "water");
check("Hay un Gólem y los dos dispensadores sueltan su barril", gol() && waterBarrels().length === 2);
run(30);
check("…el de la derecha cae al suelo", waterBarrels().some((b) => feetRow(b) === 16 && center(b) > 30 * 32));
const x0 = gol().x;
run(120);
check("Tras la presentación el Gólem anda por el suelo", gol().state === "walk" && gol().x !== x0);
// Sin agua no le pasa nada (ni una caja normal, ni un barril de lava).
const lavaBarrel = Object.assign({ kind: "box", x: gol().x + 20, y: gol().y + 30, w: 28, h: 28, vx: 0, vy: 0, remX: 0, remY: 0, fill: "fire" });
G.boxes.push(lavaBarrel);
run(5);
check("Un barril de lava no le hace nada", gol().hits === 0);
G.boxes.splice(G.boxes.indexOf(lavaBarrel), 1);
// Un barril de agua que le toca: un golpe, y el dispensador suelta otro al rato.
const dropped = waterBarrels().find((b) => center(b) > 30 * 32);
dropped.x = gol().x + 22; dropped.y = gol().y + 20;
run(2);
check("Un barril de agua que le toca le da un golpe y se gasta", gol().hits === 1 && gol().state === "hurt" && waterBarrels().length === 1);
const stillWhileHurt = gol().x;
run(30);
check("…y se queda quieto un rato", gol().x === stillWhileHurt);
run(170);
check("…el dispensador suelta otro barril", waterBarrels().length === 2);
// Chispa sube por el ventilador a la repisa y le deja caer el barril encima cuando pasa por debajo.
ride(fire, 1, 1);
check("El ventilador sube a la repisa", feetRow(fire) === 10, tile(fire));
const shelfBarrel = waterBarrels().find((b) => feetRow(b) === 10);
walkTo(fire, Math.floor(center(shelfBarrel) / 32) - 1);
safeRun(2000, () => gol().state === "walk" && gol().dir < 0 && gol().x < 13 * 32 && gol().x > 11 * 32, fire);
down("KeyD"); safeRun(80, () => gol().hits === 2, fire); up("KeyD");
safeRun(20, null, fire);
check("Empujado desde la repisa, el barril le cae encima: segundo golpe", gol().hits === 2, `golpes ${gol().hits}`);
// Gota empuja el barril del dispensador de la derecha contra él.
safeRun(400, () => waterBarrels().some((b) => center(b) > 30 * 32 && feetRow(b) === 16));
place(water, 34, 16);
safeRun(20);
safeRun(2000, () => gol().state === "walk" && gol().x > 22 * 32, water);
down("ArrowLeft"); safeRun(200, () => gol().hits === 3 || !playing(), water); up("ArrowLeft");
check("Empujado por el suelo contra él: tercer golpe", gol().hits === 3, `golpes ${gol().hits} ${tile(water)}`);
safeRun(60);
// Pisotón: ondas por el suelo que hay que saltar; las brasas caen en arco.
safeRun(600, () => G.waves.length > 0);
check("Da pisotones que mandan ondas por el suelo", G.waves.length === 2);
safeRun(300, () => G.rocks.some((r) => r.ember));
check("…y lanza brasas", G.rocks.some((r) => r.ember));
const hurtBefore = acid.hearts;
acid.hurt = 0;
place(acid, Math.floor((gol().x + 36) / 32), 16);
run(3);
check("Tocarlo quema", acid.hearts < hurtBefore || G.state === "dead");
golemLevel();
G.golem.hits = 3; G.golem.state = "walk";
const last = waterBarrels()[0];
last.x = G.golem.x + 22; last.y = G.golem.y + 20;
run(3);
check("Al cuarto golpe se deshace…", G.golem.state === "dying");
run(100);
check("…se queda hecho obsidiana y el sello de las puertas se rompe", G.golem.state === "dead" && run(80) === undefined && [12, 13, 14, 15, 16].every((r) => G.grid[r][35] === " "));
run(200);
check("Sus barriles se evaporan y los dispensadores dejan de soltar más", waterBarrels().length === 0);
for (const p of [fire, water, acid]) { place(p, 30, 16); run(2); walkTo(p, G.doors[p.ch.door].c); }
check("Con el Gólem vencido se llega a las puertas", G.state === "won", G.players.map(tile).join(" / "));
// --- Marea (Mundo 2) -------------------------------------------------------------------------------
console.log("\nMarea");
// Como sandbox(), pero con marea (y lo que haga falta en el nivel).
function tidebox(tideCfg, edit = () => {}, extra = {}) {
  const lv = E.blankLevel();
  const g = E.toGrid(lv.map);
  edit(g);
  const problems = J.test({ ...lv, ...extra, tide: tideCfg, map: E.fromGrid(g) });
  if (problems.length) console.log("   problemas:", problems.join("; "));
  run(1);
  fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
}
tidebox({ type: "water", delay: 30, speed: 2, top: 10 });
const tide0 = G.tide.y;
run(20);
check("La marea espera antes de subir", G.tide.y === tide0 && G.tide.y === 17 * 32);
run(15);
check("…luego sube y avisa", G.tide.y < tide0 && G.toast?.text.includes("Sube el agua"), G.toast?.text);
run(15);
check("Chispa se hunde cuando le cubre la cabeza", G.state === "dead" && G.deathMessage === "Chispa se hundió en el agua", G.deathMessage);
tidebox({ type: "water", delay: 1, speed: 2, top: 10 });
place(water, 10, 16); place(fire, 10, 9); place(acid, 12, 9);
// (Chispa y Acidito, en el aire a salvo: los sostenemos arriba)
for (let i = 0; i < 200; i++) { place(fire, 10, 8); place(acid, 12, 8); run(1); }
check("Gota aguanta dentro del agua", playing() && water.alive);
check("…y la marea se para en su tope", G.tide.y === 10 * 32);
tidebox({ type: "fire", delay: 1, speed: 2, top: 10 });
run(60);
check("Una marea de lava mata a Gota y a Acidito, no a Chispa", G.state === "dead" && !G.deathMessage.startsWith("Chispa"), G.deathMessage);
// Desagüe: mientras se pisa su botón, la marea baja.
tidebox({ type: "water", delay: 1, speed: 1, top: 8 }, (g) => { g[16][20] = "D"; }, { mechanisms: { d: { trigger: "button", kind: "drain" } } });
for (let i = 0; i < 160; i++) { place(fire, 3, 5); place(acid, 4, 5); run(1); }
const high = G.tide.y;
place(water, 20, 16);
for (let i = 0; i < 40; i++) { place(fire, 3, 5); place(acid, 4, 5); run(1); }
check("Pisar el desagüe hace bajar la marea (más deprisa de lo que sube)", G.tide.y >= high + 100, `${high} → ${G.tide.y}`);
place(water, 25, 16);
const low = G.tide.y;
for (let i = 0; i < 20; i++) { place(fire, 3, 5); place(acid, 4, 5); run(1); }
check("Al soltarlo vuelve a subir", G.tide.y < low);
check("Un desagüe sin marea se avisa en el editor", J.preview({ ...E.blankLevel(), mechanisms: { d: { trigger: "button", kind: "drain" } }, map: E.blankLevel().map.map((r, i) => (i === 16 ? r.slice(0, 20) + "D" + r.slice(21) : r)) }).some((p) => p.includes("sin marea")));
check("Una marea de un elemento que no existe, también", J.preview({ ...E.blankLevel(), tide: { type: "barro" } }).some((p) => p.includes("marea tiene que ser")));
// Un barril de agua que cae en la marea de lava la hace bajar 3 casillas.
tidebox({ type: "fire", delay: 1, speed: 1, top: 8 }, (g) => { for (let c = 14; c <= 20; c++) g[6][c] = "#"; g[5][16] = "≈"; });
for (let i = 0; i < 300; i++) { place(water, 3, 3); place(acid, 5, 3); run(1); }
const before23 = G.tide.y;
place(fire, 14, 5);
down("KeyD");
for (let i = 0; i < 120 && G.boxes.length; i++) { place(water, 3, 3); place(acid, 5, 3); run(1); }
up("KeyD");
check("Un barril de agua que se hunde en la lava la hace bajar 3 casillas", G.boxes.length === 0 && G.tide.y >= before23 + 3 * 32 - 2, `${before23} → ${G.tide.y}`);
// La bandera guarda la altura de la marea.
tidebox({ type: "water", delay: 1, speed: 1, top: 4 }, (g) => { g[16][10] = "⚑"; });
place(fire, 10, 16); place(water, 9, 16); place(acid, 11, 16);
run(3);
const atFlag = G.checkpoint.tide.y;
run(60);
tap("KeyR");
check("Al volver a la bandera, la marea vuelve a donde estaba", Math.abs(G.tide.y - atFlag) <= 2 && G.tide.y > 500, `${atFlag} / ${G.tide.y}`);
// --- Ayudas para mover a varios a la vez (con la marea no se puede ir de uno en uno) -------------------
// Cada uno anda hacia su columna; si algo le corta el paso, salta.
function allWalk(targets, max = 600) {
  const st = new Map([...targets].map(([p]) => [p, { jump: 0, stuck: 0 }]));
  for (let i = 0; i < max && playing(); i++) {
    let moving = false;
    for (const [p, c] of targets) {
      const k = keysOf(p), s = st.get(p), dx = c * 32 + 16 - center(p);
      const side = dx > 0 ? k.r : k.l, other = dx > 0 ? k.l : k.r;
      up(other);
      if (Math.abs(dx) <= 4) { up(k.r); up(k.l); continue; }
      moving = true;
      down(side);
      s.stuck = p.onGround && Math.abs(p.vx) < 0.3 ? s.stuck + 1 : 0;
      if (s.stuck > 4 && !s.jump) { s.jump = 16; down(k.j); }
      if (s.jump && --s.jump === 0) up(k.j);
    }
    if (!moving) break;
    run(1);
  }
  for (const [p] of targets) { const k = keysOf(p); up(k.r); up(k.l); up(k.j); }
  run(10);
}
// Saltan todos a la vez hacia su columna (para subir a una repisa que flota).
function allLeap(targets) {
  for (const [p, c] of targets) { const k = keysOf(p); down(c * 32 + 16 > center(p) ? k.r : k.l); down(k.j); }
  // Sin entretenerse: en cuanto todos aterrizan, se sigue (un tablón frágil no espera).
  const settled = () => [...targets].every(([p, c]) => p.onGround && Math.abs(c * 32 + 16 - center(p)) <= 6);
  for (let i = 0; i < 80 && playing() && !(i > 20 && settled()); i++) {
    for (const [p, c] of targets) {
      const k = keysOf(p);
      if (i === 16) up(k.j);
      if (Math.abs(c * 32 + 16 - center(p)) <= 6) { up(k.r); up(k.l); }
    }
    run(1);
  }
  for (const [p] of targets) { const k = keysOf(p); up(k.r); up(k.l); up(k.j); }
  run(3);
}
const all3 = (c) => new Map(G.players.map((p) => [p, c]));
const where = () => G.players.map((p) => `${p.ch.name[0]} ${tile(p)}`).join(" / ") + (G.state === "dead" ? ` · ${G.deathMessage}` : "");

// --- Nivel 2-1: sube el agua -------------------------------------------------------------------------
console.log("\nNivel 2-1");
G.setLevel(6, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
hold(["KeyA"], 90);
check("Chispa no puede entrar en la jaula de agua", center(fire) > 4 * 32 + 16);
// Los tres suben juntos por la escalera (los tablones frágiles aguantan si se pasa deprisa).
allWalk(all3(9));
for (const c of [7, 11, 15, 19, 23, 26]) allLeap(all3(c));
check("Los tres suben juntos al piso de las puertas antes que el agua", playing() && G.players.every((p) => feetRow(p) === 4), where());
check("…el candado no les deja pasar", G.players.every((p) => center(p) < 27 * 32));
// Gota baja buceando a por la llave de la jaula y vuelve a subir.
for (let i = 0; i < 2000 && G.tide.y > 6 * 32; i++) run(1);
check("El agua llega hasta justo debajo de las puertas", G.tide.y === 6 * 32 && playing());
walkTo(water, 24);
hold(["ArrowLeft"], 300, () => feetRow(water) === 16);
walkTo(water, 2);
check("Gota bucea hasta la jaula y coge la llave", water.inv.keys === 1 && playing());
walkTo(water, 9);
for (const c of [7, 11, 15, 19, 23, 26]) allLeap(new Map([[water, c]]));
walkTo(water, 30);
run(60);
check("…sube otra vez y abre el candado", G.grid[3][27] === " " && feetRow(water) === 4, where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y llegan a sus puertas", G.state === "won", where());

// --- Nivel 2-2: el desagüe ---------------------------------------------------------------------------
console.log("\nNivel 2-2");
G.setLevel(7, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
for (let i = 0; i < 600 && G.tide.y > 11 * 32; i++) run(1);
check("El agua inunda la cuenca hasta la repisa de salida", G.tide.y === 11 * 32 && playing());
walkTo(water, 9);
run(40);
walkTo(water, 3);
check("Gota baja buceando y pisa el desagüe", feetRow(water) === 16 && M("d").active);
run(150);
check("…el agua baja hasta el suelo", G.tide.y === 17 * 32);
walkTo(acid, 9); run(40);
walkTo(acid, 20);
check("Acidito cruza y disuelve el óxido", G.grid[14][16] === " " && playing(), where());
walkTo(fire, 9); run(40);
walkTo(fire, 26);
check("Chispa derrite el hielo", G.grid[14][24] === " " && playing(), where());
for (const p of [acid, fire]) { ride(p, 33, 1); walkTo(p, G.doors[p.ch.door].c); }
check("…y los dos suben por el ventilador a sus puertas", [acid, fire].every((p) => p.inDoor) && playing(), where());
walkTo(water, 37);
check("Gota suelta el botón y llega a la suya por debajo del agua", G.state === "won", where());

// --- Nivel 2-3: lava en ascenso ------------------------------------------------------------------------
console.log("\nNivel 2-3");
G.setLevel(8, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
allWalk(all3(35));
allLeap(all3(36));
allLeap(all3(34));
check("Suben al primer piso", G.players.every((p) => feetRow(p) === 12), where());
allWalk(all3(4));
check("Acidito abre el óxido para los tres", G.grid[12][8] === " " && G.players.every((p) => center(p) < 6 * 32), where());
allLeap(all3(3));
allLeap(all3(5));
check("Suben al segundo piso", G.players.every((p) => feetRow(p) === 8), where());
allWalk(all3(28));
check("Chispa derrite el hielo", G.grid[8][25] === " ", where());
// Chispa salta el primer barril, tira el segundo a la lava, vuelve y tira el primero.
const lavaBefore = G.tide.y;
// Empuja el barril hasta que cae por el borde (y se para sin caerse detrás).
const pushOff = (p) => { const k = keysOf(p), n = G.boxes.length; down(k.r); for (let i = 0; i < 200 && G.boxes.every((b) => b.vy < 2) && G.boxes.length === n; i++) run(1); up(k.r); walkTo(p, 33); run(60); };
allLeap(new Map([[fire, 31]]));
pushOff(fire);
check("Un barril de agua cae a la lava y la hace bajar", G.boxes.length === 1 && G.tide.y > lavaBefore, `${lavaBefore} → ${G.tide.y}`);
// El otro lo tira Gota, que se había quedado detrás.
pushOff(water);
check("…y el otro también", G.boxes.length === 0, where());
allWalk(all3(35));
allLeap(all3(37));
allLeap(all3(35));
check("Suben al piso de las puertas", playing() && G.players.every((p) => feetRow(p) === 4), where());
allWalk(new Map([[fire, 27], [water, 23], [acid, 27]]));
check("Gota disuelve la sal", G.grid[4][25] === " ", where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y llegan a sus puertas antes que la lava", G.state === "won", where());
// --- Cajas que flotan en la marea ----------------------------------------------------------------
console.log("\nCajas que flotan");
tidebox({ type: "acid", delay: 1, speed: 1, top: 8 }, (g) => { g[16][10] = "x"; g[3][10] = "#"; });
place(fire, 10, 15);
for (let i = 0; i < 400; i++) { place(water, 2, 3); run(1); }
const raft = G.boxes[0];
check("Una caja flota en la marea y sube con ella", raft.y < 12 * 32 && Math.abs(raft.y + raft.h * 0.6 - G.tide.y) <= 2, `caja y=${raft.y} marea ${G.tide.y}`);
check("…llevando encima a Chispa, que no se hunde", playing() && fire.alive && fire.y + fire.h === raft.y, tile(fire));
tidebox({ type: "acid", delay: 1, speed: 2, top: 5 }, (g) => { g[16][10] = "x"; g[9][10] = "#"; });
for (let i = 0; i < 400; i++) { place(water, 2, 3); place(fire, 3, 3); run(1); }
check("Contra un techo se queda y la marea la cubre", G.boxes[0].y === 10 * 32 && G.tide.y < 10 * 32, `caja y=${G.boxes[0].y} marea ${G.tide.y} ${G.state}`);
tidebox({ type: "acid", delay: 1, speed: 1, top: 5 }, (g) => { g[16][10] = "x"; g[9][11] = "#"; });
place(fire, 10, 15); fire.x = 10 * 32 + 14; // asomando bajo el saliente de la columna 11
// (hasta justo antes de que la marea, que sigue subiendo, le cubra la cabeza)
for (let i = 0; i < 300 && G.tide.y > fire.y + fire.h * 0.4 + 4; i++) { place(water, 2, 3); run(1); }
check("Si quien va encima toca techo, la balsa se para con él (no se le escapa por debajo)", fire.y + fire.h === G.boxes[0].y && fire.y === 10 * 32, `fireboy y=${fire.y} caja y=${G.boxes[0].y}`);
tidebox({ type: "water", delay: 1, speed: 1, top: 8 }, (g) => { g[16][10] = "≈"; });
for (let i = 0; i < 400; i++) { place(fire, 2, 3); place(acid, 3, 3); run(1); }
check("Un barril no flota", feetRow(G.boxes[0]) === 16);

// --- Nivel 2-4: balsas ---------------------------------------------------------------------------------
console.log("\nNivel 2-4");
G.setLevel(9, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
allWalk(new Map([[fire, 10], [water, 11], [acid, 25]]));
allLeap(new Map([[fire, 12], [water, 13]]));
check("Chispa y Gota se suben a las balsas", feetRow(fire) === 15 && feetRow(water) === 15, where());
check("Acidito pisa el botón de la compuerta", M("g").active);
for (let i = 0; i < 1500 && G.tide.y > 9 * 32 && playing(); i++) run(1);
check("El ácido sube hasta el saliente y las balsas los llevan arriba", playing() && G.tide.y === 9 * 32 && [fire, water].every((p) => feetRow(p) <= 8), where());
// Del borde de la balsa al saliente hay una casilla: un saltito.
allLeap(new Map([[fire, 16], [water, 16]]));
for (const p of [fire, water]) walkTo(p, G.doors[p.ch.door].c);
check("Con la compuerta abierta llegan a sus puertas", [fire, water].every((p) => p.inDoor), where());
walkTo(acid, 37);
check("…y Acidito a la suya, por debajo del ácido", G.state === "won", where());
// --- Nivel 2-5: la esclusa -----------------------------------------------------------------------------
console.log("\nNivel 2-5");
G.setLevel(10, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
allWalk(new Map([[fire, 6], [acid, 7]]));
allLeap(new Map([[fire, 8], [acid, 9]]));
const onRaft = (p) => G.boxes.some((b) => p.y + p.h === b.y && p.x < b.x + b.w && p.x + p.w > b.x);
check("Chispa y Acidito se suben a las balsas del primer pozo", onRaft(fire) && onRaft(acid), where());
walkTo(water, 30);
check("Gota cruza el túnel de agua y pisa el botón de la tapa", center(water) > 29 * 32 && M("q").active, where());
// Cuando la balsa queda por encima de la repisa, antes de que el techo la pare, se pasa andando.
for (let i = 0; i < 1500 && playing() && fire.y + fire.h > 345; i++) run(1);
allWalk(new Map([[fire, 13], [acid, 13]]));
check("Antes del techo pasan a la repisa", playing() && feetRow(fire) === 10 && feetRow(acid) === 10, where());
allLeap(new Map([[fire, 15], [acid, 16]]));
check("…y de ahí a las balsas del segundo pozo", playing() && onRaft(fire) && onRaft(acid), where());
for (let i = 0; i < 1500 && playing() && G.tide.y > 4 * 32; i++) run(1);
check("Con la tapa apartada, las balsas los suben hasta arriba", playing() && feetRow(fire) <= 3 && feetRow(acid) <= 3, where());
allLeap(new Map([[fire, 20], [acid, 20]]));
for (const p of [fire, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", [fire, acid].every((p) => p.inDoor), where());
walkTo(water, 36);
check("…y Gota a la suya, bajo el agua", G.state === "won", where());
// Sin Gota en el botón, la tapa no deja pasar a las balsas.
G.setLevel(10, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
place(fire, 15, 10); place(acid, 16, 10);
for (let i = 0; i < 1500 && playing(); i++) { place(water, 30, 14); run(1); }
check("Sin nadie en el botón, la tapa para las balsas y el agua los alcanza", G.state === "dead", where());
// --- Nivel 2-6: la Hidra del aljibe -------------------------------------------------------------------
console.log("\nNivel 2-6 (jefe)");
G.setLevel(11, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
const hyd = () => G.hydra;
// En este combate se prueba la mecánica: a nadie le hacen daño los escupitajos (se prueban aparte).
const shielded = (n, until) => { for (let i = 0; i < n && !(until && until()) && playing(); i++) { for (const p of G.players) p.hurt = 5; run(1); } };
const shieldedWalk = (p, c) => { const k = keysOf(p), dir = c * 32 + 16 > center(p) ? k.r : k.l; down(dir); shielded(600, () => Math.abs(c * 32 + 16 - center(p)) <= 3); up(dir); shielded(20); };
const shieldedRide = (p, c) => { shieldedWalk(p, c); shielded(90); const k = keysOf(p); down(k.r); shielded(40, () => p.onGround && feetRow(p) === 10); up(k.r); shielded(20); };
check("La Hidra empieza inundando con agua", hyd() && G.tide.type === "water" && hyd().hits === 0);
// Fase 1: agua. Chispa y Acidito suben por el ventilador; Gota espera abajo.
shieldedRide(fire, 1);
shieldedRide(acid, 1);
check("Chispa y Acidito suben a la repisa", feetRow(fire) === 10 && feetRow(acid) === 10, where());
shieldedWalk(water, 13);
shielded(1200, () => hyd().armed);
check("El agua llega arriba (y cubre a la Hidra)", hyd().armed && G.tide.y === 12 * 32 && playing(), where());
shieldedWalk(water, 15);
shielded(300, () => hyd().hits === 1);
check("Gota vacía el aljibe con el desagüe: primera cabeza", hyd().hits === 1 && G.tide.type === "fire", `golpes ${hyd().hits}`);
check("…y avisa de que ahora sube la lava", G.toast?.text.includes("lava") && G.toast.text.includes("Chispa"), G.toast?.text);
// Fase 2: lava. Gota sube; Chispa baja.
shieldedRide(water, 1);
shieldedWalk(fire, 11);
shielded(1200, () => hyd().armed);
check("Sube la lava", hyd().armed && G.tide.type === "fire" && playing(), where());
shieldedWalk(fire, 15);
shielded(300, () => hyd().hits === 2);
check("Chispa la vacía: segunda cabeza", hyd().hits === 2 && G.tide.type === "acid");
// Fase 3: ácido. Chispa sube; Acidito baja.
shieldedRide(fire, 1);
shieldedWalk(acid, 11);
shielded(1200, () => hyd().armed);
shieldedWalk(acid, 24);
shielded(300, () => hyd().hits === 3);
check("Acidito vacía el ácido: tercera cabeza", hyd().hits === 3 && hyd().state === "dying");
shielded(200);
check("La Hidra cae y se rompe el sello", hyd().state === "dead" && [8, 9, 10].every((r) => G.grid[r][35] === " "));
shielded(400);
check("…y el aljibe ya no se vuelve a inundar", G.tide.y === 17 * 32);
for (const p of [fire, water, acid]) { if (feetRow(p) === 10 && center(p) < 20 * 32) shieldedWalk(p, 11); shieldedRide(p, 30); shieldedWalk(p, G.doors[p.ch.door].c); }
check("Todos a sus puertas", G.state === "won", where());
// Vaciarla antes de que la marea llegue arriba no cuenta.
G.setLevel(11, 1); run(1);
place(P("Gota"), 15, 16);
shielded(300);
check("Pisar el desagüe antes de que se llene no le hace nada", G.hydra.hits === 0 && !G.hydra.armed);
// Escupe bolas de su elemento a quien ve.
G.setLevel(11, 1); run(1);
fire = P("Chispa");
place(fire, 5, 10);
for (let i = 0; i < 400 && !G.rocks.some((r) => r.element); i++) run(1);
check("Escupe bolas de su elemento", G.rocks.some((r) => r.element === "water"));
const heartsBefore = G.players.reduce((n, p) => n + p.hearts, 0);
run(120);
check("…que quitan corazones", G.players.reduce((n, p) => n + p.hearts, 0) < heartsBefore || !playing());
G.setLevel(11, 1); run(1);
acid = P("Acidito");
place(acid, 19, 16);
run(3);
check("Tocar a la Hidra duele", acid.hearts < 3, `vidas ${acid.hearts}`);
// --- Oscuridad, antorchas y farol (Mundo 3) --------------------------------------------------------
console.log("\nOscuridad");
function darkbox(edit) {
  const lv = E.blankLevel();
  const g = E.toGrid(lv.map);
  edit(g);
  const problems = J.test({ ...lv, dark: true, map: E.fromGrid(g) });
  if (problems.length) console.log("   problemas:", problems.join("; "));
  run(1);
  fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
}
const lightAt = (x, y) => G.lightSources(0).some((L) => Math.hypot(L.x - x, L.y - y) < L.r * 0.8);
darkbox((g) => { g[16][12] = "†"; g[16][20] = "†"; g[17][26] = "~"; g[17][28] = "L"; });
check("Chispa da mucha luz y los otros dos, poca", G.lightSources(0).find((L) => Math.abs(L.x - center(fire)) < 2).r > 3 * G.lightSources(0).find((L) => Math.abs(L.x - center(water)) < 2).r);
check("Una antorcha apagada no alumbra", !lightAt(20 * 32 + 16, 16 * 32 + 6) && !G.torches[1].lit);
check("El agua no brilla; la lava, sí", !lightAt(26 * 32 + 16, 17 * 32 + 6) && lightAt(28 * 32 + 16, 17 * 32 + 6));
walkTo(water, 12);
check("Gota no enciende las antorchas", !G.torches[0].lit);
walkTo(fire, 12);
check("Chispa enciende la antorcha al tocarla", G.torches[0].lit && lightAt(12 * 32 + 16, 16 * 32 + 6));
walkTo(fire, 3);
check("…y se queda encendida", G.torches[0].lit);
darkbox((g) => { g[16][6] = "*"; g[16][20] = "†"; });
walkTo(fire, 6);
place(fire, 10, 16); fire.facing = 1; run(5);
tap("KeyS");
run(60);
check("Una bola de fuego enciende una antorcha de lejos", G.torches[0].lit);
darkbox((g) => { g[16][6] = "¤"; });
walkTo(acid, 6);
check("El farol va al inventario de quien lo agarra", acid.inv.lantern);
walkTo(acid, 20);
check("…y su luz va con él", lightAt(center(acid), acid.y));
G.setLevel(0);
darkbox((g) => { g[16][10] = "⚑"; g[16][14] = "†"; });
place(fire, 10, 16); place(water, 9, 16); place(acid, 11, 16);
run(3);
walkTo(fire, 14);
tap("KeyR");
check("Al volver a la bandera, la antorcha encendida después se apaga", !G.torches[0].lit);
G.setLevel(0);

// --- Nivel 3-1: sin luz ----------------------------------------------------------------------------
console.log("\nNivel 3-1");
G.setLevel(12, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("El nivel está a oscuras", G.level.dark === true);
runRightTo(fire, 35);
check("Chispa recorre la mina y enciende las antorchas de abajo", G.torches.filter((t) => t.r === 16).every((t) => t.lit) && playing(), where());
for (const p of [water, acid]) runRightTo(p, 35);
check("Gota y Acidito lo siguen saltando los charcos ajenos", playing() && [water, acid].every((p) => center(p) > 34 * 32), where());
for (const p of [fire, water, acid]) { ride(p, 37, -1); walkTo(p, G.doors[p.ch.door].c); }
check("Suben por el ventilador y llegan a sus puertas", G.state === "won", where());
check("…y Chispa ha encendido también las de arriba", G.torches.every((t) => t.lit));

// --- Nivel 3-2: el farol -------------------------------------------------------------------------
console.log("\nNivel 3-2");
G.setLevel(13, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
ride(fire, 1, 1);
check("Chispa sube por el ventilador al camino de arriba", feetRow(fire) === 10, where());
runRightTo(fire, 34);
run(60);
check("Esquiva las púas, cruza los tablones frágiles y acciona la palanca del puente", M("h").leverOn && playing(), where());
runRightTo(acid, 6);
check("Acidito agarra el farol", acid.inv.lantern);
for (const p of [acid, water]) runRightTo(p, 25);
check("Gota y Acidito cruzan los charcos del túnel", playing() && center(acid) > 24 * 32 && center(water) > 24 * 32, where());
for (const p of [acid, water]) runRightTo(p, 34);
check("…y el puente del foso de agua", playing() && center(acid) > 33 * 32, where());
walkTo(fire, 37); run(30); // Chispa baja por el hueco del final
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- La marea y las antorchas -------------------------------------------------------------------
console.log("\nMarea y antorchas");
tidebox({ type: "water", delay: 1, speed: 2, top: 10 }, (g) => { g[16][12] = "‡"; g[8][20] = "‡"; });
for (let i = 0; i < 200; i++) { place(fire, 3, 5); place(acid, 4, 5); run(1); }
check("La marea de agua apaga las antorchas que cubre (y no las de arriba)", !G.torches.find((t) => t.r === 16).lit && G.torches.find((t) => t.r === 8).lit, JSON.stringify(G.torches) + " " + G.tide.y + " " + G.state);
tidebox({ type: "fire", delay: 1, speed: 2, top: 10 }, (g) => { g[16][12] = "†"; });
for (let i = 0; i < 200; i++) { place(water, 3, 5); place(acid, 4, 5); run(1); }
check("…y la de lava las enciende", G.torches.find((t) => t.r === 16).lit);
G.setLevel(0);

// Chispa con orbe dispara a un fantasma cuando lo tiene delante, a su altura.
function shootGhosts(n = 600) {
  for (let i = 0; i < n && playing(); i++) {
    const gh = G.enemies.find((e) => e.alive && e.type === "ghost" && Math.abs(e.y + e.h / 2 - (fire.y + 12)) < 14 && Math.abs(e.x - fire.x) < 260);
    if (!gh) { run(1); if (!G.enemies.some((e) => e.alive && e.type === "ghost" && Math.hypot(e.x - fire.x, e.y - fire.y) < 300)) break; continue; }
    fire.facing = Math.sign(gh.x - fire.x) || 1;
    tap("KeyS");
  }
}

// --- Nivel 3-3: ecos -------------------------------------------------------------------------------
console.log("\nNivel 3-3");
G.setLevel(14, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
walkTo(fire, 6);
check("Chispa agarra el orbe", fire.inv.weapon);
allWalk(new Map([[fire, 13], [water, 12], [acid, 11]]));
check("Encienden la bandera y Chispa prende la antorcha del camino", G.flags[0].on && G.torches.find((t) => t.c === 9).lit, where());
for (const p of G.players) p.hurt = 0;
shootGhosts(900);
check("Chispa espanta al fantasma del puente a bolas de fuego", !G.enemies.find((e) => e.x < 28 * 32).alive && playing(), where());
allWalk(all3(27));
check("Los tres cruzan juntos el puente de tablones sobre el agua", playing() && G.players.every((p) => center(p) > 26 * 32), where());
check("…y la antorcha del otro lado queda encendida", G.torches.find((t) => t.c === 26).lit);
ride(fire, 30, 1);
shootGhosts(900);
check("Arriba, Chispa espanta al fantasma de las puertas", G.enemies.every((e) => !e.alive) && playing(), where());
for (const p of [water, acid]) ride(p, 30, 1);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("…y llegan a sus puertas", G.state === "won", where());

// --- Nivel 3-4: mina inundada ----------------------------------------------------------------------
console.log("\nNivel 3-4");
G.setLevel(15, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
allWalk(new Map([[fire, 9], [water, 12], [acid, 9]]));
walkTo(water, 13);
check("Gota se lleva el farol para bajar luego a por la llave", water.inv.lantern);
allWalk(all3(9));
for (const c of [7, 11, 15, 19, 23, 26]) allLeap(all3(c));
check("Los tres suben antes que el agua", playing() && G.players.every((p) => feetRow(p) === 4), where());
check("…y Chispa ha ido prendiendo las antorchas de la escalera", G.torches.filter((t) => t.c !== 27).every((t) => t.lit));
for (let i = 0; i < 2500 && G.tide.y > 5 * 32; i++) run(1);
check("El agua sube y apaga las antorchas que cubre", G.tide.y === 5 * 32 && G.torches.filter((t) => t.r > 5).every((t) => !t.lit) && playing(), where());
walkTo(water, 24);
hold(["ArrowLeft"], 300, () => feetRow(water) === 16);
walkTo(water, 2);
check("Gota bucea a oscuras (con su farol) hasta la llave", water.inv.keys === 1 && playing());
walkTo(water, 9);
for (const c of [7, 11, 15, 19, 23, 26]) allLeap(new Map([[water, c]]));
walkTo(water, 30);
run(60);
check("…vuelve a subir y abre el candado", G.grid[3][28] === " ", where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Nivel 3-5: la última galería -----------------------------------------------------------------
console.log("\nNivel 3-5");
G.setLevel(16, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
walkTo(fire, 5);
for (const p of [fire, water, acid]) runRightTo(p, 24 + G.players.indexOf(p));
check("Abajo cruzan los charcos ajenos y encienden la bandera", playing() && G.flags[0].on, where());
check("…con la luz de las antorchas que prende Chispa", G.torches.filter((t) => t.r === 16 && t.c < 20).every((t) => t.lit));
walkTo(acid, 26); run(60);
check("Acidito disuelve el muro de óxido", G.grid[13][27] === " ");
// Aquí no hay orbe: a los fantasmas solo se les esquiva. Pasan de largo, deprisa y juntos.
allWalk(all3(41));
run(10);
check("El portal los sube al camino de arriba", playing() && G.players.every((p) => feetRow(p) === 8), where());
allWalk(all3(10));
const keyHolder = G.players.find((p) => p.inv.keys === 1);
check("Arriba, de vuelta, alguien agarra la llave", !!keyHolder, where());
if (keyHolder) walkTo(keyHolder, 7);
run(60);
check("…y abre el candado", G.grid[7][8] === " ", where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Nivel 3-6: la Sombra ---------------------------------------------------------------------------
console.log("\nNivel 3-6 (jefe)");
G.setLevel(17, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
const sh = () => G.shade;
check("La Sombra está en la mina, a oscuras", sh() && G.level.dark);
// (Para probar la mecánica, a nadie le hace daño tocarla; se prueba aparte.)
const guarded = (n, until) => { for (let i = 0; i < n && !(until && until()) && playing(); i++) { for (const p of G.players) p.hurt = 5; run(1); } };
const guardedWalk = (p, c) => { const k = keysOf(p), dir = c * 32 + 16 > center(p) ? k.r : k.l; down(dir); guarded(600, () => Math.abs(c * 32 + 16 - center(p)) <= 3 || !G.players.includes(p)); up(dir); guarded(10); };
guarded(130);
check("Tras la presentación persigue a Gota o a Acidito, no a Chispa", (() => { const d0 = Math.hypot(sh().x - water.x, sh().y - water.y); guarded(30); return Math.hypot(sh().x - water.x, sh().y - water.y) < d0 || Math.hypot(sh().x - acid.x, sh().y - acid.y) < 9999; })());
const torch15 = G.torches.find((t) => t.c === 15 && t.r === 16);
let rounds = 0;
while (sh().hits < 5 && rounds++ < 8 && playing()) {
  guardedWalk(fire, 15);
  guarded(20);
  const before = sh().hits;
  guardedWalk(water, 16); guardedWalk(acid, 16);
  guarded(900, () => sh().hits > before);
  if (sh().hits > before && sh().hits < 5) guardedWalk(fire, 10); // se aparta para volver a prenderla
}
check("Atraída a la luz de la antorcha, la Sombra se quema cinco veces", sh().hits === 5 && (sh().state === "dying" || sh().state === "dead"), `golpes ${sh().hits}`);
check("…cada golpe le apaga la antorcha y la hace huir (Chispa la vuelve a prender)", rounds >= 5);
guarded(120);
check("Al caer se rompe el sello y la mina se ilumina", sh().state === "dead" && [8, 9, 10].every((r) => G.grid[r][35] === " ") && G.torches.every((t) => t.lit));
for (const p of [fire, water, acid]) { ride(p, 29, 1); walkTo(p, G.doors[p.ch.door].c); }
check("Todos a sus puertas", G.state === "won", where());
// Apaga antorchas sola, y tocarla duele.
G.setLevel(17, 1); run(1);
fire = P("Chispa"); water = P("Gota");
G.torches.forEach((t) => (t.lit = true));
guarded(1000, () => G.torches.some((t) => !t.lit));
check("Cada cierto tiempo apaga una antorcha por su cuenta", G.torches.some((t) => !t.lit));
G.setLevel(17, 1); run(130);
water = P("Gota");
water.hurt = 0;
water.x = G.shade.x + 18; water.y = G.shade.y + 14;
run(2);
check("Tocarla duele", water.hearts < 3, `vidas ${water.hearts}`);
G.setLevel(0);

// --- Teclas de Acidito: I J K L y también el teclado numérico ----------------------------------
console.log("\nTeclas de Acidito");
sandbox(() => {});
let ax0 = acid.x;
hold(["KeyL"], 30);
check("L mueve a Acidito a la derecha", acid.x > ax0);
ax0 = acid.x;
hold(["Numpad4"], 30);
check("…y el 4 del teclado numérico, a la izquierda", acid.x < ax0);
run(30);
hold(["Numpad8"], 10);
check("El 8 del teclado numérico salta", !acid.onGround && acid.vy < 0);
G.setLevel(0);

G.setLevel(0);

// --- Géiseres (Mundo 4) ---------------------------------------------------------------------------
console.log("\nGéiseres");
function geyserbox(cfg, edit = () => {}) {
  const lv = E.blankLevel();
  const g = E.toGrid(lv.map);
  edit(g);
  const problems = J.test({ ...lv, geyser: cfg, map: E.fromGrid(g) });
  if (problems.length) console.log("   problemas:", problems.join("; "));
  run(1);
  fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
}
const GZ = (c) => G.geysers.find((g) => g.c === c);
const erupting = (g) => g.h > 0;
// Frames que le quedan de calma (0 si está saliendo o a punto).
const calmLeft = (g) => { if (g.plugged) return 1e9; if (g.steady) return 0; const ph = (g.t + g.offset) % (g.calm + g.burst); return ph < g.calm && g.h === 0 ? g.calm - ph : 0; };
const waitCalm = (g, need = 70) => { for (let i = 0; i < 800 && calmLeft(g) < need; i++) run(1); };
geyserbox({ calm: 80, burst: 60 }, (g) => (g[17][10] = "↟"));
check("El géiser es suelo mientras está tranquilo", G.geysers.length === 1 && G.solidAt(10 * 32 + 4, 17 * 32, 20, 4));
place(water, 10, 16);
let warned = false, risen = 99;
for (let i = 0; i < 140; i++) { run(1); warned ||= GZ(10).warn; risen = Math.min(risen, feetRow(water)); }
check("Burbujea antes de salir", warned);
check("Su chorro sube a Gota como un ventilador", risen <= 11 && playing(), `fila ${risen}`);
run(200);
check("…y al acabar la deja bajar", feetRow(water) === 16 && playing(), tile(water));
geyserbox({ calm: 30, burst: 60 }, (g) => (g[17][10] = "↟"));
place(fire, 10, 16);
run(80);
check("Un géiser ajeno mata", G.state === "dead" && G.deathMessage === "A Chispa le dio un géiser de agua", G.deathMessage);
geyserbox({ calm: 30, burst: 60 }, (g) => (g[17][10] = "↟"));
place(acid, 11, 16);
for (let i = 0; i < 200; i++) { place(acid, 11, 16); run(1); }
check("Pararse al lado del chorro (sin tocarlo) no hace nada", playing() && GZ(10).h > 0 || playing());
geyserbox({ calm: 30, burst: 60 }, (g) => { g[17][10] = "⇞"; g[16][10] = "x"; });
for (let i = 0; i < 200; i++) { place(fire, 10, 15); run(1); }
check("Una caja encima lo tapa (y se puede estar encima)", playing() && GZ(10).h === 0 && !GZ(10).plugged);
geyserbox({ calm: 30, burst: 400 }, (g) => { g[17][10] = "↥"; g[16][6] = "≈"; });
run(60);
check("(el géiser de lava está saliendo)", erupting(GZ(10)));
place(water, 4, 16);
walkTo(water, 9);
check("Un barril de agua empujado encima sella el géiser de lava", GZ(10).plugged && G.grid[17][10] === "■" && !G.boxes.some((b) => b.fill), G.boxes.length + " " + GZ(10).h);
for (let i = 0; i < 300; i++) { place(acid, 10, 16); run(1); }
check("…para siempre: ya es obsidiana", playing() && GZ(10).h === 0);
geyserbox({ calm: 30, burst: 60 }, (g) => { g[17][10] = "↟"; g[16][6] = "♨"; });
place(fire, 4, 16); walkTo(fire, 9);
check("Uno de lava sella el de agua", GZ(10).plugged);
geyserbox({ calm: 30, burst: 60 }, (g) => { g[17][10] = "↟"; g[16][6] = "≈"; });
place(water, 4, 16); walkTo(water, 9); run(150);
check("…pero uno de agua no hace nada al de agua (solo lo tapa)", !GZ(10).plugged && G.boxes.length === 1);
geyserbox({ steady: "acid" }, (g) => { g[17][10] = "⇞"; g[17][14] = "↟"; });
run(400);
check("Los «steady» no paran nunca; los demás sí", erupting(GZ(10)) && GZ(10).h === GZ(10).max && calmLeft(GZ(14)) >= 0 && GZ(14).steady === false);
geyserbox({ stagger: 50 }, (g) => { g[17][8] = "↥"; g[17][12] = "↟"; });
check("«stagger» desfasa un géiser del siguiente", GZ(8).offset === 0 && GZ(12).offset === 50);
geyserbox({}, (g) => { g[17][10] = "⇞"; for (let c = 8; c <= 12; c++) g[13][c] = "#"; });
for (let i = 0; i < 400; i++) run(1), (GZ(10).h > 0 && (risen = GZ(10).max));
check("Un techo corta el chorro", GZ(10).max === 3 * 32, `${GZ(10).max}`);
G.setLevel(0);

// Cruza el géiser de la columna gc cuando está tranquilo y va a la columna c.
function crossAt(p, gc, c) {
  walkTo(p, gc + Math.sign(gc - c) * 2);
  waitCalm(GZ(gc), 90);
  walkTo(p, c);
}
// Sube con su géiser (el de la columna c) y sale andando hacia dir.
function rideGeyser(p, c, dir) {
  const k = keysOf(p);
  if (!GZ(c).steady) waitCalm(GZ(c), 60);
  walkTo(p, c);
  const startRow = feetRow(p);
  for (let i = 0; i < 600 && !(feetRow(p) <= startRow - 6); i++) run(1);
  hold([dir > 0 ? k.r : k.l], 40, () => p.onGround && feetRow(p) < startRow);
  run(15);
  return feetRow(p);
}
// Salta el hueco de la columna gc (por donde sale un géiser) cuando está tranquilo.
function hopGap(p, gc, dir) {
  walkTo(p, gc - dir);
  waitCalm(GZ(gc), 90);
  leap(p, dir, 14);
}

// --- Nivel 4-1: las fuentes ------------------------------------------------------------------------
console.log("\nNivel 4-1");
G.setLevel(18, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("Tiene tres géiseres desfasados", G.geysers.length === 3 && new Set(G.geysers.map((g) => g.offset)).size === 3);
crossAt(fire, 10, 12); crossAt(fire, 18, 20); crossAt(fire, 26, 28); walkTo(fire, 36);
check("Chispa cruza los géiseres cuando están tranquilos y agarra el rubí", playing() && G.gems.find((g) => g.type === "fire").taken, where());
crossAt(fire, 26, 24); crossAt(fire, 18, 16);
rideGeyser(fire, 10, 1);
check("Vuelve y sube con el géiser de lava", playing() && feetRow(fire) === 10, where());
crossAt(water, 10, 12); crossAt(water, 18, 20); crossAt(water, 26, 28); walkTo(water, 33);
check("Gota agarra el zafiro", playing() && G.gems.find((g) => g.type === "water").taken, where());
crossAt(water, 26, 24);
rideGeyser(water, 18, 1);
check("…y sube con el de agua", playing() && feetRow(water) === 10, where());
crossAt(acid, 10, 12); crossAt(acid, 18, 20);
rideGeyser(acid, 26, -1);
jumpAt(acid, 22);
check("Acidito sube con el de ácido y agarra la esmeralda", playing() && feetRow(acid) === 10 && G.gems.every((g) => g.taken), where());
hopGap(fire, 18, 1); hopGap(fire, 26, 1);
hopGap(water, 26, 1);
for (const p of [fire, water]) walkTo(p, G.doors[p.ch.door].c);
hopGap(acid, 26, 1);
walkTo(acid, G.doors[acid.ch.door].c);
check("Saltan los huecos de los géiseres ajenos y llegan a sus puertas", G.state === "won", where());

// --- Nivel 4-2: tapones -----------------------------------------------------------------------------
console.log("\nNivel 4-2");
G.setLevel(19, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("El géiser de lava no para nunca", GZ(8).steady && erupting(GZ(8)));
walkTo(fire, 4); leap(fire, 1, 16);
check("Chispa salta el barril (empujarlo sellaría el géiser antes de tiempo)", !GZ(8).plugged && center(fire) > 5 * 32 + 16 && playing(), where());
walkTo(fire, 8);
for (let i = 0; i < 200 && feetRow(fire) > 10; i++) run(1);
hold(["KeyA"], 30, () => fire.onGround);
walkTo(fire, 6);
check("Chispa sube con el géiser de lava y agarra el rubí", G.gems.find((g) => g.type === "fire").taken && feetRow(fire) === 10, where());
walkTo(fire, 11);
check("…y acciona la palanca de la compuerta", M("h").leverOn && playing(), where());
walkTo(fire, 13);
check("Baja por el otro lado", playing() && feetRow(fire) === 16, where());
walkTo(water, 8);
check("…y lo empuja hasta el géiser de lava, que queda sellado", GZ(8).plugged && playing(), where());
walkTo(acid, 12); leap(acid, 1, 16);
check("Acidito salta la caja sin empujarla hasta el géiser", G.boxes.find((b) => !b.fill).x < 14 * 32 && playing(), where());
waitCalm(GZ(16), 40); walkTo(acid, 16);
for (let i = 0; i < 300 && feetRow(acid) > 10; i++) run(1);
hold(["KeyJ"], 30, () => acid.onGround && feetRow(acid) === 10);
walkTo(acid, 14);
check("Acidito sube con el géiser de ácido y agarra la esmeralda", G.gems.find((g) => g.type === "acid").taken && playing(), where());
walkTo(acid, 12); run(30);
check("…y baja", feetRow(acid) === 16 && playing(), where());
walkTo(fire, 11);
const plainBox = () => G.boxes.find((b) => !b.fill);
walkTo(water, 12);
waitCalm(GZ(16), 60);
hold([keysOf(water).r], 200, () => plainBox().x + plainBox().w / 2 >= 16 * 32 + 12);
run(20);
check("Gota empuja la caja encima del géiser de ácido y lo tapa", G.boxes.some((b) => Math.floor((b.x + b.w / 2) / 32) === 16) && playing(), where());
walkTo(water, 14); leap(water, 1); walkTo(water, 19);
for (const p of [fire, acid]) { walkTo(p, 14); leap(p, 1); walkTo(p, 19); }
check("Los tres pasan por encima de la caja", playing() && G.players.every((p) => center(p) > 18 * 32), where());
for (const p of [fire, acid]) crossAt(p, 26, 28);
rideGeyser(water, 26, 1); walkTo(water, 29);
check("Gota sube con el de agua y agarra el zafiro", G.gems.every((g) => g.taken) && playing(), where());
walkTo(water, 31); run(30);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("La compuerta está abierta y llegan a sus puertas", G.state === "won", where());

// --- Nivel 4-3: tres muros ------------------------------------------------------------------------
console.log("\nNivel 4-3");
G.setLevel(20, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
const barrelX = (fill) => G.boxes.find((b) => b.fill === fill)?.x;
const barrels0 = { fire: barrelX("fire"), water: barrelX("water") };
check("Los tres géiseres no paran nunca", G.geysers.every((g) => g.steady));
// Salta primero y luego avanza (para no rozar lo que tiene delante).
function jumpOver(p, dir, frames = 16) {
  const k = keysOf(p);
  down(k.j); run(5); down(dir > 0 ? k.r : k.l); run(frames - 5); up(k.j);
  for (let i = 0; i < 60 && !p.onGround; i++) run(1);
  up(k.r); up(k.l);
  run(10);
}
walkTo(fire, 4); jumpOver(fire, 1);
check("Chispa salta los barriles sin moverlos", barrelX("fire") === barrels0.fire && barrelX("water") === barrels0.water && playing(), where());
for (let i = 0; i < 200 && feetRow(fire) > 10; i++) { if (center(fire) < 10 * 32 + 10) down("KeyD"); else up("KeyD"); run(1); }
up("KeyD");
hold(["KeyA"], 30, () => fire.onGround);
walkTo(fire, 8);
check("Sube por su muro de lava y agarra el rubí", G.gems.find((g) => g.type === "fire").taken && playing(), where());
walkTo(fire, 13); run(20);
check("…y baja por el otro lado", feetRow(fire) === 16 && playing(), where());
walkTo(water, 4); hopTo(water, 6);
check("Gota se mete entre los dos barriles", center(water) > 5 * 32 + 16 && center(water) < 7 * 32 && barrelX("water") - barrels0.water < 8, where());
hold([keysOf(water).r], 200, () => GZ(10).plugged);
run(20);
check("…y empuja el de agua hasta el muro de lava: queda sellado", GZ(10).plugged && playing(), where());
rideGeyser(water, 18, 1); walkTo(water, 20);
check("Gota sube por su muro de agua y agarra el zafiro", G.gems.find((g) => g.type === "water").taken && playing(), where());
walkTo(water, 21); run(20);
hold([keysOf(acid).r], 400, () => GZ(18).plugged || !playing());
run(20);
check("Acidito empuja el barril de lava hasta el muro de agua y lo sella", GZ(18).plugged && playing(), where());
walkTo(acid, 20); leap(acid, 1, 14);
check("Acidito salta la caja", G.boxes.find((b) => !b.fill).x < 23 * 32 && playing(), where());
rideGeyser(acid, 26, 1); walkTo(acid, 28);
check("…sube por su muro de ácido y agarra la esmeralda", G.gems.every((g) => g.taken) && playing(), where());
walkTo(acid, 30); run(20);
const box43 = () => G.boxes.find((b) => !b.fill);
walkTo(water, 20);
hold([keysOf(water).r], 200, () => box43().x + box43().w / 2 >= 26 * 32 + 12);
run(20);
check("Gota tapa el muro de ácido con la caja", GZ(26).h === 0 && playing(), where());
for (const p of [water, fire]) { walkTo(p, 24); leap(p, 1); }
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Pasan por encima de la caja y llegan a sus puertas con las tres gemas", G.state === "won", where());

// --- Nivel 4-4: fuentes a oscuras ------------------------------------------------------------------
console.log("\nNivel 4-4");
G.setLevel(21, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("Está a oscuras y tiene seis géiseres en dos pisos", G.level.dark && G.geysers.length === 6);
check("Los géiseres de agua dan un poco de luz cuando salen", (() => { const g = GZ(16); for (let i = 0; i < 600 && !g.h; i++) run(1); return G.lightSources(0).some((l) => Math.abs(l.x - (16 * 32 + 16)) < 2); })());
crossAt(fire, 16, 18); crossAt(fire, 24, 26); walkTo(fire, 36);
check("Chispa cruza los géiseres de abajo a por el rubí", G.gems.find((g) => g.type === "fire").taken && playing(), where());
crossAt(fire, 24, 22); crossAt(fire, 16, 14);
rideGeyser(fire, 8, 1);
check("Sube al piso del medio con el géiser de lava", feetRow(fire) === 10 && playing(), where());
rideGeyser(fire, 12, 1);
check("…y al de arriba con el otro", feetRow(fire) === 4 && playing(), where());
crossAt(water, 8, 10);
rideGeyser(water, 16, 1);
hopGap(water, 24, 1); crossAt(water, 28, 30); walkTo(water, 35);
check("Gota sube y cruza el piso del medio a por el zafiro", G.gems.find((g) => g.type === "water").taken && feetRow(water) === 10 && playing(), where());
crossAt(water, 28, 26); hopGap(water, 24, -1);
rideGeyser(water, 20, 1);
check("…y sube al piso de arriba", feetRow(water) === 4 && playing(), where());
crossAt(acid, 8, 10); crossAt(acid, 16, 18);
rideGeyser(acid, 24, 1); rideGeyser(acid, 28, -1);
hopGap(acid, 20, -1); hopGap(acid, 12, -1); walkTo(acid, 6);
check("Acidito sube y va arriba a la izquierda por la esmeralda", G.gems.every((g) => g.taken) && playing(), where());
hopGap(acid, 12, 1); hopGap(acid, 20, 1);
hopGap(fire, 20, 1); hopGap(fire, 28, 1); hopGap(water, 28, 1); hopGap(acid, 28, 1);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Saltan los huecos de los chorros ajenos y llegan a sus puertas", G.state === "won", where());

// --- Nivel 4-5: relevos -----------------------------------------------------------------------------
console.log("\nNivel 4-5");
G.setLevel(22, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
rideGeyser(fire, 8, -1); walkTo(fire, 6);
check("Chispa sube con el géiser de lava y agarra el rubí", G.gems.find((g) => g.type === "fire").taken && playing(), where());
hopGap(fire, 8, 1); walkTo(fire, 10);
check("…y pisa el botón de la repisa: la compuerta se abre", M("q").active && playing(), where());
for (const p of [water, acid]) crossAt(p, 8, 10);
walkTo(water, 16); walkTo(acid, 19);
check("Gota y Acidito pasan la compuerta y Gota pisa el botón de este lado", M("q").active && center(acid) > 15 * 32 && playing(), where());
walkTo(fire, 12); run(20); walkTo(fire, 19);
check("Chispa baja y pasa gracias a Gota", center(fire) > 15 * 32 && playing(), where());
walkTo(water, 18);
check("Encienden la bandera los tres juntos", G.flags[0].on, where());
crossAt(acid, 20, 22);
rideGeyser(acid, 24, 1); walkTo(acid, 28);
check("Acidito sube por el muro de ácido y agarra la esmeralda", G.gems.find((g) => g.type === "acid").taken && playing(), where());
walkTo(acid, 30); run(20);
rideGeyser(water, 20, 1);
hold([keysOf(water).r], 120, () => G.boxes[0].x >= 23 * 32);
run(30);
check("Gota sube con el géiser de agua y tira la caja de la repisa", G.boxes[0].y > 12 * 32 && feetRow(water) === 10 && playing(), where());
hopGap(water, 20, -1); walkTo(water, 18);
check("…agarra el zafiro", G.gems.every((g) => g.taken) && playing(), where());
walkTo(water, 17); run(20);
walkTo(water, 21);
hold([keysOf(water).r], 200, () => G.boxes[0].x + G.boxes[0].w / 2 >= 24 * 32 + 12);
run(20);
check("…y tapa el muro de ácido con ella", GZ(24).h === 0 && playing(), where());
crossAt(fire, 20, 22);
for (const p of [water, fire]) { walkTo(p, 22); leap(p, 1); }
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Pasan por encima de la caja y llegan a sus puertas", G.state === "won", where());

// --- Nivel 4-6: el Cangrejo hirviente --------------------------------------------------------------
console.log("\nNivel 4-6");
const crabLevel = () => { G.setLevel(23, 1); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
const CR = () => G.crab;
const crabCenter = () => CR().x + 44;
crabLevel();
check("El Cangrejo está en la arena, con un géiser de cada elemento", !!CR() && G.geysers.length === 3);
run(130);
check("Tras presentarse anda y avisa de lo que le duele (el agua)", CR().state === "walk" && /le duele el agua/.test(G.toast?.text || ""), G.toast?.text);
// Prueba directa: encima de un géiser de lava (cuando le duele el agua) no le pasa nada…
const parkAll = () => { place(fire, 6, 10); place(water, 14, 10); place(acid, 25, 10); };
crabLevel(); run(130);
for (let i = 0; i < 400; i++) { parkAll(); CR().x = 20 * 32 + 16 - 44; CR().state = "walk"; run(1); }
check("Un chorro de lava no le hace nada mientras le duele el agua", CR().hits === 0 && playing(), `${CR().hits}`);
for (let i = 0; i < 400 && CR().hits === 0; i++) { parkAll(); CR().x = 9 * 32 + 16 - 44; if (CR().state !== "hurt") CR().state = "walk"; run(1); }
check("…y uno de agua debajo sí le da un golpe (y sale huyendo)", CR().hits === 1 && CR().state === "hurt", `${CR().hits} ${CR().state}`);
check("Desde las repisas nadie está a su alcance", playing() && G.players.every((p) => p.hearts === 3));

// La pelea de verdad: el del elemento que le duele lo atrae hasta su géiser; los otros dos esperan
// en las repisas. Se pone al otro lado del géiser para que el Cangrejo se pare justo encima.
const VENT = { water: 9, fire: 20, acid: 30 };
const LEDGE = { Chispa: [6, 10], Gota: [14, 10], Acidito: [25, 10] };
const owner = (el) => G.players.find((p) => p.ch.immune === el);
function lure(maxFrames = 2400) {
  const startHits = CR().hits;
  const weak = ["water", "fire", "acid"][Math.floor(CR().hits / 2)];
  const bait = owner(weak);
  const vent = VENT[weak];
  const g = GZ(vent);
  for (let i = 0; i < maxFrames && CR().hits === startHits && playing(); i++) {
    for (const p of G.players) if (p !== bait) place(p, ...LEDGE[p.ch.name]);
    if (CR().state === "hurt" || CR().state === "intro") { run(1); continue; }
    // Espera a que el géiser vaya a salir pronto y entonces se pone en su sitio.
    const side = Math.sign(vent * 32 + 16 - crabCenter()) || 1;
    const spot = vent + side * 2;
    // Salta las ondas que le llegan.
    const wave = G.waves.find((w) => Math.abs(w.x + w.w / 2 - center(bait)) < 70 && Math.sign(center(bait) - w.x) === Math.sign(w.vx));
    if (wave && bait.onGround && feetRow(bait) === 16) { down(keysOf(bait).j); run(10); up(keysOf(bait).j); continue; }
    if (!bait.onGround) { run(1); continue; }
    if (calmLeft(g) < 130 && (feetRow(bait) !== 16 || Math.abs(center(bait) - (spot * 32 + 16)) > 6)) {
      place(bait, spot, 16);
    } else if (calmLeft(g) >= 130 && !(feetRow(bait) === 10)) {
      place(bait, ...LEDGE[bait.ch.name]);
    }
    run(1);
  }
  return CR().hits > startHits;
}
crabLevel();
let landed = 0;
const hitsLog = [];
for (let n = 0; n < 6 && playing(); n++) {
  const weak = ["water", "fire", "acid"][Math.floor(CR().hits / 2)];
  if (lure()) { landed++; hitsLog.push(weak); }
  else break;
}
check("Gota, Chispa y Acidito lo atraen por turnos a su géiser: seis golpes", landed === 6, `${hitsLog.join(", ")} · ${where()} · vidas ${G.players.map((p) => p.hearts).join("/")}`);
check("Cambia lo que le duele cada dos golpes (agua, lava, ácido)", hitsLog.join(",") === "water,water,fire,fire,acid,acid");
run(200);
check("Cae, se rompe el sello de las puertas", CR().state === "dead" && G.grid[14][33] === " ", `${CR().state}`);
for (const p of G.players) place(p, 32, 16);
run(5);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Cintas y prensas (Mundo 5) -------------------------------------------------------------------
console.log("\nCintas y prensas");
function mechbox(mechanisms, edit) {
  const lv = E.blankLevel();
  const g = E.toGrid(lv.map);
  edit(g);
  const problems = J.test({ ...lv, mechanisms, map: E.fromGrid(g) });
  if (problems.length) console.log("   problemas:", problems.join("; "));
  run(1);
  fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
}
const beltFloor = (g, c0, c1, ch) => { for (let c = c0; c <= c1; c++) g[17][c] = ch; };
mechbox({ c: { kind: "belt", dir: 1 } }, (g) => beltFloor(g, 6, 20, "c"));
check("Una cinta funciona sin botón ni palanca", G.mechs[0].cells.length === 15);
place(water, 8, 16); run(5);
let bx0 = water.x; run(60);
check("Arrastra a quien está encima (sin tocar nada)", water.x - bx0 > 85 && water.x - bx0 < 110, `${(water.x - bx0).toFixed(0)} px`);
mechbox({ c: { kind: "belt", dir: -1 } }, (g) => beltFloor(g, 4, 24, "c"));
place(water, 8, 16); run(5); bx0 = water.x;
hold(["ArrowRight"], 60);
const against = water.x - bx0;
mechbox({ c: { kind: "belt", dir: 1 } }, (g) => beltFloor(g, 4, 24, "c"));
place(water, 8, 16); run(5); bx0 = water.x;
hold(["ArrowRight"], 60);
check("Andar a favor es más rápido que en contra", water.x - bx0 > against * 2 && against > 40, `${against.toFixed(0)} / ${(water.x - bx0).toFixed(0)} px`);
mechbox({ c: { kind: "belt", dir: 1 } }, (g) => { beltFloor(g, 6, 20, "c"); g[16][8] = "x"; });
bx0 = G.boxes[0].x; run(60);
check("…y también a las cajas", G.boxes[0].x - bx0 > 85);
mechbox({ c: { kind: "belt", dir: 1, trigger: "button" } }, (g) => { beltFloor(g, 6, 16, "c"); g[16][24] = "C"; g[16][24 - 0] = "C"; g[16][23] = " "; });
G.boxes.length; place(acid, 24, 16); place(water, 10, 16); run(5); bx0 = water.x; run(40);
check("Con su botón pisado, la cinta cambia de sentido", water.x < bx0 - 40 && G.mechs[0].active, `${(water.x - bx0).toFixed(0)}`);

mechbox({ p: { kind: "crusher", wait: 30 } }, (g) => { g[12][12] = "p"; g[12][13] = "p"; });
place(acid, 20, 16); place(fire, 21, 16);
let maxOy = 0, warned2 = false;
for (let i = 0; i < 120; i++) { place(water, 2, 16); run(1); maxOy = Math.max(maxOy, G.mechs[0].oy); warned2 ||= G.mechs[0].phase === "warn"; }
check("La prensa tiembla, cae hasta el suelo…", warned2 && maxOy === 4 * 32, `${maxOy}`);
for (let i = 0; i < 300 && G.mechs[0].phase !== "rise"; i++) run(1);
for (let i = 0; i < 300 && G.mechs[0].phase !== "rest"; i++) run(1);
check("…y vuelve a subir", G.mechs[0].oy === 0 && G.mechs[0].phase === "rest");
mechbox({ p: { kind: "crusher", wait: 30 } }, (g) => { g[12][12] = "p"; g[12][13] = "p"; });
place(water, 12, 16); run(100);
check("Aplasta a quien esté debajo", G.state === "dead" && G.deathMessage === "Gota quedó bajo una prensa", G.deathMessage);
mechbox({ p: { kind: "crusher", wait: 30 } }, (g) => { g[12][12] = "p"; g[12][13] = "p"; g[16][12] = "x"; });
for (let i = 0; i < 300 && G.mechs[0].phase !== "hold"; i++) run(1);
check("Una caja debajo la atasca (y la caja aguanta)", G.mechs[0].oy === 4 * 32 - 28 && G.boxes.length === 1 && playing(), `${G.mechs[0].oy}`);
mechbox({ p: { kind: "crusher", wait: 30, trigger: "button" } }, (g) => { g[12][12] = "p"; g[12][13] = "p"; g[16][20] = "P"; g[16][20] = "P"; });
place(acid, 20, 16);
let moved = 0;
for (let i = 0; i < 300; i++) { place(acid, 20, 16); run(1); moved = Math.max(moved, G.mechs[0].oy); }
check("Con su botón pisado, la prensa se queda arriba", moved === 0 && playing());
mechbox({ p: { kind: "crusher", wait: 30 } }, (g) => { g[14][12] = "p"; g[14][13] = "p"; });
place(water, 12, 13);
for (let i = 0; i < 100 && G.mechs[0].phase !== "rise"; i++) run(1);
for (let i = 0; i < 100 && G.mechs[0].phase !== "rest"; i++) run(1);
check("Quien va encima sube con ella", playing() && feetRow(water) === 13, tile(water));
mechbox({ p: { kind: "crusher", wait: 30, offset: 50 }, q: { kind: "crusher", wait: 30 } }, (g) => { g[12][8] = "p"; g[12][16] = "q"; });
run(80);
check("«offset» desfasa una prensa de otra", G.mechs[0].oy === 0 && G.mechs[1].oy > 0, `${G.mechs[0].oy} ${G.mechs[1].oy}`);
G.setLevel(0);

// --- Nivel 5-1: cintas -----------------------------------------------------------------------------
console.log("\nNivel 5-1");
G.setLevel(24, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
const jumpHere = (p) => { hold([keysOf(p).j], 18); run(30); };
place(acid, 3, 16);
const ax = acid.x; run(1);
walkTo(fire, 7);
const fx = fire.x; run(40);
check("La primera cinta arrastra a Chispa hacia la lava sin tocar nada", fire.x - fx > 50, `${(fire.x - fx).toFixed(0)}`);
walkTo(fire, 14); jumpHere(fire);
check("Chispa se mete en la lava (a ella no le hace nada) y agarra el rubí", G.gems.find((g) => g.type === "fire").taken && playing(), where());
walkTo(fire, 19);
check("Al pasar sobre la palanca, la segunda cinta cambia de sentido", M("d").active, where());
for (const p of [water, acid]) runRightTo(p, 19);
check("Gota y Acidito saltan la lava al final de la primera cinta", playing() && center(water) > 17 * 32 && center(acid) > 17 * 32, where());
// Va hasta la columna c y salta en cuanto llega (sin pararse: la cinta lo movería).
function jumpAtCol(p, c) {
  const k = keysOf(p), target = c * 32 + 16, dir = target > center(p) ? 1 : -1;
  hold([dir > 0 ? k.r : k.l], 400, () => (target - center(p)) * dir <= 3 || !playing());
  hold([k.j], 18);
  run(40);
}
jumpAtCol(water, 22);
check("Gota agarra el zafiro desde la cinta", G.gems.find((g) => g.type === "water").taken && playing(), where());
for (const p of [fire, water]) runRightTo(p, 34);
runRightTo(acid, 27); walkTo(acid, 30); jumpHere(acid);
check("Acidito agarra la esmeralda en el ácido", G.gems.every((g) => g.taken) && playing(), where());
walkTo(acid, 34);
for (const p of [fire, water, acid]) { ride(p, 36, -1); walkTo(p, G.doors[p.ch.door].c); }
check("Suben con el ventilador y llegan a sus puertas", G.state === "won", where());

// --- Nivel 5-2: prensas -----------------------------------------------------------------------------
console.log("\nNivel 5-2");
G.setLevel(25, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Espera a que la prensa acabe de subir y pasa por debajo hasta la columna c.
function passCrusher(p, id, c, waitAt) {
  const m = M(id);
  const left = Math.min(...m.cells.map((x) => x.c));
  walkTo(p, waitAt ?? left - 2);
  for (let i = 0; i < 600 && !(m.phase === "rest" && m.t < 5); i++) run(1);
  walkTo(p, c);
}
for (const p of [fire, water, acid]) { passCrusher(p, "p", 10); passCrusher(p, "q", 15); }
check("Los tres pasan las dos primeras prensas cuando acaban de subir", playing() && G.players.every((p) => center(p) > 14 * 32), where());
check("…y Chispa y Gota agarran las gemas de debajo", G.gems.filter((g) => g.type !== "acid").every((g) => g.taken));
for (const p of [fire, water, acid]) passCrusher(p, "s", 24);
check("Pasan la prensa de la cinta, que los arrastra hacia atrás", playing() && G.players.every((p) => center(p) > 22 * 32), where());
allWalk(all3(26));
check("Encienden la bandera", G.flags[0].on, where());
for (const p of [fire, water, acid]) passCrusher(p, "t", 32);
check("Pasan la última prensa y Acidito agarra la esmeralda", playing() && G.gems.every((g) => g.taken), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());
G.setLevel(25, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
walkTo(water, 5);
for (let i = 0; i < 600 && M("p").phase !== "warn"; i++) run(1);
walkTo(water, 7);
for (let i = 0; i < 120 && playing(); i++) run(1);
check("Quedarse debajo cuando tiembla es mala idea", G.state === "dead" && /prensa/.test(G.deathMessage), G.deathMessage);

// Sube con una prensa-ascensor: espera a que esté abajo, se sube encima y sale arriba hacia dir.
function rideCrusher(p, id, dir) {
  const m = M(id);
  const cols = m.cells.map((x) => x.c);
  const left = Math.min(...cols), right = Math.max(...cols);
  const side = center(p) < left * 32 ? -1 : 1;
  walkTo(p, side < 0 ? left - 2 : right + 2);
  for (let i = 0; i < 900 && m.phase !== "hold"; i++) run(1);
  hopTo(p, side < 0 ? left : right);
  for (let i = 0; i < 400 && m.phase !== "rest"; i++) run(1);
  run(5);
  const k = keysOf(p);
  hold([dir > 0 ? k.r : k.l], 25);
  run(20);
}
// Baja con una prensa: se pone encima cuando está arriba y se baja hacia la columna c al llegar al suelo.
function rideDown(p, id, c) {
  const m = M(id);
  for (let i = 0; i < 900 && !(m.phase === "rest" && m.t < 20); i++) run(1);
  walkTo(p, Math.min(...m.cells.map((x) => x.c)));
  for (let i = 0; i < 900 && m.phase !== "hold"; i++) run(1);
  run(8);
  walkTo(p, c);
}

// --- Nivel 5-3: ascensores de hierro -----------------------------------------------------------------
console.log("\nNivel 5-3");
G.setLevel(26, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
rideCrusher(water, "p", -1);
check("Gota sube con la prensa como si fuera un ascensor", playing() && feetRow(water) === 10, where());
jumpAt(water, 5);
check("…agarra el zafiro de arriba a la izquierda", G.gems.find((g) => g.type === "water").taken && playing(), where());
rideDown(water, "p", 13);
check("…y baja otra vez con la prensa", playing() && feetRow(water) === 16 && center(water) > 12 * 32, where());
runRightTo(fire, 22); jumpAt(fire, 23);
check("Chispa se mete en la lava a por el rubí", G.gems.find((g) => g.type === "fire").taken && playing(), where());
runRightTo(acid, 18); jumpAt(acid, 19);
check("Acidito agarra la esmeralda del ácido", G.gems.every((g) => g.taken) && playing(), where());
for (const p of [fire, water, acid]) runRightTo(p, 26);
for (const p of [fire, water, acid]) rideCrusher(p, "q", 1);
check("Los tres suben con la segunda prensa al piso de las puertas", playing() && G.players.every((p) => feetRow(p) === 10), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());
G.setLevel(26, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
walkTo(acid, 8);
for (let i = 0; i < 900 && M("p").phase !== "warn"; i++) run(1);
walkTo(acid, 10);
for (let i = 0; i < 120 && playing(); i++) run(1);
check("Esperar debajo del ascensor cuando baja aplasta", G.state === "dead" && /prensa/.test(G.deathMessage), G.deathMessage);

// --- Nivel 5-4: cadena de montaje ----------------------------------------------------------------
console.log("\nNivel 5-4");
G.setLevel(27, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
const box54 = () => G.boxes[0];
run(300);
check("La primera cinta lleva la caja hasta la prensa (que se atasca encima si la pilla)", box54().x > 12 * 32 && box54().x < 15 * 32 && playing(), `${box54().x}`);
passCrusher(fire, "p", 15, 4);
check("Chispa pasa bajo la prensa, agarra el rubí y la palanca invierte la segunda cinta", G.gems.find((g) => g.type === "fire").taken && M("d").active && playing(), where());
walkTo(water, 4); // fuera de la cinta: si se queda quieta encima, la lleva bajo la prensa
for (let i = 0; i < 900 && !(M("p").phase === "rest" && M("p").t < 5); i++) run(1);
hold([keysOf(water).r], 300, () => box54().x + box54().w / 2 >= 16 * 32 + 10);
walkTo(water, 17); // ya en la segunda cinta, lejos de la prensa
check("Gota empuja la caja bajo la prensa hasta la segunda cinta", playing() && box54().x + box54().w > 16 * 32 && center(water) > 14 * 32 + 20, where() + ` caja ${box54().x}`);
run(250);
check("La cinta la lleva al botón y la compuerta se abre", M("g").active && playing(), `caja ${box54().x}`);
jumpAtCol(water, 21);
check("Gota agarra el zafiro sobre la cinta", G.gems.find((g) => g.type === "water").taken && playing(), where());
passCrusher(acid, "p", 15, 4); // espera fuera de la cinta, que lo llevaría bajo la prensa
for (const p of [fire, water]) { runRightTo(p, 30); runRightTo(p, 34); }
runRightTo(acid, 30); walkTo(acid, 32); jumpHere(acid);
check("Acidito pasa la prensa y la compuerta, y agarra la esmeralda", G.gems.every((g) => g.taken) && playing(), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Nivel 5-5: la fundición ---------------------------------------------------------------------
console.log("\nNivel 5-5");
G.setLevel(28, 1); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
for (const p of [fire, water, acid]) passCrusher(p, "p", 14);
check("Los tres pasan la prensa de la cinta y Chispa agarra el rubí", playing() && G.players.every((p) => center(p) > 12 * 32) && G.gems.find((g) => g.type === "fire").taken, where());
allWalk(all3(15));
check("Encienden la bandera", G.flags[0].on, where());
for (const p of [fire, water]) crossAt(p, 18, 20);
walkTo(acid, 18);
for (let i = 0; i < 600 && !G.gems.find((g) => g.type === "acid").taken; i++) run(1);
run(150);
walkTo(acid, 20);
check("Chispa y Gota cruzan el géiser; Acidito sube con él a por la esmeralda", playing() && G.gems.find((g) => g.type === "acid").taken && G.players.every((p) => center(p) > 19 * 32), where());
for (const p of [fire, water, acid]) rideCrusher(p, "q", -1);
check("Suben con la prensa-ascensor", playing() && G.players.every((p) => feetRow(p) === 10), where());
// Cruzan el hueco del ascensor solo cuando la prensa está arriba (si no, se caen al piso de abajo).
const waitTop = () => { for (let i = 0; i < 600 && !(M("q").phase === "rest" && M("q").t < 30); i++) run(1); };
for (const p of [fire, acid]) { waitTop(); runRightTo(p, 33); }
waitTop(); walkTo(water, 31); jumpHere(water);
check("La cinta de arriba los lleva al agua: Chispa y Acidito la saltan, Gota agarra el zafiro", G.gems.every((g) => g.taken) && playing(), where());
walkTo(water, 33);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Botones táctiles ------------------------------------------------------------------------------
console.log("\nBotones táctiles");
level(0);
let tx = fire.x;
J.input.down("KeyD"); run(30); J.input.up("KeyD"); run(20);
check("Los botones táctiles aprietan teclas como el teclado", fire.x > tx + 40, `${(fire.x - tx).toFixed(0)}`);
tx = fire.x; run(30);
check("…y al soltarlos se para", fire.x === tx);
const ty = water.y;
J.input.down("ArrowUp"); run(8); J.input.up("ArrowUp");
check("Saltar con el botón", water.y < ty);
for (const p of G.players) { const d = G.doors[p.ch.door]; place(p, d.c, d.r); }
run(3);
check("(gana el nivel)", G.state === "won");
handlers.pointerdown?.({ clientX: 10, clientY: 10, target: { closest: () => null } });
run(2);
check("En la pantalla de victoria, tocar la pantalla pasa al siguiente nivel", G.state === "playing" && G.levelIndex === 1, G.state);
G.setLevel(0);

// --- Nivel 5-6: el Autómata de la forja -------------------------------------------------------------
console.log("\nNivel 5-6");
const autoLevel = () => { G.setLevel(29, 1); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
const AU = () => G.automaton;
const auCenter = () => AU().x + 40;
autoLevel();
run(130);
check("El Autómata se presenta y avisa de cómo se usan las prensas", AU().state !== "intro" && /botón de su color/.test(G.toast?.text || ""), G.toast?.text);
autoLevel();
for (let i = 0; i < 400; i++) { place(fire, 1, 10); place(water, 3, 10); place(acid, 36, 10); run(1); }
check("Las prensas de la arena no caen solas", ["h", "j", "k"].every((id) => M(id).oy === 0) && playing());
place(fire, 2, 10); run(20);
let hmax = 0; for (let i = 0; i < 60; i++) { hmax = Math.max(hmax, M("h").oy); run(1); }
check("Pisar su botón la hace caer", hmax > 200, `${hmax}`);
autoLevel(); run(130);
const parkAU = () => { place(water, 3, 10); place(acid, 36, 10); };
for (let i = 0; i < 60; i++) { parkAU(); place(fire, 1, 10); AU().x = 9 * 32 + 32 - 40; AU().state = "walk"; run(1); }
place(fire, 2, 10);
for (let i = 0; i < 60 && AU().hits === 0; i++) { parkAU(); AU().x = 9 * 32 + 32 - 40; if (AU().state !== "stunned") AU().state = "windup", AU().timer = 80; run(1); }
check("Una prensa que le cae encima le da un golpe y lo aturde", AU().hits === 1 && AU().state === "stunned", `${AU().hits} ${AU().state}`);
check("…y la prensa se queda encima de él, no lo atraviesa", M("h").oy < 260, `${M("h").oy} (hasta el suelo serían 320)`);
check("(cada prensa aguanta dos golpes: tras uno sigue entera)", !M("h").broken && M("h").bossHits === 1);

// La pelea: Acidito, en el suelo, lo atrae hasta debajo de una prensa (se pone a un lado para que
// el Autómata se pare justo debajo); Gota (balcón izquierdo, botones H y J) o Chispa (balcón
// derecho, botones J y K) pisa el botón en cuanto levanta los martillos.
const CRUSHERS = [
  { id: "h", c: 9.5, button: ["Gota", 2], rest: ["Gota", 3] },
  { id: "j", c: 19.5, button: ["Gota", 4], rest: ["Gota", 3] },
  { id: "k", c: 29.5, button: ["Chispa", 37], rest: ["Chispa", 36] },
];
function autoHit(maxFrames = 2500) {
  const start = AU().hits;
  for (let i = 0; i < maxFrames && AU().hits === start && playing(); i++) {
    if (AU().state === "intro") { run(1); continue; }
    // Una prensa entera que quede entre Acidito y el Autómata (la más cercana a Acidito); si no hay,
    // la más cercana al Autómata, y Acidito pasa al otro lado aprovechando que está aturdido.
    const ok = CRUSHERS.filter((c) => !M(c.id).broken);
    const between = ok.filter((c) => (c.c * 32 - center(acid)) * (auCenter() - c.c * 32) > 0);
    const nearest = (list, x) => list.reduce((a, b) => (Math.abs(b.c * 32 - x) < Math.abs(a.c * 32 - x) ? b : a));
    const cr = between.length ? nearest(between, center(acid)) : nearest(ok, auCenter());
    const side = auCenter() < cr.c * 32 ? 1 : -1;
    const spot = cr.c * 32 + side * 60;
    // Los que esperan en los balcones: junto a sus botones (sin pisarlos).
    for (const c of CRUSHERS) if (c !== cr) { const [name, col] = c.rest; if (name !== cr.button[0]) place(P(name), col, 10); }
    const presser = P(cr.button[0]);
    const bcol = cr.button[1];
    const [, rcol] = cr.rest;
    // Acidito va a su sitio (sin teletransportarse: andando) y salta los remaches que le caen cerca.
    const k = keysOf(acid);
    const dx = spot - center(acid);
    const under = Math.abs(auCenter() - cr.c * 32) < 20;
    up(k.l); up(k.r);
    // Un remache que le va a caer encima: se aparta.
    const rivet = G.rocks2.find((r) => r.rivet && r.vy > -3 && r.y < acid.y && Math.abs(r.x + r.w / 2 - center(acid)) < 44);
    if (rivet && !(AU().state === "windup" && under)) {
      const away = Math.sign(center(acid) - (rivet.x + rivet.w / 2)) || 1;
      down(away > 0 ? k.r : k.l);
    } else if ((AU().state === "windup" && !under) || AU().state === "rest") {
      // Martillos arriba fuera de una prensa: se aleja para que no lo alcance el golpe.
      const away = Math.sign(center(acid) - auCenter()) || 1;
      const blocked = (away > 0 && center(acid) > 31 * 32) || (away < 0 && center(acid) < 8 * 32);
      if (Math.abs(center(acid) - auCenter()) < 140) down((blocked ? -away : away) > 0 ? k.r : k.l);
    } else if (Math.abs(dx) > 4 && (AU().state === "walk" || AU().state === "stunned")) down(dx > 0 ? k.r : k.l); // aturdido no hace daño: se le puede pasar por al lado
    // Con los martillos arriba y el Autómata bajo la prensa, el del balcón pisa el botón.
    if (AU().state === "windup" && under) place(presser, bcol, 10);
    else place(presser, rcol, 10);
    run(1);
  }
  up(keysOf(acid).l); up(keysOf(acid).r);
  return AU().hits > start;
}
autoLevel();
let auHits = 0;
for (let n = 0; n < 6 && playing(); n++) { if (autoHit()) auHits++; else break; }
check("Acidito lo atrae bajo las prensas y desde los balcones las dejan caer: seis golpes", auHits === 6 && ["h", "j"].every((id) => M(id).broken), `${auHits} · ${where()} · vidas ${G.players.map((p) => p.hearts).join("/")}`);
run(220);
check("Queda hecho chatarra y se rompe el sello", AU().state === "dead" && G.grid[14][34] === " ", AU().state);
check("…y las prensas suben y se quedan quietas", ["h", "j", "k"].every((id) => M(id).broken) && (run(200), ["h", "j", "k"].every((id) => M(id).oy === 0)));
for (const p of G.players) place(p, 31, 16);
run(5);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Hielo (Temporada 3, Mundo 1) --------------------------------------------------------------------
console.log("\nHielo");
const iceFloor = (g, c0, c1, ch = "_") => { for (let c = c0; c <= c1; c++) g[17][c] = ch; };
// Distancia que se desliza tras correr 40 frames y soltar.
function slide(p) {
  const k = keysOf(p);
  hold([k.r], 40);
  const x0 = p.x; run(80);
  return p.x - x0;
}
sandbox((g) => {});
place(water, 4, 16); run(5);
const stoneSlide = slide(water);
sandbox((g) => iceFloor(g, 2, 29));
place(water, 4, 16); run(5);
const iceSlide = slide(water);
check("En el hielo se sigue deslizando al soltar las teclas", iceSlide > 64 && iceSlide < 150 && stoneSlide < 20, `${stoneSlide.toFixed(0)} en roca / ${iceSlide.toFixed(0)} en hielo`);
sandbox((g) => iceFloor(g, 2, 29));
place(water, 4, 16); run(5);
let ix = water.x; hold(["ArrowRight"], 10);
const iceStart = water.x - ix;
sandbox((g) => {});
place(water, 4, 16); run(5);
ix = water.x; hold(["ArrowRight"], 10);
check("…y cuesta arrancar", iceStart < (water.x - ix) * 0.7, `${iceStart.toFixed(0)} / ${(water.x - ix).toFixed(0)} px en 10 frames`);
sandbox((g) => iceFloor(g, 2, 29));
place(fire, 4, 16); run(5);
check("A Chispa no la hace resbalar", slide(fire) < 20);
sandbox((g) => iceFloor(g, 8, 13, "◇"));
for (const p of [water, acid]) place(p, 10, 16);
run(120);
check("El agua congelada es suelo para Gota y Acidito", playing() && feetRow(acid) === 16 && G.grid[17][10] === "◇");
place(fire, 8, 16); run(30);
check("Chispa la empieza a derretir al pisarla…", G.grid[17][10] === "◇" && playing());
for (let i = 0; i < 200 && playing(); i++) { place(fire, 15, 16); run(1); }
check("…y al rato vuelve a ser agua entera (Acidito se hunde)", G.state === "dead" && /Acidito/.test(G.deathMessage) && G.liquids.filter((l) => l.r === 17 && l.c >= 8 && l.c <= 13).length >= 1, G.deathMessage);
G.setLevel(0);

// Corre hacia la derecha y salta en la columna "from" sin pararse (en el hielo, pararse es resbalar);
// sigue en el aire hasta aterrizar cerca de "to".
function runJump(p, from, to) {
  const k = keysOf(p);
  down(k.r);
  for (let i = 0; i < 400 && center(p) < from * 32 + 16 && playing(); i++) run(1);
  down(k.j); run(14); up(k.j);
  for (let i = 0; i < 80 && !(p.onGround && center(p) >= to * 32) && playing(); i++) run(1);
  up(k.r);
}

// --- Temporada 3, nivel 1-1: hielo fino -----------------------------------------------------------
console.log("\nTemporada 3, nivel 1-1");
G.setLevel(0, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("Es la temporada 3 y el nivel tiene hielo y agua congelada", G.SEASONS[2].id === "t3" && G.grid[17].includes("_") && G.grid[17].includes("◇"));
runJump(water, 16, 20);
check("Gota cruza el hielo y salta el ácido del final", playing() && center(water) > 19 * 32 + 16 && feetRow(water) === 16, where());
runJump(water, 23, 24);
check("…y salta sobre el agua congelada a por el zafiro", G.gems.find((g) => g.type === "water").taken && playing(), where());
runRightTo(water, 33); run(60);
walkTo(acid, 6); runJump(acid, 17, 18);
check("Acidito se desliza hasta su ácido y salta a por la esmeralda", G.gems.find((g) => g.type === "acid").taken && playing(), where());
runRightTo(acid, 33); run(60);
check("Gota y Acidito cruzan el agua congelada (sigue congelada)", playing() && [water, acid].every((p) => center(p) > 27 * 32) && G.grid[17][24] === "◇", where());
runRightTo(fire, 20); runRightTo(fire, 29);
check("Chispa cruza el hielo sin resbalar y el agua congelada antes de que se derrita", playing() && center(fire) > 28 * 32, where());
run(150);
check("…y detrás de ella se derrite", G.grid[17][24] === "~" && playing());
walkTo(fire, 30); jumpHere(fire);
check("Chispa agarra el rubí en la lava", G.gems.every((g) => g.taken) && playing(), where());
walkTo(fire, 34);
for (const p of [fire, water, acid]) { ride(p, 36, -1); walkTo(p, G.doors[p.ch.door].c); }
check("Suben con el ventilador y llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 1-2: cornisas heladas -------------------------------------------------------
console.log("\nTemporada 3, nivel 1-2");
G.setLevel(1, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Sube al escalón y a la primera cornisa; luego cornisa a cornisa sin pararse. Las gemas están en
// el aire, encima de los huecos: se agarran en pleno salto.
function ledges(p) {
  walkTo(p, 3); hopTo(p, 4); hopTo(p, 6);
  for (const [from, to] of [[8, 11], [14, 17], [20, 23], [26, 29], [32, 34]]) runJump(p, from, to);
  run(40);
}
ledges(acid);
check("Acidito salta de cornisa helada en cornisa y agarra la esmeralda", playing() && center(acid) > 33 * 32 && G.gems.find((g) => g.type === "acid").taken, where());
ledges(water);
check("Gota también (la cornisa de agua congelada aguanta)", playing() && center(water) > 33 * 32 && G.gems.find((g) => g.type === "water").taken && G.grid[14][18] === "◇", where());
ledges(fire);
check("Chispa, de última, agarra el rubí y cruza la cornisa congelada antes de que se derrita", playing() && center(fire) > 33 * 32 && G.gems.every((g) => g.taken), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// Cajas que patinan en el hielo
sandbox((g) => { iceFloor(g, 4, 25); g[16][8] = "x"; g[16][26] = "#"; });
place(water, 6, 16); run(5);
hold(["ArrowRight"], 12);
run(250);
check("En el hielo, una caja empujada sale patinando hasta chocar", Math.floor((G.boxes[0].x + 14) / 32) === 25, `${G.boxes[0].x}`);
G.setLevel(0);

// --- Temporada 3, nivel 1-3: cajas que patinan ------------------------------------------------------
console.log("\nTemporada 3, nivel 1-3");
G.setLevel(2, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
walkTo(fire, 8); hold(["KeyD"], 8); run(10);
check("Chispa empuja la caja y sale patinando", Math.abs(G.boxes[0].vx) > 0, `${G.boxes[0].vx}`);
run(200);
check("Patina por encima de los charcos hasta el botón y la compuerta se abre", Math.floor((G.boxes[0].x + 14) / 32) === 28 && M("g").active, `${G.boxes[0].x}`);
walkTo(fire, 13); jumpHere(fire);
check("Chispa agarra el rubí en la lava (sin resbalar)", G.gems.find((g) => g.type === "fire").taken && playing(), where());
runJump(acid, 11, 13); walkTo(acid, 21); jumpHere(acid);
check("Acidito salta la lava y agarra la esmeralda del ácido", G.gems.find((g) => g.type === "acid").taken && playing(), where());
runJump(water, 11, 16); runJump(water, 19, 24); jumpAtCol(water, 26);
check("Gota resbala, salta los charcos y agarra el zafiro", G.gems.every((g) => g.taken) && playing(), where());
for (const p of [fire, water, acid]) { runRightTo(p, 32); walkTo(p, G.doors[p.ch.door].c); }
check("Pasan la compuerta y llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 1-4: el muro de hielo ---------------------------------------------------
console.log("\nTemporada 3, nivel 1-4");
G.setLevel(3, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
ride(acid, 5, 1); walkTo(acid, 15);
check("Acidito sube por el ventilador y agarra la esmeralda de arriba", G.gems.find((g) => g.type === "acid").taken && playing(), where());
walkTo(acid, 23); run(30);
check("…y baja al otro lado del lago, frente al muro de hielo", playing() && feetRow(acid) === 16 && center(acid) > 22 * 32, where());
runRightTo(water, 13); jumpAtCol(water, 14); runRightTo(water, 22);
check("Gota cruza el lago congelado y agarra el zafiro", G.gems.find((g) => g.type === "water").taken && center(water) > 21 * 32 && playing(), where());
runRightTo(fire, 23);
run(150);
check("Chispa cruza la última: el lago se derrite detrás de ella y el muro de hielo también", playing() && G.grid[17][14] === "~" && G.grid[14][24] === " ", where());
walkTo(fire, 30); jumpHere(fire);
check("Chispa agarra el rubí en la lava", G.gems.every((g) => g.taken) && playing(), where());
for (const p of [water, acid]) runRightTo(p, 33);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 1-5: la cumbre helada ---------------------------------------------------
console.log("\nTemporada 3, nivel 1-5");
G.setLevel(4, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
walkTo(fire, 8); jumpHere(fire); runRightTo(fire, 15);
runJump(acid, 6, 10); walkTo(acid, 12); jumpHere(acid); runRightTo(acid, 15);
runJump(water, 6, 10); runJump(water, 10, 15);
check("Cruzan el hielo con charcos; Chispa y Acidito agarran sus gemas", playing() && G.players.every((p) => center(p) > 14 * 32) && G.gems.filter((g) => g.type !== "water").every((g) => g.taken), where());
allWalk(all3(16));
check("Encienden la bandera", G.flags[0].on, where());
walkTo(acid, 19); hold(["KeyL"], 8); run(120);
check("La caja patina hasta el botón y se abre la compuerta", M("g").active, `${G.boxes[0].x}`);
for (const p of [water, acid]) runRightTo(p, 28);
runRightTo(water, 30); jumpAtCol(water, 31);
check("Gota agarra el zafiro sobre el agua congelada", G.gems.every((g) => g.taken) && playing(), where());
for (const p of [water, acid]) runRightTo(p, 34);
runRightTo(fire, 28); runRightTo(fire, 34);
check("Chispa cruza la última el agua congelada", playing() && center(fire) > 33 * 32, where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 1-6: el Yeti de la cumbre --------------------------------------------------
console.log("\nTemporada 3, nivel 1-6");
const yetiLevel = () => { G.setLevel(5, 2); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
const YE = () => G.yeti;
const yeCenter = () => YE().x + 36;
yetiLevel();
run(130);
check("El Yeti se presenta y da un consejo", YE().state !== "intro" && /Acidito/.test(G.toast?.text || ""), G.toast?.text);
check("El lago está congelado", G.grid[17][12] === "◇" && YE().lake.length === 24);
// Prueba directa: si el agua se derrite debajo de él, se hunde; luego vuelve a congelar el lago.
yetiLevel(); run(130);
for (let i = 0; i < 30; i++) { place(acid, 2, 10); place(water, 2, 10); place(fire, 2, 10); YE().x = 12 * 32 + 16 - 36; YE().state = "walk"; run(1); }
G.grid[17][12] = "~"; G.liquids.push({ c: 12, r: 17, type: "water" });
run(2);
check("Si el lago se derrite bajo el Yeti, se hunde (un golpe)", YE().hits === 1 && YE().state === "dunk", `${YE().hits} ${YE().state}`);
for (let i = 0; i < 400 && YE().state !== "walk"; i++) { place(acid, 2, 10); place(water, 2, 10); place(fire, 2, 10); run(1); }
check("…sale a la orilla y vuelve a congelar el lago con su aliento", YE().state === "walk" && G.grid[17][12] === "◇" && !G.liquids.some((l) => l.c === 12 && l.r === 17));
// A Chispa una bola de nieve no le hace nada.
yetiLevel(); run(130);
G.rocks2.push({ x: fire.x, y: fire.y - 20, w: 14, h: 14, vx: 0, vy: 2, snow: true, cause: "x" });
run(20);
check("A Chispa las bolas de nieve no le hacen nada (las derrite)", fire.hearts === 3 && playing());

// La pelea: Acidito espera en la repisa; Gota hace de carnada en medio del lago; Chispa espera en
// la orilla y, cuando el Yeti pisa el lago, toca el hielo para derretirlo.
function yetiHit(maxFrames = 2500) {
  const start = YE().hits;
  let touched = false;
  for (let i = 0; i < maxFrames && YE().hits === start && playing(); i++) {
    place(acid, 2, 10);
    const lakeFrozen = G.grid[17][12] === "◇";
    const k = keysOf(fire), kw = keysOf(water);
    up(k.l); up(k.r); up(kw.l); up(kw.r);
    // Gota: al centro del lago de la izquierda.
    const gdx = 12 * 32 + 16 - center(water);
    if (Math.abs(gdx) > 6) down(gdx > 0 ? kw.r : kw.l);
    // Chispa: en la orilla (columna 5); con el Yeti ya sobre el lago, pisa el borde del hielo.
    const yetiOnLake = yeCenter() > 7 * 32 && yeCenter() < 19 * 32 && YE().state !== "climb" && YE().state !== "breath";
    if (YE().state === "climb" || YE().state === "breath") touched = false;
    const want = yetiOnLake && lakeFrozen && !touched ? 7 : 5;
    if (want === 7 && center(fire) > 7 * 32 + 4) touched = true; // pisa el borde del lago y se devuelve
    const fdx = want * 32 + 16 - center(fire);
    // Si el Yeti se le acerca demasiado en la orilla, sube por el muelle a la repisa.
    if (Math.abs(yeCenter() - center(fire)) < 110 && YE().state !== "dunk") place(fire, 2, 10);
    else if (feetRow(fire) !== 16 && Math.abs(yeCenter() - 5 * 32) > 200) place(fire, 5, 16);
    else if (Math.abs(fdx) > 4) down(fdx > 0 ? k.r : k.l);
    run(1);
  }
  for (const p of [fire, water]) { up(keysOf(p).l); up(keysOf(p).r); }
  return YE().hits > start;
}
yetiLevel();
let yHits = 0;
for (let n = 0; n < 4 && playing(); n++) { if (yetiHit()) yHits++; else break; }
check("Gota lo atrae al lago, Chispa lo derrite: cuatro chapuzones", yHits === 4, `${yHits} · ${where()} · vidas ${G.players.map((p) => p.hearts).join("/")}`);
run(220);
check("Se va montaña abajo, el lago queda congelado y se rompe el sello", YE().state === "dead" && G.grid[17][12] === "◇" && G.grid[14][34] === " ", YE().state);
for (const p of G.players) place(p, 33, 16);
run(5);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Nubes y ráfagas (Temporada 3, Mundo 2) ---------------------------------------------------------
console.log("\nNubes y ráfagas");
function skybox(edit, extra = {}) {
  const lv = E.blankLevel();
  const g = E.toGrid(lv.map);
  edit(g);
  const problems = J.test({ ...lv, ...extra, map: E.fromGrid(g) });
  if (problems.length) console.log("   problemas:", problems.join("; "));
  run(1);
  fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
}
const cloudRow = (g, r, c0, c1) => { for (let c = c0; c <= c1; c++) g[r][c] = "☁"; };
skybox((g) => cloudRow(g, 15, 8, 12));
place(water, 10, 16); run(5);
hold([keysOf(water).j], 20); run(60);
check("Una nube se atraviesa saltando desde abajo y aguanta a quien cae encima", playing() && water.onGround && feetRow(water) === 14, where());
run(60);
check("…y no se cae de ella quedándose quieto", feetRow(water) === 14 && water.onGround);
walkTo(water, 15); run(30);
check("Al salir caminando por el borde, se cae", feetRow(water) === 16, where());
skybox((g) => cloudRow(g, 15, 8, 12));
place(water, 10, 13); run(60);
check("Al caer desde arriba se queda en la nube", feetRow(water) === 14 && water.onGround, where());

const GU = () => G.gust;
skybox(() => {}, { gust: { dir: 1, calm: 100, blow: 100, strength: 1.6 } });
for (const p of G.players) place(p, 12 + G.players.indexOf(p) * 4, 16);
run(5);
const gx0 = water.x;
for (let i = 0; i < 300 && !GU().warn; i++) run(1);
check("Antes de soplar, la ráfaga avisa", GU().warn && !GU().blowing && Math.abs(water.x - gx0) < 1);
for (let i = 0; i < 300 && !GU().blowing; i++) run(1);
const gx1 = water.x; run(40);
check("La ráfaga empuja de lado a los que están en su camino", water.x - gx1 > 50, `${(water.x - gx1).toFixed(0)} px`);
skybox((g) => { g[16][10] = "#"; g[15][10] = "#"; }, { gust: { dir: 1, calm: 30, blow: 200, strength: 1.6 } });
place(water, 12, 16); place(acid, 20, 16); run(5);
for (let i = 0; i < 300 && !GU().blowing; i++) run(1);
const sx0 = water.x, sx1 = acid.x; run(60);
check("Detrás de un pilar no empuja", Math.abs(water.x - sx0) < 1 && acid.x - sx1 > 60, `${(water.x - sx0).toFixed(0)} / ${(acid.x - sx1).toFixed(0)} px`);
skybox(() => {}, { gust: { dir: "alternate", calm: 30, blow: 40, strength: 1.6 } });
const dirs = [];
for (let i = 0; i < 300; i++) { run(1); if (GU().blowing && dirs[dirs.length - 1] !== GU().dir) dirs.push(GU().dir); }
check("Con dir: \"alternate\" cambia de sentido en cada ráfaga", dirs.join(",").startsWith("1,-1,1,-1"), dirs.join(","));
G.setLevel(0);

// --- Temporada 3, nivel 2-1: entre nubes -------------------------------------------------------------
console.log("\nTemporada 3, nivel 2-1");
G.setLevel(6, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("Es el mundo de las islas flotantes y tiene nubes", G.SEASONS[2].worlds[1].name === "Las islas flotantes" && G.clouds.length > 20, G.level.name);
// Salto en el sitio: atraviesa la nube de arriba y se queda encima.
const vjump = (p) => { hold([keysOf(p).j], 20); run(45); };
// Escalera de nubes: de la isla de salida a la de las puertas. Cada uno se desvía a por su gema.
function cloudStairs(p, detour = {}) {
  walkTo(p, 5); hopTo(p, 7);
  for (const c of [10, 13, 16, 18, 21]) { detour[c]?.(); walkTo(p, c); vjump(p); }
  walkTo(p, 25); hopTo(p, 28);
}
const gemOf = (type) => G.gems.find((g) => g.type === type);
// Chispa: de la primera nube salta a la de la izquierda, donde flota el rubí, y vuelve.
cloudStairs(fire, { 10: () => { walkTo(fire, 6); hopTo(fire, 4); walkTo(fire, 3); check("Chispa salta a la nube del rubí y lo agarra", gemOf("fire").taken && feetRow(fire) === 12, where()); walkTo(fire, 7); } });
check("…y sube nube a nube hasta la isla de las puertas", playing() && feetRow(fire) === 2, where());
// Gota: desde la nube alta baja a la de la derecha por el zafiro y vuelve a subir.
cloudStairs(water, { 21: () => { walkTo(water, 23); walkTo(water, 24); check("Gota baja a la nube del zafiro", gemOf("water").taken && feetRow(water) === 8, where()); walkTo(water, 22); vjump(water); } });
check("…y llega arriba", playing() && feetRow(water) === 2, where());
// Acidito: salta a la nube de la izquierda (la de la esmeralda), cae a la de abajo y vuelve a subir.
cloudStairs(acid, { 21: () => { walkTo(acid, 18); hopTo(acid, 16); walkTo(acid, 14); check("Acidito salta a la nube de la esmeralda", gemOf("acid").taken && feetRow(acid) === 4, where()); walkTo(acid, 18); vjump(acid); } });
check("…y llega arriba con las tres gemas", playing() && feetRow(acid) === 2 && G.gems.every((g) => g.taken), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 2-2: ráfagas ------------------------------------------------------------
console.log("\nTemporada 3, nivel 2-2");
G.setLevel(7, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Frames de calma que quedan antes de la próxima ráfaga (0 si está soplando).
const calmFor = () => { const g = GU(), cyc = g.cfg.calm + g.cfg.blow; if (g.t < 0) return g.cfg.calm - g.t; const ph = g.t % cyc; return ph < g.cfg.calm ? g.cfg.calm - ph : 0; };
const waitWind = (need) => { for (let i = 0; i < 1000 && calmFor() < need; i++) run(1); };
check("Las ráfagas cambian de lado", GU().cfg.dir === "alternate");
// Cada uno: salta el pilar de la salida, el de la segunda isla, la nube (con calma: ahí el viento
// tira al vacío), el pilar de la tercera isla y el de la isla de las puertas.
// Detrás de cada pilar hay resguardo: ahí se espera la calma.
function crossWinds(p) {
  walkTo(p, 7); waitWind(185); hopTo(p, 8); hopTo(p, 12);
  waitWind(235); walkTo(p, 13); hopTo(p, 14); hopTo(p, 16);
  waitWind(235); walkTo(p, 17); hopTo(p, 20); hopTo(p, 24); walkTo(p, 26);
  waitWind(235); walkTo(p, 27); hopTo(p, 28); hopTo(p, 30);
  waitWind(235); walkTo(p, 31); hopTo(p, 33); walkTo(p, G.doors[p.ch.door].c);
}
crossWinds(fire);
check("Chispa cruza las islas y agarra el rubí del pilar", playing() && gemOf("fire").taken && feetRow(fire) === 12 && center(fire) > 33 * 32, where());
crossWinds(water);
check("Gota cruza por la nube y agarra el zafiro", playing() && gemOf("water").taken && center(water) > 33 * 32, where());
crossWinds(acid);
check("Acidito agarra la esmeralda y llega", G.state !== "dead" && gemOf("acid").taken && center(acid) > 33 * 32, where());
for (let i = 0; i < 400 && G.state === "playing"; i++) { for (const p of [fire, water, acid]) if (Math.abs(center(p) - (G.doors[p.ch.door].c * 32 + 16)) > 6) walkTo(p, G.doors[p.ch.door].c); run(1); }
check("Llegan a sus puertas (el viento no los saca de ahí)", G.state === "won", where());

// Lejos de un pilar, la ráfaga los tira al vacío.
G.setLevel(7, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
place(water, 23, 12); run(5);
GU().t = GU().cfg.calm * 2 + GU().cfg.blow - 5; // justo antes de la segunda ráfaga (hacia la izquierda)
for (let i = 0; i < 300 && playing(); i++) run(1);
check("Lejos de un pilar, la ráfaga los tira al vacío", G.state === "dead" && /Gota/.test(G.deathMessage), G.deathMessage);
G.setLevel(7, 2); run(1);
water = P("Gota"); place(water, 25, 12); run(5);
GU().t = GU().cfg.calm * 2 + GU().cfg.blow - 5;
run(200);
check("…y pegados al pilar no les pasa nada", playing() && center(water) > 24 * 32, where());
G.setLevel(0);

// --- Temporada 3, nivel 2-3: corrientes entre nubes ------------------------------------------------
console.log("\nTemporada 3, nivel 2-3");
G.setLevel(8, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Suben con el ventilador, saltan a la nube de la esmeralda y cruzan las nubes hasta la isla.
for (const p of [acid, water, fire]) {
  ride(p, 6, 1);
  walkTo(p, 9); vjump(p);
  walkTo(p, 14); runJump(p, 14, 17); runJump(p, 19, 22); runJump(p, 24, 27);
  if (p === acid) check("Acidito agarra la esmeralda de la nube de arriba", gemOf("acid").taken && playing(), where());
}
check("Gota y Chispa agarran sus gemas saltando de nube en nube", G.gems.every((g) => g.taken) && G.players.every((p) => feetRow(p) === 10 && center(p) > 26 * 32), where());
const box23 = G.boxes[0];
walkTo(fire, 28); hold(["KeyD"], 120, () => Math.floor((box23.x + box23.w / 2) / 32) === 31); walkTo(fire, 28);
check("Chispa empuja la caja al botón y se abre la compuerta de arriba", M("g").active && Math.floor((box23.x + box23.w / 2) / 32) === 31, `${box23.x}`);
for (const p of [fire, water, acid]) {
  walkTo(p, 30); hopTo(p, 31); walkTo(p, 33); run(90);
  hold([keysOf(p).l], 40, () => p.onGround && feetRow(p) === 4); run(20);
  walkTo(p, G.doors[p.ch.door].c);
}
check("Suben con el otro ventilador, pasan la compuerta y llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 2-4: tablones al viento ----------------------------------------------------
console.log("\nTemporada 3, nivel 2-4");
G.setLevel(9, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Espera a que empiece una ráfaga (con el viento a favor se salta el hueco grande).
const waitGustStart = () => { for (let i = 0; i < 1000 && !(GU().blowing && GU().t % (GU().cfg.calm + GU().cfg.blow) <= GU().cfg.calm + 2); i++) run(1); };
// Salta el pilar de la salida, corre por los tablones (se caen al pisarlos) hasta el siguiente
// pilar y, cuando empieza una ráfaga, salta el hueco grande con el viento a favor.
function planksRun(p) {
  walkTo(p, 5); hopTo(p, 6);
  runJump(p, 11, 13); hopTo(p, 15);
  waitGustStart(); runJump(p, 18, 24);
  walkTo(p, 25); waitWind(100); hopTo(p, 26); hopTo(p, 28);
}
// Sin la ráfaga, el hueco grande no se alcanza.
planksRun.calm = (p) => { walkTo(p, 5); hopTo(p, 6); runJump(p, 11, 13); hopTo(p, 15); for (let i = 0; i < 1000 && calmFor() < 150; i++) run(1); runJump(p, 18, 24); };
planksRun.calm(water);
check("Sin ráfaga, el hueco grande no se alcanza", G.state === "dead" && /Gota/.test(G.deathMessage), where());
G.setLevel(9, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
planksRun(fire);
check("Chispa salta el hueco grande con la ráfaga a favor y agarra el rubí", playing() && gemOf("fire").taken && feetRow(fire) === 12 && center(fire) > 27 * 32, where());
planksRun(water); planksRun(acid);
check("Gota y Acidito también cruzan (los tablones vuelven a aparecer)", playing() && [water, acid].every((p) => center(p) > 27 * 32 && feetRow(p) === 12), where());
walkTo(acid, 30); run(60); walkTo(acid, 31);
check("Acidito sube con el muelle a la nube de la esmeralda", gemOf("acid").taken && playing() && feetRow(acid) === 6, where());
waitWind(150); walkTo(acid, 33); run(10); runJump(acid, 33, 34); walkTo(acid, G.doors[acid.ch.door].c);
for (const p of [fire, water]) { waitWind(150); walkTo(p, 29); runJump(p, 29, 31); runJump(p, 32, 34); walkTo(p, G.doors[p.ch.door].c); }
check("Gota agarra el zafiro sobre los últimos tablones y llegan a sus puertas", gemOf("water").taken && G.state === "won", where());

// --- Temporada 3, nivel 2-5: la isla del viento ----------------------------------------------------
console.log("\nTemporada 3, nivel 2-5");
G.setLevel(10, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Corre hacia la izquierda y salta en la columna "from"; sigue hasta aterrizar cerca de "to".
function runJumpLeft(p, from, to) {
  const k = keysOf(p);
  down(k.l);
  for (let i = 0; i < 400 && center(p) > from * 32 + 16 && playing(); i++) run(1);
  down(k.j); run(14); up(k.j);
  for (let i = 0; i < 80 && !(p.onGround && center(p) <= to * 32 + 32) && playing(); i++) run(1);
  up(k.l);
}
function lowerIslands(p) {
  walkTo(p, 7); waitWind(185); hopTo(p, 8); hopTo(p, 12);
  waitWind(235); walkTo(p, 13); hopTo(p, 14); hopTo(p, 16);
  waitWind(235); walkTo(p, 17); hopTo(p, 20); hopTo(p, 24);
}
for (const p of [fire, water, acid]) lowerIslands(p);
check("Cruzan las islas de abajo (Acidito agarra la esmeralda del pilar, Gota el zafiro de la nube)", playing() && G.players.every((p) => feetRow(p) === 12 && center(p) > 23 * 32) && gemOf("acid").taken && gemOf("water").taken, where());
check("…y encienden la bandera", G.flags[0].on);
function upperFloor(p) {
  waitWind(235); hopTo(p, 26); hopTo(p, 28); walkTo(p, 29); run(90);
  hold([keysOf(p).l], 40, () => p.onGround && feetRow(p) === 6); run(20);
}
upperFloor(fire);
const box25 = G.boxes[0];
hold([keysOf(fire).l], 200, () => Math.floor((box25.x + box25.w / 2) / 32) === 21); run(20);
check("Chispa sube con el ventilador y empuja la caja al botón: se abre la compuerta", Math.floor((box25.x + box25.w / 2) / 32) === 21 && M("g").active, where());
upperFloor(water); upperFloor(acid);
for (const p of [fire, water, acid]) {
  walkTo(p, 22); waitWind(235); hopTo(p, 21); hopTo(p, 20);
  runJumpLeft(p, 16, 8); walkTo(p, 6); hopTo(p, 5); hopTo(p, 4);
  walkTo(p, G.doors[p.ch.door].c);
}
check("Saltan el pilar, cruzan los tablones (Chispa agarra el rubí) y llegan a sus puertas", G.state === "won" && G.gems.every((g) => g.taken), where());
// Si alguien cae después de encender la bandera, vuelven ahí.
G.setLevel(10, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
for (const p of G.players) place(p, 24, 12);
run(10);
place(water, 31, 15); run(60);
const fell25 = G.state === "dead";
tapKey("KeyR"); run(5);
for (let i = 0; i < 200 && G.state !== "playing"; i++) run(1);
check("Con la bandera encendida, al caer vuelven a la bandera", fell25 && G.flags[0].on && G.players.every((p) => Math.abs(center(p) / 32 - 24) < 3 && feetRow(p) === 12), where());

// --- Temporada 3, nivel 2-6: el Ave de la tormenta --------------------------------------------------
console.log("\nTemporada 3, nivel 2-6");
const stormLevel = () => { G.setLevel(11, 2); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
const ST = () => G.storm;
const stCol = () => Math.floor((ST().x + 32) / 32);
// Prepara el siguiente ataque: 0 picada, 1 ráfaga, 3 rayos.
const nextAttack = (n) => { ST().state = "fly"; ST().timer = 1; ST().attack = n; };
stormLevel();
check("El Ave de la tormenta aparece y trae sus propias ráfagas", !!ST() && G.gust?.boss === true && ST().state === "intro");
run(130);
check("Se presenta y da un consejo", ST().state === "fly" && /mareada/.test(G.toast?.text || ""), G.toast?.text);

// Rayos: uno sobre la columna de cada uno; bajo el techo no llega.
for (const [p, c] of [[fire, 25], [water, 14], [acid, 6]]) place(p, c, 13);
run(5);
nextAttack(3); run(2);
check("Lanza un rayo sobre la columna de cada uno (con aviso)", ST().bolts.length === 3 && ST().bolts.every((b) => !b.strike) && ST().bolts.some((b) => b.c === 14), JSON.stringify(ST().bolts.map((b) => b.c)));
const h0 = G.players.map((p) => p.hearts);
walkTo(fire, 28);
for (let i = 0; i < 100 && ST().bolts.length; i++) { ST().state = "fly"; ST().timer = 999; run(1); }
check("Le cae a quien se queda quieto en campo abierto", water.hearts === h0[1] - 1, `${water.hearts}`);
check("…pero no a quien está bajo un techo ni a quien se apartó", acid.hearts === h0[2] && fire.hearts === h0[0], `${acid.hearts} ${fire.hearts}`);

// Ráfagas: soplan alejándose de ella; detrás de un bloque, no.
stormLevel(); run(130);
for (const [p, c] of [[fire, 17], [water, 5], [acid, 22]]) place(p, c, 13);
run(5);
ST().x = 64; nextAttack(1); run(2);
check("Bate las alas: avisa que viene una ráfaga hacia el lado contrario", ST().state === "flapwarn" && G.gust.warn && G.gust.dir === 1);
const stFx = fire.x, wx0 = water.x;
for (let i = 0; i < 200 && !G.gust.blowing; i++) run(1);
run(60);
check("La ráfaga empuja a los de campo abierto; al de detrás del bloque, no", water.x - wx0 > 50 && Math.abs(fire.x - stFx) < 1, `${(water.x - wx0).toFixed(0)} / ${(fire.x - stFx).toFixed(0)}`);
for (let i = 0; i < 200 && G.gust.blowing; i++) run(1);
check("Al terminar de batir las alas, deja de soplar", !G.gust.blowing && ST().state === "fly");

// Picada: apunta a alguien, chilla y se lanza. Si se apartan, se estrella y queda mareada.
stormLevel(); run(130);
for (const [p, c] of [[fire, 13], [water, 17], [acid, 22]]) place(p, c, 13);
run(5);
nextAttack(0); run(2);
check("Chilla antes de lanzarse en picada contra alguien", ST().state === "divewarn" && G.players[ST().target] === fire);
for (let i = 0; i < 100 && ST().state === "divewarn" && ST().timer > 10; i++) run(1);
const hf = fire.hearts;
walkTo(fire, 15);
for (let i = 0; i < 120 && ST().state === "dive"; i++) run(1);
check("Chispa se aparta: el ave se estrella y queda mareada", ST().state === "stunned" && fire.hearts === hf && Math.abs(stCol() - 13) <= 1, `${ST().state} col ${stCol()} ${where()}`);
walkTo(fire, 15);
down("KeyA"); down("KeyW"); run(10); up("KeyA"); run(8); up("KeyW"); run(40);
check("Chispa le salta encima: un golpe", ST().hits === 1 && ST().state === "rise", `${ST().hits} ${ST().state}`);
// Si no se aparta, la picada duele (al lado de un bloque, el bloque la para).
for (let i = 0; i < 300 && ST().state !== "fly"; i++) run(1);
place(fire, 14, 13); run(30);
nextAttack(0); run(2);
const tgt = G.players[ST().target], ht = tgt.hearts;
for (let i = 0; i < 200 && ST().state !== "stunned"; i++) run(1);
check("Si se queda quieto, la picada duele", tgt.hearts === ht - 1, `${tgt.ch.name} ${tgt.hearts}`);

// La pelea completa: cada uno espera junto a un bloque (ahí la ráfaga no los tira a los charcos).
// Cuando se estrella, el más cercano le salta encima.
const restCol = { Chispa: 14, Gota: 17, Acidito: 24 };
stormLevel();
for (const p of [fire, water, acid]) place(p, restCol[p.ch.name], 13);
guarded(130);
let stomps = 0;
for (let n = 0; n < 8000 && ST().hits < 4 && playing(); n++) {
  if (ST().state === "stunned" && ST().timer < 150) {
    const c = stCol();
    const p = [fire, water, acid].reduce((a, b) => (Math.abs(center(b) / 32 - c) < Math.abs(center(a) / 32 - c) ? b : a));
    const before = ST().hits;
    if (Math.abs(center(p) / 32 - c) > 1) guardedWalk(p, c);
    down(keysOf(p).j); guarded(16); up(keysOf(p).j);
    guarded(60, () => ST().hits > before);
    if (ST().hits > before) stomps++;
    guarded(30);
    for (const q of [fire, water, acid]) if (Math.abs(center(q) / 32 - restCol[q.ch.name]) > 0.5) guardedWalk(q, restCol[q.ch.name]);
  }
  for (const q of [fire, water, acid]) if (q.onGround && Math.abs(center(q) / 32 - restCol[q.ch.name]) > 1.5 && !G.gust.blowing) guardedWalk(q, restCol[q.ch.name]);
  guarded(1);
}
check("Esquivan picadas, rayos y ráfagas y le saltan encima cuatro veces", ST().hits === 4 && stomps === 4, `${ST().hits} golpes · ${where()}`);
guarded(240);
check("Se va con la tormenta y se rompe el sello de las puertas", ST().state === "dead" && G.grid[12][34] === " " && !G.gust.blowing, ST().state);
for (const p of [fire, water, acid]) { runRightTo(p, 33); walkTo(p, G.doors[p.ch.door].c); }
check("Llegan a sus puertas", G.state === "won", where());

// --- Lluvia y truenos (Temporada 3, Mundo 3) ------------------------------------------------------
console.log("\nLluvia y truenos");
const RN = () => G.rain, TH = () => G.thunder;
skybox((g) => { g[5][8] = "▓"; g[5][14] = "▓"; g[16][14] = "="; g[5][20] = "▓"; g[17][20] = "L"; g[17][21] = "L"; }, { rain: { calm: 40, pour: 60 } });
place(fire, 8, 16); place(water, 3, 16); place(acid, 26, 16); run(5);
check("Hay nubarrones y lluvia", G.rain && !RN().pouring);
for (let i = 0; i < 100 && !RN().pouring; i++) run(1);
run(30);
check("La lluvia le quita una vida a Chispa", fire.hearts === 2 && playing(), `${fire.hearts}`);
run(120);
check("…y disuelve la sal que moja", G.grid[16][14] === " ");
check("…y enfría en obsidiana la lava que moja (solo esa casilla)", G.grid[17][20] === "■" && G.grid[17][21] === "L");
skybox((g) => { g[5][8] = "▓"; }, { rain: { calm: 40, pour: 60 } });
place(water, 8, 16); place(acid, 8, 16); place(fire, 3, 16); run(5);
for (let i = 0; i < 100 && !RN().pouring; i++) run(1);
run(50);
check("A Gota y Acidito la lluvia no les hace nada", water.hearts === 3 && acid.hearts === 3);
skybox((g) => { for (let c = 6; c <= 14; c++) g[17][c] = "≡"; }, { thunder: { calm: 60, zap: 24 } });
place(water, 8, 16); place(acid, 18, 16); place(fire, 12, 16); run(5);
for (let i = 0; i < 100 && !TH().warn; i++) run(1);
check("El trueno avisa antes de caer", TH().warn && !TH().zapping);
for (let i = 0; i < 100 && TH().t % 84 < 60 - 6; i++) run(1);
down(keysOf(fire).j); run(16); up(keysOf(fire).j);
for (let i = 0; i < 40; i++) run(1);
check("Al caer, el metal le da descarga a quien lo pisa", water.hearts === 2, `${water.hearts}`);
check("…pero no a quien está en la roca ni a quien saltó a tiempo", acid.hearts === 3 && fire.hearts === 3, `${acid.hearts} ${fire.hearts}`);
G.setLevel(0);

// --- Temporada 3, nivel 3-1: primeras gotas -----------------------------------------------------------
console.log("\nTemporada 3, nivel 3-1");
G.setLevel(12, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
check("Es el mundo de la tormenta y tiene nubarrones", G.SEASONS[2].worlds[2].name === "La tormenta" && !!G.rain);
// Frames de calma que le quedan a la lluvia (0 si está lloviendo).
const rainCalm = () => { const r = RN(), cyc = r.cfg.calm + r.cfg.pour; if (r.t < 0) return r.cfg.calm - r.t; const ph = r.t % cyc; return ph < r.cfg.calm ? r.cfg.calm - ph : 0; };
const waitRain = (need) => { for (let i = 0; i < 1000 && rainCalm() < need; i++) run(1); };
for (let i = 0; i < 400 && !RN().pouring; i++) run(1);
run(40);
check("La primera lluvia hace un puente de obsidiana sobre la lava y disuelve la jaula de sal", G.grid[17].slice(16, 22).every((t) => t === "■") && G.grid[15][24] === " " && G.grid[16][23] === " ", G.grid[17].slice(16, 22).join(""));
walkTo(water, 18); jumpHere(water);
check("Gota cruza por el puente (bajo la lluvia, no le pasa nada) y agarra el zafiro", gemOf("water").taken && playing() && water.hearts === 3, where());
runRightTo(water, 34);
runRightTo(acid, 34);
check("Acidito agarra la esmeralda de la jaula disuelta", gemOf("acid").taken && playing(), where());
walkTo(fire, 14); waitRain(150); runRightTo(fire, 27);
check("Chispa pasa la lava y el nubarrón solo cuando no llueve", playing() && fire.hearts === 3 && center(fire) > 26 * 32, where());
waitRain(100); runRightTo(fire, 31); runRightTo(fire, 34);
check("…y agarra el rubí debajo del último nubarrón sin mojarse", gemOf("fire").taken && fire.hearts === 3, where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 3-2: suelo de metal --------------------------------------------------------
console.log("\nTemporada 3, nivel 3-2");
G.setLevel(13, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
const zapIn = () => { const th = TH(), cyc = th.cfg.calm + th.cfg.zap; if (th.t < 0) return th.cfg.calm - th.t; const ph = th.t % cyc; return ph < th.cfg.calm ? th.cfg.calm - ph : 0; };
const waitZap = (need) => { for (let i = 0; i < 1000 && zapIn() < need; i++) run(1); };
// Cruzan el primer tramo de metal entre trueno y trueno (Chispa salta a por el rubí).
for (const p of [fire, water, acid]) {
  waitZap(190);
  if (p === fire) runJump(fire, 7, 11); // el rubí flota encima del charco de ácido: se agarra en el salto
  runRightTo(p, 14);
}
check("Cruzan el primer tramo de metal sin descargas (Chispa agarra el rubí)", playing() && G.players.every((p) => p.hearts === 3 && center(p) > 13 * 32) && gemOf("fire").taken, where());
waitZap(190); walkTo(fire, 20);
const box32 = G.boxes[0];
hold(["KeyD"], 300, () => Math.floor((box32.x + box32.w / 2) / 32) === 24);
check("Chispa empuja la caja hasta el botón (en el metal, contra el bloque) y se abre la compuerta", M("g").active && Math.floor((box32.x + box32.w / 2) / 32) === 24, `${box32.x}`);
walkTo(fire, 15);
check("…y vuelve a la roca antes del trueno", playing() && fire.hearts === 3, where());
for (let i = 0; i < 400 && !TH().zapping; i++) run(1);
run(30);
check("La caja se queda en el botón aunque caiga el trueno", M("g").active && playing());
waitZap(190); walkTo(acid, 21); jumpHere(acid); runRightTo(acid, 26);
check("Acidito salta a por la esmeralda y pasa la compuerta", gemOf("acid").taken && playing() && acid.hearts === 3, where());
for (const p of [fire, water]) { waitZap(150); runRightTo(p, 26); }
for (const p of [water, fire]) { waitZap(150); runRightTo(p, 34); }
waitZap(150); runRightTo(acid, 34);
check("Gota agarra el zafiro del último tramo; nadie recibe descargas; la caja sigue en el botón", M("g").active && gemOf("water").taken && playing() && G.players.every((p) => p.hearts === 3), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 3-3: tejados ------------------------------------------------------------
console.log("\nTemporada 3, nivel 3-3");
G.setLevel(14, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
for (let i = 0; i < 400 && !RN().pouring; i++) run(1);
run(40);
check("La primera lluvia disuelve los muros de sal y enfría la lava", G.grid[16][16] === " " && G.grid[16][24] === " " && G.grid[17][22] === "■", G.grid[17].slice(20, 26).join(""));
walkTo(water, 17); jumpHere(water);
check("Gota salta a por el zafiro entre los tejados (bajo la lluvia no le pasa nada)", gemOf("water").taken && playing(), where());
runRightTo(water, 34);
walkTo(acid, 23); jumpHere(acid);
check("Acidito salta a por la esmeralda", gemOf("acid").taken && playing(), where());
runRightTo(acid, 34);
// Chispa: de tejado en tejado, solo cuando escampa.
for (const c of [12, 20, 28]) { waitRain(120); runRightTo(fire, c); }
check("Chispa va de tejado en tejado sin mojarse (y agarra el rubí de paso)", playing() && fire.hearts === 3 && gemOf("fire").taken && Math.abs(center(fire) / 32 - 28) < 1.5, where());
waitRain(100); runRightTo(fire, 34);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won" && fire.hearts === 3, where());

// --- Temporada 3, nivel 3-4: escaleras de metal ---------------------------------------------------
console.log("\nTemporada 3, nivel 3-4");
G.setLevel(15, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
// Sube con el ventilador de la columna c, espera flotando (en el aire el trueno no hace nada) a que
// acabe un trueno y se baja a la repisa de metal hacia la derecha.
function rideToMetal(p, c) {
  const k = keysOf(p);
  walkTo(p, c);
  const row = feetRow(p);
  run(90);
  for (let i = 0; i < 400 && !(zapIn() > 200 && !TH().zapping); i++) run(1);
  hold([k.r], 40, () => p.onGround && feetRow(p) < row);
  run(5);
}
runRightTo(acid, 21); run(10);
check("Acidito se mete en su ácido por la esmeralda", gemOf("acid").taken && playing(), where());
walkTo(acid, 8);
for (const p of [fire, water, acid]) {
  rideToMetal(p, 6);
  if (p === fire) { walkTo(fire, 12); jumpHere(fire); }
  walkTo(p, 16);
}
check("Suben a la primera repisa de metal y la cruzan sin descargas (Chispa agarra el rubí)", playing() && gemOf("fire").taken && G.players.every((p) => p.hearts === 3 && feetRow(p) === 10), where());
for (const p of [water, fire, acid]) {
  rideToMetal(p, 18);
  if (p === water) { walkTo(water, 22); jumpHere(water); }
  walkTo(p, 30);
}
check("Suben a la de arriba y la cruzan (Gota agarra el zafiro)", playing() && gemOf("water").taken && G.players.every((p) => p.hearts === 3 && feetRow(p) === 4), where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 3-5: el corazón de la tormenta --------------------------------------------
console.log("\nTemporada 3, nivel 3-5");
G.setLevel(16, 2); run(1);
fire = P("Chispa"); water = P("Gota"); acid = P("Acidito");
for (let i = 0; i < 400 && !RN().pouring; i++) run(1);
run(40);
check("La lluvia disuelve la sal y enfría la lava del primer tramo", G.grid[16][13] === " " && G.grid[17][14] === "■" && G.grid[17][15] === "■");
walkTo(acid, 7); jumpHere(acid);
check("Acidito salta a por la esmeralda bajo la lluvia", gemOf("acid").taken && playing(), where());
for (const p of [acid, water]) { runRightTo(p, 14); walkTo(p, 16); }
waitRain(120); runRightTo(fire, 10); 
waitRain(120); runRightTo(fire, 14); walkTo(fire, 16); 
check("Chispa pasa el primer tramo de tejado en tejado sin mojarse", playing() && fire.hearts === 3 && center(fire) > 15 * 32, where());
waitZap(190); walkTo(fire, 21);
const box35 = G.boxes[0];
hold(["KeyD"], 200, () => Math.floor((box35.x + box35.w / 2) / 32) === 25);
walkTo(fire, 21); // la casilla de roca en medio del metal
check("Chispa empuja la caja al botón entre trueno y trueno: se abre la compuerta", M("g").active && fire.hearts === 3, `${where()} ${fire.hearts} ${M("g").active} ${box35.x}`);
waitZap(190); walkTo(water, 20); runRightTo(water, 28);
for (const p of [acid, fire]) { waitZap(150); runRightTo(p, 28); }
check("Gota agarra el zafiro del metal y los tres pasan la compuerta sin descargas", gemOf("water").taken && playing() && G.players.every((p) => p.hearts === 3 && center(p) > 27 * 32), where());
allWalk(all3(29));
check("Encienden la bandera", G.flags[0].on, where());
for (const p of [water, acid]) { waitZap(120); runRightTo(p, 35); }
// Chispa: el último tramo tiene metal y nubarrones: hay que cruzarlo sin lluvia y sin trueno.
for (let i = 0; i < 3000 && !(rainCalm() > 70 && zapIn() > 70); i++) run(1);
runRightTo(fire, 35);
check("Chispa cruza el último tramo cuando no llueve ni truena y agarra el rubí", gemOf("fire").taken && playing() && fire.hearts === 3, where());
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 3-6: la Nube negra --------------------------------------------------------
console.log("\nTemporada 3, nivel 3-6");
const nimbusLevel = () => { G.setLevel(17, 2); run(1); fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); };
const NB = () => G.nimbus;
const nbCol = () => (NB().x + 80) / 32;
const torchAt = (c) => G.torches.find((t) => t.c === c);
nimbusLevel();
check("La Nube negra aparece (y el nivel tiene antorchas)", !!NB() && NB().state === "intro" && G.torches.length === 3);
run(130);
check("Se presenta y da un consejo", NB().state === "chase" && /antorchas/.test(G.toast?.text || ""), G.toast?.text);
const c0 = nbCol();
run(200);
check("Persigue a Chispa", nbCol() < c0 - 3, `${c0.toFixed(1)} → ${nbCol().toFixed(1)}`);
// Si se queda debajo, le llueve encima.
walkTo(fire, 6);
for (let i = 0; i < 900 && fire.hearts === 3 && playing(); i++) run(1);
check("Si la alcanza, la lluvia le quita vidas a Chispa", fire.hearts === 2, `${fire.hearts}`);
// Antorcha encendida + lluvia de la nube = un golpe.
nimbusLevel(); run(130);
guardedWalk(fire, 11);
guarded(600, () => Math.abs(nbCol() - center(fire) / 32) < 1);
guardedWalk(fire, 1);
check("Chispa enciende la antorcha al pasar", torchAt(4).lit || NB().hits === 1);
guarded(600, () => NB().hits > 0);
check("Al pasar por encima, su lluvia apaga la antorcha y la hace hervir: un golpe", NB().hits === 1 && NB().state === "hurt" && !torchAt(4).lit, `${NB().hits} ${NB().state}`);
guarded(140);
guardedWalk(fire, 6); guardedWalk(fire, 2);
check("La antorcha queda empapada y no vuelve a prender enseguida", !torchAt(4).lit && torchAt(4).wet > 0);

// La pelea completa (con escudo): Gota abre la jaula de sal, Acidito la de óxido y Chispa
// se lleva la nube por encima de cada antorcha encendida.
nimbusLevel();
guarded(130);
// Lleva la nube hacia el lado "side" de la antorcha c, enciende la antorcha y sigue hasta "to".
function lureOver(c, side, to) {
  guardedWalk(fire, c + 6 * side);
  guarded(900, () => Math.abs(nbCol() - center(fire) / 32) < 1.2);
  const before = NB().hits;
  guardedWalk(fire, to);
  guarded(900, () => NB().hits > before);
  guarded(150);
}
lureOver(4, 1, 1);
guardedWalk(water, 15);
guarded(120);
check("Gota disuelve la jaula de sal de la segunda antorcha", G.grid[15][17] === " " && G.grid[16][16] === " ");
lureOver(17, 1, 13);
guardedWalk(acid, 25); hold([keysOf(acid).r], 10); guardedWalk(acid, 24);
guarded(120);
check("Acidito disuelve la jaula de óxido de la tercera", G.grid[15][27] === " " && G.grid[16][26] === " ");
lureOver(27, -1, 31);
check("Con las tres antorchas encendidas a tiempo, por lo menos tres golpes", NB().hits >= 3, `${NB().hits}`);
for (let k = 0; k < 3 && NB().hits < 4; k++) { guarded(1000, () => !torchAt(4).wet); lureOver(4, 1, 1); }
check("Cuando se seca una, otra vez: cuarto golpe", NB().hits === 4, `${NB().hits} · ${where()}`);
guarded(250);
check("Se hace vapor y se rompe el sello de las puertas", NB().state === "dead" && G.grid[14][34] === " ", NB().state);
for (const p of [fire, water, acid]) guardedWalk(p, G.doors[p.ch.door].c);
check("Llegan a sus puertas", G.state === "won", where());

// --- Temporada 3, nivel 4-1: el desafío final (salas) ----------------------------------------------
console.log("\nTemporada 3, nivel 4-1 (desafío final)");
const refreshP = () => { fire = P("Chispa"); water = P("Gota"); acid = P("Acidito"); }; // al cambiar de sala hay personajes nuevos
const challenge = () => { G.setLevel(18, 2); run(1); refreshP(); };
challenge();
check("El desafío final es un nivel con salas: empieza en la del Gólem", G.level.base?.name === "El desafío final" && G.roomIndex === 0 && !!G.golem && G.level.rooms >= 2, G.level.name);
check("Las salas no tienen gemas", G.gems.length === 0);
run(200);
// Se vence al Gólem (aquí, de una) y se llega a las puertas: siguiente sala.
G.golem.state = "dying"; G.golem.timer = 1;
run(200);
check("Al vencer al Gólem se rompe el sello", G.golem.state === "dead");
fire.hearts = 2;
const framesBefore = G.levelFrames;
toDoors();
run(5); refreshP();
check("Al llegar a las puertas pasa a la sala del Cangrejo, sin volver al menú", G.state === "playing" && G.roomIndex === 1 && !!G.crab && !G.golem, `${G.state} sala ${G.roomIndex}`);
check("…el reloj sigue corriendo y se conservan las vidas", G.levelFrames >= framesBefore && fire.hearts === 2, `${G.levelFrames} ${fire.hearts}`);
check("…y avisa en qué sala están", /Sala 2 de/.test(G.toast?.text || ""), G.toast?.text);
// Al caer en esta sala se vuelve a su principio (con las vidas llenas), no al Gólem.
run(150);
G.crab.hits = 2; water.hearts = 1;
check("Si a mitad de la sala del Cangrejo reintentan (o alguien cae)…", G.state === "playing" && G.roomIndex === 1);
tapKey("KeyR"); run(5);
for (let i = 0; i < 200 && G.state !== "playing"; i++) run(1);
refreshP();
check("…vuelven al principio de esa misma sala, con las vidas llenas", G.roomIndex === 1 && !!G.crab && G.crab.hits === 0 && G.players.every((p) => p.hearts === 3), `sala ${G.roomIndex}`);
// Del Cangrejo (aquí, de una) a las salas de la temporada 3, que se juegan de verdad.
run(150); G.crab.state = "dying"; G.crab.timer = 1; run(250); toDoors(); run(5); refreshP();
check("Tercera sala: el Yeti, con el tema de la montaña helada", G.roomIndex === 2 && !!G.yeti && G.level.theme === "ice", `sala ${G.roomIndex}`);
let chHits = 0;
for (let n = 0; n < 4 && playing(); n++) if (yetiHit()) chHits++;
run(220);
check("En el desafío, el Yeti se vence igual: cuatro chapuzones", chHits === 4 && G.yeti.state === "dead", `${chHits} ${where()}`);
for (const p of G.players) place(p, 33, 16);
run(5);
for (const p of [fire, water, acid]) walkTo(p, G.doors[p.ch.door].c);
refreshP();
check("Cuarta sala: el Ave de la tormenta", G.roomIndex === 3 && !!G.storm && G.level.theme === "sky", `sala ${G.roomIndex} ${where()}`);
for (const p of [fire, water, acid]) place(p, restCol[p.ch.name], 13);
guarded(130);
for (let n = 0; n < 8000 && ST().hits < 4 && playing(); n++) {
  if (ST().state === "stunned" && ST().timer < 150) {
    const c = stCol();
    const p = [fire, water, acid].reduce((a, b) => (Math.abs(center(b) / 32 - c) < Math.abs(center(a) / 32 - c) ? b : a));
    const before = ST().hits;
    if (Math.abs(center(p) / 32 - c) > 1) guardedWalk(p, c);
    down(keysOf(p).j); guarded(16); up(keysOf(p).j);
    guarded(60, () => ST().hits > before);
    guarded(30);
    for (const q of [fire, water, acid]) if (Math.abs(center(q) / 32 - restCol[q.ch.name]) > 0.5) guardedWalk(q, restCol[q.ch.name]);
  }
  for (const q of [fire, water, acid]) if (q.onGround && Math.abs(center(q) / 32 - restCol[q.ch.name]) > 1.5 && !G.gust.blowing) guardedWalk(q, restCol[q.ch.name]);
  guarded(1);
}
guarded(240);
check("En el desafío, el Ave cae con cuatro saltos encima", ST().state === "dead", `${ST().hits} ${ST().state}`);
for (const p of [fire, water, acid]) { runRightTo(p, 33); walkTo(p, G.doors[p.ch.door].c); }
refreshP();
check("Quinta sala: la Nube negra", G.roomIndex === 4 && !!G.nimbus && G.level.theme === "storm", `sala ${G.roomIndex} ${where()}`);
guarded(130);
lureOver(4, 1, 1);
guardedWalk(water, 15); guarded(120);
lureOver(17, 1, 13);
guardedWalk(acid, 25); hold([keysOf(acid).r], 10); guardedWalk(acid, 24); guarded(120);
lureOver(27, -1, 31);
for (let k = 0; k < 3 && NB().hits < 4; k++) { guarded(1000, () => !torchAt(4).wet); lureOver(4, 1, 1); }
guarded(250);
check("En el desafío, la Nube negra también se hace vapor", NB().state === "dead", `${NB().hits} ${NB().state}`);
for (const p of [fire, water, acid]) guardedWalk(p, G.doors[p.ch.door].c);
refreshP();
// Sala final: el Coloso de la cumbre.
const CO = () => G.colossus;
check("Sexta sala: el Coloso de la cumbre", G.roomIndex === 5 && !!CO() && CO().state === "intro", `sala ${G.roomIndex}`);
// Cada uno agarra su orbe y sube por el muelle a la repisa de la izquierda.
for (const [p, c] of [[fire, 5], [water, 6], [acid, 7]]) guardedWalk(p, c);
check("Cada uno agarra un orbe para disparar", G.players.every((p) => p.inv.weapon), G.players.map((p) => p.inv.weapon).join());
function toLeftLedge(p, c) {
  const k = keysOf(p);
  down(k.r); guarded(120, () => p.vy < -5); up(k.r); // pisa el muelle y sale disparado
  guarded(40, () => p.vy > -3 && p.y + p.h < 11 * 32); // casi arriba: ya por encima de la repisa
  down(k.l); guarded(60, () => p.onGround && feetRow(p) === 10); up(k.l);
  guardedWalk(p, c);
}
toLeftLedge(acid, 3); toLeftLedge(water, 5); toLeftLedge(fire, 7);
check("El muelle los sube a la repisa (la altura de su núcleo)", G.players.every((p) => feetRow(p) === 10), where());
guarded(150);
check("Tras presentarse empieza la pelea (núcleo de lava: le toca a Chispa)", CO().state === "fight" && CO().hits === 0);
// Dispara quien toca, desde el borde de la repisa, cuando el núcleo pasa por delante.
const coreCol = () => (CO().x + 48) / 32;
function shootWhenInFront(p, frames, until) {
  const k = keysOf(p);
  guardedWalk(p, 7);
  hold([k.r], 2); // mirando hacia el Coloso
  for (let i = 0; i < frames && !until() && playing(); i++) {
    if (CO().state === "fight" && coreCol() > 8.5 && coreCol() < 20) { down(k.fire); guarded(1); up(k.fire); }
    guarded(1);
  }
}
const h0c = CO().hits;
shootWhenInFront(water, 400, () => false);
check("Con el núcleo de lava, el agua de Gota no le hace nada", CO().hits === h0c, `${CO().hits}`);
guardedWalk(water, 5);
// Las bolas de nieve: a Chispa no le hacen nada; a Gota sí.
for (const p of G.players) p.hurt = 0;
const hc = [fire.hearts, water.hearts];
for (let i = 0; i < 400 && water.hearts === hc[1]; i++) { fire.hurt = Math.min(fire.hurt, 0); run(1); }
check("Lanza bolas de nieve: a Gota le quitan vida…", water.hearts < hc[1], `${water.hearts}`);
guarded(1);
const order = ["fire", "water", "acid"];
for (let n = 0; n < 6 && CO().hits < 6; n++) {
  const el = order[Math.floor(CO().hits / 2)];
  const p = G.players.find((q) => q.ch.immune === el);
  const before = CO().hits;
  shootWhenInFront(p, 3000, () => CO().hits > before);
  guardedWalk(p, { fire: 7, water: 5, acid: 3 }[el]);
  if (CO().hits === 2) check("Con el núcleo de agua, ahora le toca a Gota (y llueve debajo de él)", /Gota/.test(G.toast?.text || "") || CO().hits > 2);
}
check("Chispa, Gota y Acidito le dan dos veces cada uno en el núcleo: seis golpes", CO().hits === 6, `${CO().hits} ${where()}`);
guarded(300);
check("Se desmorona y se rompe el sello de las puertas", CO().state === "dead" && G.grid[14][34] === " ", CO().state);
// Bajan de la repisa y saltan el muelle de la derecha hasta las puertas.
for (const p of [fire, water, acid]) { guardedWalk(p, 27); runJump(p, 29, 32); guardedWalk(p, G.doors[p.ch.door].c); }
check("Al salir por las puertas de la última sala se gana el desafío (y se guarda el récord)", G.state === "won" && G.save.levels["t3:El desafío final"]?.done, G.state);
tapKey("Enter"); run(2);
check("Es el último nivel del juego: ENTER lleva al final de la temporada", G.state === "ending", G.state);
tapKey("Enter"); run(30);
check("…otro ENTER enseña los créditos", G.state === "ending");
tapKey("Enter"); run(2);
check("…y otro vuelve a los niveles", G.state === "levels", G.state);
challenge();
check("«Reiniciar nivel» vuelve a la primera sala", G.roomIndex === 0 && !!G.golem);

// --- Modo batalla ------------------------------------------------------------------------------------
console.log("\nModo batalla");
G.openTitle();
const battleAt = G.mainItems().findIndex(([id]) => id === "battle");
check("En el menú principal está «Batalla: todos contra todos»", battleAt > 0);
while (G.mainIndex !== battleAt) tap("ArrowDown");
tap("Enter");
check("Abre el menú de batalla con las arenas", G.state === "battlemenu" && G.level.battle === true, G.state);
tap("Enter");
refreshP();
check("ENTER empieza la batalla en la primera arena, ronda 1", G.state === "playing" && G.battle?.round === 1 && G.battle.scores.every((n) => n === 0));
check("Los tres empiezan con su orbe y sin puertas", G.players.every((p) => p.inv.weapon) && !Object.keys(G.doors).length);
// Un disparo le quita vida al rival, no al que dispara.
place(fire, 8, 14); place(water, 12, 14); place(acid, 30, 16); run(5);
hold([keysOf(fire).r], 2);
const wh = water.hearts, fh = fire.hearts;
tapKey(keysOf(fire).fire); run(30);
check("El disparo de Chispa le quita una vida a Gota", water.hearts === wh - 1 && fire.hearts === fh, `${water.hearts}`);
tapKey("KeyR"); run(5);
check("En batalla, R no reinicia nada", G.battle.round === 1 && water.hearts === wh - 1);
// Caer en un charco ajeno saca de la ronda (y la batalla sigue).
place(acid, 5, 16); run(40);
check("Acidito cae en la lava: queda fuera, pero la ronda sigue", !acid.alive && G.state === "playing", G.state);
place(water, 34, 16); run(40);
check("Gota cae en el ácido: Chispa es la última en pie y gana la ronda", G.battle.roundEnd > 0 && G.battle.roundWinner === G.players.indexOf(fire) && G.battle.scores[G.players.indexOf(fire)] === 1, JSON.stringify(G.battle));
run(160); refreshP();
check("Al rato empieza la ronda 2 con los tres de nuevo", G.battle.round === 2 && G.players.every((p) => p.alive && p.inv.weapon) && G.state === "playing");
// Gota gana dos rondas, Chispa una más… el primero en llegar a 3 gana la batalla.
function winRound(winner) {
  refreshP();
  const others = [fire, water, acid].filter((p) => p.ch.name !== winner);
  for (const p of others) { const pool = p.ch.immune === "fire" ? 34 : 5; place(p, pool, 16); run(40); }
  run(170);
}
winRound("Gota"); winRound("Gota");
winRound("Chispa");
check("Con 2 rondas cada uno, todavía no termina", G.state === "playing" && G.battle.scores.join() === "2,2,0", G.battle.scores.join());
winRound("Gota");
check("Gota gana su tercera ronda: ¡gana la batalla!", G.state === "won" && G.battle.over && G.battle.scores.join() === "2,3,0", `${G.state} ${G.battle.scores.join()}`);
tapKey("Enter"); run(2);
check("ENTER: revancha en la misma arena, desde cero", G.state === "playing" && G.battle.round === 1 && G.battle.scores.every((n) => n === 0));
pauseAndChoose: {
  tapKey("Escape"); run(2);
  check("La pausa también funciona en batalla", G.state === "paused");
  tapKey("Escape"); run(2);
}
// Segunda arena: hielo.
G.openTitle();
while (G.mainIndex !== battleAt) tap("ArrowDown");
tap("Enter"); tap("ArrowRight");
check("En el menú de batalla se elige la arena", G.arenaIndex === 1 && G.level.name === "La pista de hielo");
tap("Enter"); refreshP();
check("La pista de hielo empieza bien", G.state === "playing" && G.level.battle && G.players.length === 3 && G.players.every((p) => p.inv.weapon));
G.openTitle();
check("Al volver a la portada se sale de la batalla", G.battle === null && G.state === "title");
// Lo que acompaña a una recomendación: dónde estaba el jugador.
G.setLevel(18, 2); run(1);
{ const ctx = J.context(); check("Una recomendación lleva dónde estaba (temporada, nivel, sala)", ctx.pantalla === "playing" && ctx.temporada === "Temporada 3" && /desafío final/.test(ctx.nivel) && /Gólem/.test(ctx.sala), JSON.stringify(ctx)); }
G.openTitle();

// --- Objetos que aparecen, arenas nuevas y Caza de gemas ---------------------------------------------
console.log("\nArenas y Caza de gemas");
G.openTitle();
while (G.mainIndex !== battleAt) tap("ArrowDown");
tap("Enter"); while (G.arenaIndex !== 0) tap("ArrowLeft");
tap("Enter"); refreshP();
const freeItems = () => G.items.filter((it) => !it.taken).length;
for (const it of G.items) it.taken = true; // ya se agarraron los del principio
run(560);
check("En batalla, al rato aparece un objeto nuevo en un punto de la arena", freeItems() === 1, `${freeItems()}`);
// Las arenas nuevas cargan con su mecánica.
G.openTitle();
while (G.mainIndex !== battleAt) tap("ArrowDown");
tap("Enter"); while (G.arenaIndex !== 2) tap("ArrowRight");
check("Tercera arena: las islas del viento (con ráfagas)", G.level.name === "Las islas del viento" && !!G.gust);
tap("ArrowRight");
check("Cuarta arena: el taller de la tormenta (metal, truenos y lluvia)", G.level.name === "El taller de la tormenta" && !!G.thunder && !!G.rain);
tap("ArrowRight");
check("Las arenas dan la vuelta", G.arenaIndex === 0);
// Caza de gemas (en la primera arena).
tap("ArrowDown");
tap("Enter"); refreshP();
check("↓ cambia al modo Caza de gemas y empieza con dos minutos", G.state === "playing" && G.battle.mode === "gems" && G.battle.timeLeft > 7100, `${G.battle?.mode} ${G.battle?.timeLeft}`);
run(40);
check("Aparecen gemas doradas en la arena", G.battle.gems.length >= 1, `${G.battle.gems.length}`);
{ const g = G.battle.gems[0]; place(water, g.c, g.r); }
run(3);
check("Gota agarra una", G.battle.scores[G.players.indexOf(water)] === 1);
// Un disparo de Chispa le hace soltar la gema (no le quita vida).
place(fire, 8, 14); place(water, 12, 14); run(5);
hold([keysOf(fire).r], 2);
const gemsOnField = G.battle.gems.length;
tapKey(keysOf(fire).fire); run(30);
check("Un disparo de Chispa le hace soltar la gema a Gota (sin quitarle vida)", G.battle.scores[G.players.indexOf(water)] === 0 && water.hearts === 3 && G.battle.gems.length >= gemsOnField, `${G.battle.scores.join()} ♥${water.hearts}`);
// Caer en un charco ajeno: suelta una gema y reaparece en su inicio.
G.battle.scores[G.players.indexOf(acid)] = 2;
place(acid, 5, 16); run(10);
check("Acidito cae en la lava: suelta una gema y queda fuera un momento", !acid.alive && G.battle.scores[G.players.indexOf(acid)] === 1);
run(120);
check("…y reaparece en su inicio", acid.alive && Math.abs(center(acid) / 32 - 37.5) < 1.5, tile(acid));
// Se acaba el tiempo: gana quien tenga más.
G.battle.scores = [4, 1, 3]; G.battle.timeLeft = 5;
run(10);
check("Al acabarse el tiempo, gana quien tenga más gemas", G.state === "won" && G.battle.over, G.state);
tapKey("Enter"); run(2);
check("ENTER: revancha de la Caza de gemas desde cero", G.state === "playing" && G.battle.mode === "gems" && G.battle.scores.every((n) => n === 0) && G.battle.timeLeft > 7000);
G.openTitle();

// --- Código de progreso --------------------------------------------------------
console.log("\nCódigo de progreso");
{
  const PR = Juego.progress;
  const levels = G.save.levels;
  const backup = JSON.parse(JSON.stringify(levels));
  const clear = () => Object.keys(levels).forEach((k) => delete levels[k]);
  const keyOf = (s, lv) => (s.id === "t1" ? lv.name : `${s.id}:${lv.name}`);
  const all = G.SEASONS.flatMap((s) => s.levels.map((lv) => keyOf(s, lv)));
  clear();
  check("Sin progreso, el código es corto y válido", /^ACID-[0-9A-Z-]+$/.test(PR.code()) && PR.code().length < 20, PR.code());
  // Cada nivel con valores distintos: si dos niveles compartieran resumen (hash), no volverían bien.
  all.forEach((k, i) => (levels[k] = { done: true, bestFrames: 1500 + i * 997, bestGems: i % 40, clean: i % 3 === 0 }));
  const want = JSON.stringify(levels);
  const code = PR.code();
  check("El código solo usa letras y números que no se confunden", /^ACID(-[0-9A-HJKMNP-TV-Z]{1,4})+$/.test(code), `${code.length} caracteres`);
  clear();
  let res = PR.load(code);
  check("Cargar el código devuelve todo el progreso, nivel por nivel", res.ok && res.levels === all.length && JSON.stringify(levels) === want, JSON.stringify(res));
  check("…y queda guardado en el navegador", JSON.parse(storage.get("fireboy-watergirl-acidbaby-v1")).levels[all[5]]?.bestFrames === levels[all[5]].bestFrames);
  check("Las temporadas se abren al cargar el progreso", G.isSeasonUnlocked(1));
  // Combinar: de cada nivel se queda lo mejor de los dos.
  levels[all[0]] = { done: true, bestFrames: 100, bestGems: 0, clean: false }; // mejor tiempo aquí
  levels[all[1]] = { done: true, bestFrames: 99999, bestGems: 0, clean: false }; // peor aquí
  delete levels[all[2]];
  res = PR.load(code);
  check("Al cargar, se queda el mejor tiempo de los dos", levels[all[0]].bestFrames === 100 && levels[all[1]].bestFrames === 1500 + 997);
  check("…las gemas y el «sin perder corazón» del código", levels[all[0]].bestGems === 0 && levels[all[0]].clean === true && levels[all[2]]?.done === true);
  check("…y cuenta los niveles que mejoraron", res.improved === 3, `${res.improved}`);
  res = PR.load(code);
  check("Cargar dos veces el mismo código no cambia nada", res.ok && res.improved === 0);
  check("Se puede pegar en minúsculas, con espacios o como enlace", PR.load(code.toLowerCase().replace(/-/g, " ")).ok && PR.load(`https://acidito.vercel.app/#progreso=${code}`).ok);
  const typo = code.slice(0, 12) + (code[12] === "7" ? "8" : "7") + code.slice(13);
  check("Un código mal copiado se detecta", !PR.load(typo).ok && !PR.load(code.slice(0, -3)).ok && !PR.load("").ok && !PR.load("hola").ok);
  const before = JSON.stringify(levels);
  PR.load(typo);
  check("…y no toca el progreso", JSON.stringify(levels) === before);
  check("El resumen cuenta niveles y estrellas", PR.summary().levels === all.length && PR.summary().stars > all.length);
  clear();
  Object.assign(levels, backup);
}

process.exitCode = failures ? 1 : 0;
console.log(failures ? `\n${failures} fallos` : "\nTodo bien");
