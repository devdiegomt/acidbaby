(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Configuración
  // ---------------------------------------------------------------------------
  const T = 32; // tamaño de casilla en píxeles
  const PW = 22; // ancho del personaje
  const PH = 28; // alto del personaje
  const BOX = 28; // lado de la caja

  const GRAVITY = 0.55;
  const JUMP_SPEED = 10.2;
  const MOVE_SPEED = 3.4;
  const PUSH_SPEED_FACTOR = 0.6; // empujando una caja se va más despacio
  const MAX_FALL = 11;
  const COYOTE_FRAMES = 6; // margen para saltar justo después de dejar el borde
  const JUMP_BUFFER_FRAMES = 6; // margen para saltar si pulsas justo antes de aterrizar
  const POOL_MARGIN = 5; // píxeles de cortesía al pisar el borde de un charco
  const RESTART_DELAY = 150; // frames antes de reiniciar tras una muerte
  const PLATFORM_SPEED = 2; // píxeles por frame
  // Mundo 5 (Temporada 2): cintas transportadoras y prensas (mecanismos con kind "belt" y "crusher").
  const BELT_SPEED = 1.6; // píxeles por frame que arrastra una cinta a lo que lleva encima
  const CRUSHER_WAIT = 100; // frames arriba, quieta (se cambia con "wait")
  const CRUSHER_WARN = 40; // frames temblando antes de caer
  const CRUSHER_SLAM = 12; // píxeles por frame al caer
  const CRUSHER_HOLD = 30; // frames abajo
  const CRUSHER_RISE = 2; // píxeles por frame al subir
  const DISSOLVE_DELAY = 18; // frames hasta que se rompe el primer bloque tocado
  const DISSOLVE_SPREAD = 6; // frames extra por cada bloque de distancia
  // Temporada 3, Mundo 1 (la montaña helada): suelo de hielo que resbala y charcos congelados.
  const ICE_FLOOR_TILE = "_"; // suelo de hielo: resbala (a Chispa no: su calor derrite la capa de encima)
  const FROZEN_TILE = "◇"; // agua congelada: suelo para todos; Chispa la derrite y vuelve a ser agua
  const ICE_GRIP = 0.08; // cuánto agarra el hielo al acelerar (en suelo normal, 0.35)
  const ICE_COAST = 0.04; // y al soltar las teclas: se sigue deslizando unas 3 casillas
  const ICE_SPEED = 1.25; // en hielo se llega a correr un poco más
  // Temporada 3, Mundo 2 (las islas flotantes): nubes y ráfagas de viento.
  const CLOUD_TILE = "☁"; // nube: se atraviesa desde abajo y se puede estar encima
  const GUST_DEFAULTS = { dir: 1, calm: 200, blow: 110, strength: 1.5, offset: 0 };
  const GUST_WARN = 70; // frames de aviso antes de que sople
  const GUST_SHELTER = 3; // casillas de resguardo detrás de una pared
  // Temporada 3, Mundo 3 (la tormenta): nubarrones que llueven y suelo de metal que electrifica el trueno.
  const STORMCLOUD_TILE = "▓"; // nubarrón: llueve debajo (a Chispa le quita vidas; disuelve la sal y enfría la lava)
  const RAIN_DEFAULTS = { calm: 160, pour: 140, offset: 0 };
  const RAIN_WARN = 50;
  const METAL_TILE = "≡"; // suelo de metal: con cada trueno se electrifica un momento
  const THUNDER_DEFAULTS = { calm: 220, zap: 24, offset: 0 }; // un salto (unos 37 frames) a tiempo lo esquiva
  const THUNDER_WARN = 70;
  const BOX_ICE_SPEED = 3.2; // una caja (o barril) empujada en el hielo sale patinando a esta velocidad
  const FROZEN_MELT_DELAY = 45; // frames que aguanta el hielo de un charco bajo Chispa
  const FROZEN_MELT_SPREAD = 8;
  const FAN_RANGE = 6; // casillas de alto que alcanza la corriente de un ventilador
  const FAN_LIFT = 1.25; // empuje hacia arriba por frame dentro de la corriente
  const FAN_MAX_RISE = 5; // velocidad máxima de subida en la corriente
  const FAN_HOVER = 12; // píxeles por encima del final de la corriente a los que se queda flotando
  const FAN_CENTERING = 0.03; // fuerza con la que la corriente centra a quien no pulsa nada
  const CORNER_CORRECTION = 10; // píxeles que se desliza quien choca de cabeza contra una esquina
  const HINT_FRAMES = 8 * 60;
  const TOAST_FRAMES = 4 * 60;
  const MAX_HEARTS = 3; // vidas de cada personaje en cada nivel
  const HURT_FRAMES = 90; // invencibilidad tras recibir un golpe
  const KNOCKBACK = 5; // empujón al recibir un golpe
  const STOMP_BOUNCE = 7.5; // rebote al aplastar a un enemigo
  const SHOT_SPEED = 7;
  const SHOT_COOLDOWN = 22; // frames entre disparos
  const SHOT_LIFE = 75; // frames que vuela un disparo
  const SPRING_SPEED = 15; // impulso de un muelle: sube un piso entero (6 casillas)
  const DOUBLE_JUMP_SPEED = 9; // segundo salto en el aire con las botas
  const CRUMBLE_FRAMES = 30; // lo que aguanta un tablón frágil después de pisarlo
  const CRUMBLE_RESPAWN = 240; // lo que tarda en volver a aparecer
  const MAX_SHIELDS = 1; // quien ya tiene escudo lo deja para otro
  const TURRET_RATE = 110; // frames entre dardos de una torreta
  const TURRET_SIGHT = 12; // casillas a las que una torreta ve a alguien en su fila
  const DART_SPEED = 4;
  const GHOST_SIGHT = 8; // casillas en horizontal a las que un fantasma empieza a perseguir
  const GHOST_SIGHT_ROWS = 3; // …y filas en vertical: así cada fantasma vigila su propio piso
  const BOMB_RADIUS = 2.5; // casillas que alcanza la explosión de una bomba (contra los bichos)
  // Jefe final: el Guardián del Templo
  const BOSS_W = 96;
  const BOSS_H = 80;
  const BOSS_VISOR = [44, 72]; // franja del ojo (desde arriba del cuerpo): solo ahí hacen daño los disparos
  const BOSS_PHASES = ["fire", "water", "acid"]; // el ojo cambia de color: solo le daña ese elemento
  const BOSS_HP = 5; // impactos por fase
  const BOSS_INTRO = 90; // frames quieto al empezar
  const BOSS_SPEED = [1.2, 1.6, 2.1]; // velocidad al patrullar en cada fase
  const BOSS_DART_RATE = [150, 125, 100];
  const BOSS_ROCK_RATE = [200, 170, 140];
  const BOSS_SLAM_RATE = 420; // desde la fase 2
  const BOSS_GROUND_TIME = 100; // frames en el suelo tras estrellarse

  // Jefe del Mundo 1 (Temporada 2): el Gólem de magma. Anda por el suelo y solo le hace daño el agua:
  // hay que echarle encima (o ponerle delante) los barriles que sueltan los dispensadores.
  const GOLEM_TILE = "Ω";
  const DISPENSER_TILE = "▼";
  const GOLEM_W = 72;
  const GOLEM_H = 80;
  const GOLEM_HP = 4; // barriles de agua que aguanta
  const GOLEM_SPEED = [0.9, 1.2, 1.5, 1.9]; // según los golpes que lleva
  const GOLEM_STOMP_RATE = [320, 270, 220, 170]; // pisotón: ondas por el suelo
  const GOLEM_EMBER_RATE = [170, 145, 120, 95]; // brasas en arco
  const GOLEM_HURT = 70; // frames quieto (y sin recibir daño) tras un golpe
  const DISPENSER_DELAY = 150; // lo que tarda un dispensador en soltar otro barril

  // Marea (Temporada 2, Mundo 2): un líquido que sube desde el suelo del nivel. Se configura con
  // "tide" en el nivel; los mecanismos con kind: "drain" la hacen bajar mientras están activos.
  const TIDE_DEFAULTS = { type: "water", delay: 180, speed: 0.25, top: 1 };
  // Géiseres (Temporada 2, Mundo 4): respiraderos en el suelo que cada poco lanzan un chorro de su
  // líquido. Al personaje de ese elemento lo suben como un ventilador; a los demás los matan.
  // Una caja encima lo tapa mientras esté ahí; un barril del elemento contrario lo sella para siempre.
  // Se configura con "geyser" en el nivel: { calm, burst, stagger, steady }.
  const GEYSER_BY_TILE = { "↥": "fire", "↟": "water", "⇞": "acid" };
  const GEYSER_DEFAULTS = { calm: 150, burst: 120, stagger: 0, steady: [] };
  const GEYSER_WARN = 60; // frames antes del chorro en los que el respiradero burbujea
  const GEYSER_RISE = 10; // píxeles por frame que crece el chorro al salir
  const GEYSER_FALL = 16; // y que baja al acabar
  const GEYSER_MARGIN = 6; // píxeles de cada lado del chorro que no matan (rozarlo no cuenta)
  const DRAIN_FACTOR = 3; // un desagüe la baja este número de veces más rápido de lo que sube
  const TIDE_BARREL_DROP = 3; // casillas que baja la marea cuando le cae un barril del elemento contrario
  const FLOAT_LINE = 0.6; // parte de una caja que queda por encima de la marea cuando flota
  const FLOAT_SPEED = 2; // píxeles por frame que sube como mucho una caja flotando

  // Jefe del Mundo 2 (Temporada 2): la Hidra del aljibe. Vive en el fondo y en cada fase inunda la
  // arena con un líquido (agua, lava, ácido). Solo le hace daño quedarse en seco: el personaje de ese
  // elemento baja buceando y pisa un desagüe hasta vaciarla.
  const HYDRA_TILE = "Ψ";
  const HYDRA_W = 96;
  const HYDRA_H = 96;
  const HYDRA_PHASES = ["water", "fire", "acid"];
  const HYDRA_SPIT_RATE = [150, 125, 100]; // frames entre escupitajos, según la fase
  const HYDRA_FLOOD_DELAY = 200; // aviso antes de cada inundación
  const HYDRA_HURT = 120;

  const GAME_TITLE = "Acidito"; // nombre del juego (portada)

  // Avisos de novedades: salen en la portada, en el menú de niveles y en la pausa.
  // Para cambiarlos (o quitarlos), basta con editar esta lista.
  const NEWS = ["¡Nuevo! ¿Tienes recomendaciones? Cuéntennos", "Caza de gemas y dos arenas más"];

  // Jefe del Mundo 3 (Temporada 2): la Sombra de la mina. Flota hacia Gota o Acidito atravesando
  // las paredes; si se queda un rato a la luz de una antorcha encendida se quema (un golpe), apaga
  // esa antorcha y huye. Cada cierto tiempo apaga otra antorcha por su cuenta.
  const SHADOW_TILE = "☾";
  const SHADOW_SIZE = 56;
  const SHADOW_HP = 5;
  const SHADOW_SPEED = [0.8, 0.95, 1.1, 1.25, 1.4]; // según los golpes que lleva
  const SHADOW_SNUFF_RATE = [620, 540, 460, 380, 320]; // frames entre antorchas que apaga sola
  const SHADOW_BURN = 50; // frames a la luz de una antorcha para quemarse
  const SHADOW_HURT = 100; // frames que tarda en volver a por ellos tras un golpe

  // Jefe del Mundo 4 (Temporada 2): el Cangrejo hirviente. Persigue al que tenga más cerca por el
  // suelo, se para y abre las tenazas (pellizco); de vez en cuando salta y hace ondas. Solo le duele
  // el chorro de un géiser de un elemento, que cambia por fases: agua, lava, ácido (2 golpes cada una).
  const CRAB_TILE = "Ж";
  const CRAB_W = 88;
  const CRAB_H = 52;
  const CRAB_PHASES = ["water", "fire", "acid"];
  const CRAB_HITS_PER_PHASE = 2;
  const CRAB_HP = CRAB_PHASES.length * CRAB_HITS_PER_PHASE;
  const CRAB_SPEED = [0.9, 1, 1.1, 1.2, 1.35, 1.5]; // según los golpes que lleva
  const CRAB_REACH = 60; // a esta distancia (de centro a centro) se para a pellizcar
  const CRAB_WINDUP = 70; // frames con las tenazas abiertas antes del pellizco
  const CRAB_REST = 45; // frames quieto después del pellizco
  const CRAB_HURT = 100; // frames huyendo tras un golpe (sin recibir más)
  const CRAB_JUMP_RATE = [520, 470, 420, 380, 340, 300]; // salto con ondas

  // Jefe del Mundo 5 (Temporada 2): el Autómata de la forja. Persigue por el suelo al más cercano,
  // levanta los martillos y golpea. Su blindaje solo cede bajo una prensa: las de su arena son
  // "manual" (caen solo cuando alguien pisa su botón, en los balcones).
  const AUTO_TILE = "Ф";
  const AUTO_W = 80;
  const AUTO_H = 76;
  const AUTO_HP = 6;
  const AUTO_SPEED = [1, 1.1, 1.2, 1.35, 1.5, 1.7]; // según los golpes que lleva
  const AUTO_REACH = 64; // a esta distancia (de centro a centro) se para a golpear
  const AUTO_WINDUP = 80; // frames con los martillos arriba antes del golpe
  const AUTO_REST = 40;
  const AUTO_STUN = 110; // frames aturdido tras un prensazo
  const AUTO_RIVET_RATE = [210, 190, 170, 150, 130, 110]; // remaches que lanza en arco
  const CRUSHER_WARN_MANUAL = 12; // aviso de una prensa manual antes de caer
  const CRUSHER_BOSS_HITS = 2; // golpes al Autómata que aguanta una prensa antes de romperse

  // Jefe del Mundo 1 de la temporada 3: el Yeti de la cumbre. Persigue por el suelo al más cercano
  // (también sobre el lago congelado), da zarpazos y, de lejos, lanza bolas de nieve (a Chispa no
  // le hacen nada: las derrite). Si el agua congelada se derrite bajo él, se hunde (un golpe), sale
  // a la orilla y la vuelve a congelar con su aliento.
  const YETI_TILE = "Ш";
  const YETI_W = 72;
  const YETI_H = 80;
  const YETI_HP = 4;
  const YETI_SPEED = [0.9, 1.05, 1.2, 1.4];
  const YETI_REACH = 60;
  const YETI_WINDUP = 75;
  const YETI_REST = 40;
  const YETI_DUNK = 70; // frames hundido en el agua tras un golpe
  const YETI_BREATH = 80; // frames soplando en la orilla antes de que el lago se vuelva a congelar
  const YETI_SNOW_RATE = [220, 190, 160, 130];

  // Jefe del Mundo 2 de la temporada 3: el Ave de la tormenta. Vuela por arriba y, por turnos, bate
  // las alas (ráfagas que soplan alejándose de ella), lanza rayos sobre la columna de cada uno (bajo
  // un techo no llegan) o se lanza en picada contra alguien. Si la esquivan, se estrella y queda
  // mareada: hay que saltarle encima (aguanta 4).
  const STORM_TILE = "Ѱ";
  const STORM_W = 64;
  const STORM_H = 44;
  const STORM_HP = 4;
  const STORM_FLY_Y = 4 * T + 4; // altura a la que vuela (por debajo de la barra de vida y los avisos)
  const STORM_SPEED = [1.6, 1.9, 2.2, 2.5];
  const STORM_FLY = [150, 130, 115, 100]; // frames volando entre ataque y ataque
  const STORM_ATTACKS = ["dive", "flap", "dive", "bolt"];
  const STORM_DIVE_WARN = 60; // frames chillando antes de la picada (los últimos, ya sin apuntar)
  const STORM_DIVE_LOCK = 18;
  const STORM_DIVE_SPEED = [7, 7.5, 8, 8.5];
  const STORM_STUN = [180, 160, 145, 130]; // frames mareada en el suelo
  const STORM_RISE = 3;
  const STORM_BOLT_WARN = 75; // aviso del rayo
  const STORM_BOLT_STRIKE = 16;
  const STORM_FLAP_WARN = 60;
  const STORM_FLAP_BLOW = 110;
  const STORM_GUST = 1.6;

  // Jefe del Mundo 3 de la temporada 3: la Nube negra. Persigue a Chispa por arriba y le llueve
  // encima (la lluvia también disuelve la sal, enfría la lava y apaga antorchas). Cuando su lluvia
  // apaga una antorcha encendida, el calor la hace hervir: un golpe (aguanta 4). Chispa enciende
  // las antorchas y se la lleva detrás.
  const NIMBUS_TILE = "☈";
  const NIMBUS_W = 5 * T;
  const NIMBUS_H = 64;
  const NIMBUS_Y = 3 * T;
  const NIMBUS_HP = 4;
  const NIMBUS_SPEED = [0.9, 1.1, 1.3, 1.5];
  const NIMBUS_HURT = 130; // frames hirviendo (sin llover) tras un golpe
  const TORCH_WET = 600;

  // Jefe final del desafío (temporada 3): el Coloso de la cumbre. Flota entre las repisas con un
  // núcleo que cambia de elemento: primero de fuego, luego de agua y al final de ácido (dos golpes
  // cada uno). Solo le hacen daño los disparos de ese elemento en el núcleo, desde las repisas y
  // las nubes. En cada fase ataca con lo de un mundo: bolas de nieve (a Chispa no le hacen nada),
  // lluvia (a Chispa sí) y, al final, ráfagas y rayos.
  const COLOSSUS_TILE = "Ѫ";
  const COLOSSUS_W = 96;
  const COLOSSUS_H = 112;
  const COLOSSUS_CORE_Y = 60; // centro del núcleo, desde arriba
  const COLOSSUS_PHASES = ["fire", "water", "acid"];
  const COLOSSUS_HITS_PER_PHASE = 2;
  const COLOSSUS_HP = COLOSSUS_PHASES.length * COLOSSUS_HITS_PER_PHASE;
  const COLOSSUS_SPEED = [1.0, 1.25, 1.5];
  const COLOSSUS_HURT = 90;
  const COLOSSUS_SNOW_RATE = 110;
  const COLOSSUS_STORM_RATE = 200; // en la fase del ácido, cada cuánto alterna ráfaga y rayos // frames que una antorcha apagada por la lluvia tarda en secarse

  const FONT = '"Segoe UI", system-ui, sans-serif';
  const MECH_COLORS = ["#f2c14e", "#c86bff", "#ff6fa8", "#4fd6c8", "#f0f0f0"];

  const ELEMENTS = {
    fire: { name: "la lava", label: "lava", top: "#ffd166", body: "#ff5a1f", glow: "255,110,30", gem: "#ff4d5e" },
    water: { name: "el agua", label: "agua", top: "#a8e6ff", body: "#1f7bff", glow: "60,150,255", gem: "#4da6ff" },
    acid: { name: "el ácido", label: "ácido", top: "#d9ff7a", body: "#46c22a", glow: "120,255,60", gem: "#7dff4d" },
  };
  const LIQUID_BY_TILE = { L: "fire", "~": "water", A: "acid" };
  const GEM_BY_TILE = { r: "fire", z: "water", e: "acid" };
  const BOX_TILE = "x";
  // Barriles (Temporada 2): se empujan como cajas; al llegar a un charco del elemento contrario
  // lo convierten entero en obsidiana, que es suelo para todos. El barril se gasta.
  const BARREL_BY_TILE = { "≈": "water", "♨": "fire" };
  const MIXES_WITH = { water: "fire", fire: "water" }; // agua + lava → obsidiana
  const OBSIDIAN_TILE = "■";
  const FAN_TILE = "^";
  // Bloques que un personaje rompe al tocarlos (junto con todos los del mismo tipo pegados).
  const BREAKABLE = {
    "%": { by: "acid", burst: ["#b8ff6a", "#7a8f3a", "#d9ff7a"] }, // óxido
    "+": { by: "fire", burst: ["#e8fbff", "#9fd8ff", "#ffffff"] }, // hielo
    "=": { by: "water", burst: ["#ffffff", "#e9e2d0", "#bfe6ff"] }, // sal
    "|": { by: null, burst: ["#ffd76a", "#b8862b", "#fff3c4"] }, // cerradura: se abre con una llave
    "[": { by: null, burst: ["#8a7a62", "#5a4a33", "#ffb347"] }, // muro agrietado: lo abre una bomba
    "/": { by: null, burst: ["#c86bff", "#ffe08a", "#ffffff"] }, // sello del Guardián: se rompe al vencerlo
    "◇": { by: "fire", burst: ["#e8fbff", "#9fd8ff", "#1f7bff"], into: "~" }, // agua congelada: vuelve a ser agua
  };
  const LOCK_TILE = "|";
  const CRACKED_TILE = "[";
  const SPRING_TILE = ";";
  const CRUMBLE_TILE = "-";
  const SPIKES_TILE = ".";
  const BOSS_TILE = "{";
  const SEAL_TILE = "/";
  const FLAG_TILE = "⚑"; // bandera de control (Temporada 2)
  // Barreras de energía: sólidas para todos menos para el personaje de su elemento.
  const BARRIER_BY_TILE = { 4: "fire", 5: "water", 6: "acid" };
  // Portales: cada uno lleva a su pareja.
  const PORTAL_PAIR = { 7: "8", 8: "7", 9: "0", 0: "9" };
  const PORTAL_COLORS = { 7: "#c86bff", 8: "#c86bff", 9: "#4fd6c8", 0: "#4fd6c8" };
  const ENEMY_BY_TILE = { "@": "beetle", "&": "bat", "<": "turret", ">": "turret", "!": "hedgehog", ":": "ghost" };
  // stompable: se le puede aplastar saltando encima (al erizo duele; al fantasma no se le alcanza).
  const ENEMIES = {
    beetle: { name: "un escarabajo", w: 24, h: 18, speed: 1.2, flies: false, stompable: true },
    bat: { name: "un murciélago", w: 26, h: 16, speed: 1.8, flies: true, stompable: true },
    turret: { name: "una torreta", w: 26, h: 24, speed: 0, flies: true, stompable: true },
    hedgehog: { name: "un erizo", w: 24, h: 20, speed: 1, flies: false, stompable: false },
    ghost: { name: "un fantasma", w: 24, h: 24, speed: 0.8, flies: true, stompable: false },
  };
  const ITEM_BY_TILE = { $: "key", "*": "weapon", "?": "heart", "(": "boots", ")": "shield", "]": "bomb", "}": "swap", "¤": "lantern" };
  // Oscuridad (Temporada 2, Mundo 3): con "dark: true" en el nivel solo se ve lo que da luz.
  // Las antorchas (†) las enciende Chispa al tocarlas (o con una bola de fuego); ‡ empieza encendida.
  const TORCH_TILE = "†";
  const LIT_TORCH_TILE = "‡";
  const DARKNESS = "rgba(4,3,8,0.94)";
  const LIGHT = { chispa: 150, glow: 44, torch: 150, lantern: 120, lava: 46, acid: 30, gem: 22, door: 34, portal: 34, ghost: 44, shot: 56 };

  const CHARACTERS = [
    {
      name: "Chispa", spawn: "f", door: "1", immune: "fire", power: "Derrite el hielo",
      color: "#ff5a1f", dark: "#8f2208",
      keys: { left: "KeyA", right: "KeyD", jump: "KeyW", fire: "KeyS" }, keyLabel: "W  A  S  D", shot: "bola de fuego",
    },
    {
      name: "Gota", spawn: "w", door: "2", immune: "water", power: "Disuelve la sal",
      color: "#2a8cff", dark: "#0c3f8f",
      keys: { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", fire: "ArrowDown" }, keyLabel: "↑  ←  ↓  →", shot: "chorro de agua",
    },
    {
      name: "Acidito", spawn: "b", door: "3", immune: "acid", power: "Corroe el óxido",
      color: "#5fd12e", dark: "#226b0c",
      // I J K L, lejos de W A S D (así el teclado se atasca menos), y también el teclado numérico.
      keys: { left: ["KeyJ", "Numpad4"], right: ["KeyL", "Numpad6"], jump: ["KeyI", "Numpad8"], fire: ["KeyK", "Numpad5"] },
      keyLabel: "I  J  K  L", shot: "escupitajo de ácido",
    },
  ];

  // ---------------------------------------------------------------------------
  // Entrada
  // ---------------------------------------------------------------------------
  // En los menús vale cualquiera de las teclas de los tres personajes.
  const MENU_KEYS = {
    left: ["ArrowLeft", "KeyA", "KeyJ", "Numpad4"],
    right: ["ArrowRight", "KeyD", "KeyL", "Numpad6"],
    up: ["ArrowUp", "KeyW", "KeyI", "Numpad8"],
    down: ["ArrowDown", "KeyS", "KeyK", "Numpad5"],
    ok: ["Enter", "Space"],
    back: ["Escape"],
  };
  const GAME_KEYS = new Set(["KeyR", "KeyM", "KeyP", "KeyE", "KeyO", "KeyG", ...Object.values(MENU_KEYS).flat()]);
  for (const ch of CHARACTERS) Object.values(ch.keys).flat().forEach((k) => GAME_KEYS.add(k));

  const held = new Set();
  const pressed = new Set();
  const menuKey = (name) => MENU_KEYS[name].some((k) => pressed.has(k));
  // Una acción puede tener una tecla o varias (Acidito: I J K L o el teclado numérico).
  const keyList = (k) => (Array.isArray(k) ? k : [k]);
  const isHeld = (k) => keyList(k).some((c) => held.has(c));
  const wasPressed = (k) => keyList(k).some((c) => pressed.has(c));

  // Ratón, en coordenadas del canvas (solo se usa en los menús).
  let pointer = null;
  let pointerMoved = false;
  let clicked = false;

  function toCanvas(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  }

  const overlayOpen = () => !!(globalThis.Online?.isOpen || globalThis.Progreso?.isOpen || globalThis.Recomendaciones?.isOpen);
  // Una tecla que se aprieta: del teclado o de los botones táctiles (tactil.js, con Juego.input).
  function keyDown(code, repeat = false) {
    if (!repeat) pressed.add(code);
    held.add(code);
    sound.unlock();
    // En red, las pulsaciones se apuntan para mandarlas con las teclas del siguiente frame.
    if (net.active && !repeat) {
      if (ALL_KEYS.jump.includes(code)) net.edges |= BIT.jumpPressed;
      if (ALL_KEYS.fire.includes(code)) net.edges |= BIT.firePressed;
      if (code === "KeyR") net.edges |= BIT.retry;
    }
  }
  addEventListener("keydown", (e) => {
    if (e.target?.closest?.("input, textarea, select")) return; // escribiendo en el editor
    if (overlayOpen()) return; // con el panel online o el de progreso abierto, las teclas son suyas
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    keyDown(e.code, e.repeat);
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", () => {
    held.clear();
    if (state === "playing" && !net.active) pauseGame();
  });
  const onTouchPad = (e) => !!e.target?.closest?.("#touch-pad");
  addEventListener("pointermove", (e) => {
    if (overlayOpen() || onTouchPad(e)) return;
    pointer = toCanvas(e);
    pointerMoved = true;
  });
  addEventListener("pointerdown", (e) => {
    if (overlayOpen() || onTouchPad(e)) return; // un clic en un panel (o en los botones táctiles) no es un clic en el juego
    pointer = toCanvas(e);
    pointerMoved = true;
    clicked = true;
    sound.unlock();
  });

  // ---------------------------------------------------------------------------
  // Progreso guardado (mejor tiempo y gemas de cada nivel, y el sonido)
  // ---------------------------------------------------------------------------
  // (El nombre de la clave viene de cuando el juego se llamaba de otra forma: no se cambia para
  // que nadie pierda su progreso guardado.)
  const SAVE_KEY = "fireboy-watergirl-acidbaby-v1";

  // localStorage puede no existir o fallar (modo privado, datos bloqueados): el juego sigue sin guardar.
  function readSave() {
    try {
      return JSON.parse(globalThis.localStorage.getItem(SAVE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function writeSave() {
    try {
      globalThis.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Sin guardado: no pasa nada.
    }
  }

  // Pide al navegador que no borre el progreso por su cuenta cuando le falta espacio (Chrome y Edge
  // lo conceden sin preguntar; Firefox sacaría un aviso en mitad del juego, así que ahí no se pide).
  let persistAsked = false;
  function askPersistentStorage() {
    if (persistAsked) return;
    persistAsked = true;
    try {
      const nav = globalThis.navigator;
      if (/firefox/i.test(nav?.userAgent || "")) return;
      nav?.storage?.persist?.().catch(() => {});
    } catch {
      // No pasa nada: el código de progreso sigue sirviendo.
    }
  }

  const save = Object.assign({ levels: {}, muted: false, season: 0 }, readSave());
  let unlockAll = false; // con ?nivel=N se puede jugar cualquier nivel

  // ---------------------------------------------------------------------------
  // Temporadas: la 1 son los niveles de levels.js; la 2, los de levels2.js (por mundos)
  // ---------------------------------------------------------------------------
  const SEASONS = [
    {
      id: "t1",
      name: "Temporada 1",
      subtitle: "El templo",
      theme: "temple",
      ending: { title: "¡Superaron el templo!", text: "Chispa, Gota y Acidito llegaron juntos hasta el final." },
      worlds: [{ name: "El templo", levels: LEVELS }],
    },
    ...(typeof SEASON_2 !== "undefined" ? [SEASON_2] : []),
    ...(typeof SEASON_3 !== "undefined" ? [SEASON_3] : []),
  ].map((s) => {
    // Lista plana de niveles y, para cada uno, su mundo y su número dentro del mundo.
    const levels = [];
    const where = [];
    s.worlds.forEach((w, wi) => w.levels.forEach((lv, k) => {
      // Un nivel con salas (el desafío final) se ve en el menú por su primera sala.
      if (lv.rooms && !lv.map) lv.map = lv.rooms[0].map;
      levels.push(lv);
      where.push({ world: wi, num: k });
    }));
    return { ...s, levels, where };
  });

  // Tamaño de la vista: el del nivel más grande de todas las temporadas.
  // Modo batalla: arenas para pelear los tres (batalla.js).
  const ARENAS = typeof BATTLE_ARENAS !== "undefined" ? BATTLE_ARENAS.map((a) => ({ ...a, battle: true })) : [];
  const BATTLE_WINS = 3; // rondas que hay que ganar
  const ROUND_END_FRAMES = 150; // pausa al acabar una ronda
  const SPOT_TILE = "✦"; // en las arenas: donde aparecen objetos y gemas
  const BATTLE_ITEM_RATE = 540; // cada cuánto aparece un objeto en una arena
  const BATTLE_MAX_ITEMS = 3;
  // Caza de gemas: dos minutos; gana quien junte más gemas doradas.
  const GEM_HUNT_FRAMES = 2 * 60 * 60;
  const GEM_HUNT_RATE = 70; // cada cuánto aparece una gema
  const GEM_HUNT_MAX = 4; // gemas a la vez en la arena
  const GEM_HUNT_RESPAWN = 110; // frames fuera tras caer en un charco ajeno
  const BATTLE_MODES = [
    { id: "battle", name: "Batalla", rules: [
      "Cada uno empieza con su orbe: los disparos les quitan vidas a los rivales.",
      "Tu charco es tu refugio; caer en el de otro te saca de la ronda.",
      `Gana la ronda el último en pie y la batalla, el primero en ganar ${3} rondas.`,
    ] },
    { id: "gems", name: "Caza de gemas", rules: [
      "Dos minutos para juntar gemas doradas: aparecen por toda la arena.",
      "Un disparo hace que el rival suelte una gema; caer en un charco ajeno, también.",
      "Gana quien tenga más gemas cuando se acabe el tiempo.",
    ] },
  ];
  const allMaps = [...SEASONS.flatMap((s) => s.levels.flatMap((lv) => (lv.rooms ? lv.rooms.map((r) => r.map) : [lv.map]))), ...ARENAS.map((a) => a.map)];
  const VIEW_COLS = Math.max(...allMaps.map((m) => m[0].length));
  const VIEW_ROWS = Math.max(...allMaps.map((m) => m.length));

  let seasonIndex = 0;
  const season = () => SEASONS[seasonIndex];
  const seasonLevels = () => season().levels;

  // Los récords se guardan por nombre para que añadir niveles no los descoloque. Los de la
  // temporada 1 van tal cual (como antes de haber temporadas); los demás, con el id delante.
  const recordKey = (s, lv) => (s.id === "t1" ? lv.name : `${s.id}:${lv.name}`);
  const recordIn = (s, i) => save.levels[recordKey(s, s.levels[i])];
  const recordOf = (i) => recordIn(season(), i);
  // Una temporada se abre al terminar el último nivel de la anterior.
  const isSeasonUnlocked = (si) => unlockAll || si === 0 || !!recordIn(SEASONS[si - 1], SEASONS[si - 1].levels.length - 1)?.done;
  const isUnlocked = (i) => unlockAll || (i === 0 ? isSeasonUnlocked(seasonIndex) : !!recordOf(i - 1)?.done);
  // "Nivel 7" en la temporada 1; "2-3" (mundo 2, nivel 3) en las que van por mundos.
  // Estrellas de un nivel: completarlo, todas sus gemas y sin perder un corazón (ni volver a una
  // bandera). Se pueden ganar en partidas distintas.
  const STAR_NAMES = ["Completado", "Todas las gemas", "Sin perder un corazón"];
  function starsOf(s, i) {
    const rec = recordIn(s, i);
    const done = !!rec?.done;
    return [done, done && rec.bestGems >= levelGemTotal(i, s), done && !!rec.clean];
  }
  const starCount = (s) => s.levels.reduce((n, _, i) => n + starsOf(s, i).filter(Boolean).length, 0);
  // ---------------------------------------------------------------------------
  // Código de progreso: todo lo guardado (niveles, gemas, estrellas, récords) en un texto que se
  // puede copiar, mandar por WhatsApp y cargar en otro PC. No hace falta servidor ni cuenta.
  // ---------------------------------------------------------------------------
  // Formato (bytes, luego en base 32): versión; por cada nivel terminado, 2 bytes con un resumen
  // (hash) de su clave, 1 byte con «sin perder corazón» y las gemas, y el mejor tiempo en frames
  // (de 7 en 7 bits); al final, 2 bytes de comprobación para detectar un código mal copiado.
  // El hash hace que el código siga valiendo aunque se añadan niveles o mundos nuevos.
  const PROGRESS_VERSION = 1;
  const PROGRESS_PREFIX = "ACID";
  const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // sin I, L, O ni U para no confundirlas
  function hash16(bytesOrText) {
    let h = 0x811c9dc5;
    const list = typeof bytesOrText === "string" ? [...bytesOrText].map((c) => c.codePointAt(0)) : bytesOrText;
    for (const b of list) h = Math.imul(h ^ b, 0x01000193) >>> 0;
    return (h ^ (h >>> 16)) & 0xffff;
  }
  const allRecordKeys = () => SEASONS.flatMap((s) => s.levels.map((lv) => recordKey(s, lv)));

  function progressCode() {
    const bytes = [PROGRESS_VERSION];
    for (const key of allRecordKeys()) {
      const rec = save.levels[key];
      if (!rec?.done) continue;
      const h = hash16(key);
      bytes.push(h >> 8, h & 0xff, (rec.clean ? 0x80 : 0) | Math.min(127, rec.bestGems | 0));
      let f = Math.max(0, Math.min(2 ** 28, rec.bestFrames | 0));
      while (f >= 0x80) {
        bytes.push((f & 0x7f) | 0x80);
        f >>>= 7;
      }
      bytes.push(f);
    }
    const check = hash16(bytes);
    bytes.push(check >> 8, check & 0xff);
    // Bytes → base 32 (5 bits por letra), en grupos de 4 para que se lea mejor.
    let bits = 0;
    let acc = 0;
    let out = "";
    for (const b of bytes) {
      acc = (acc << 8) | b;
      bits += 8;
      while (bits >= 5) {
        out += B32[(acc >>> (bits - 5)) & 31];
        bits -= 5;
      }
      acc &= (1 << bits) - 1;
    }
    if (bits) out += B32[(acc << (5 - bits)) & 31];
    return [PROGRESS_PREFIX, ...out.match(/.{1,4}/g)].join("-");
  }

  // Lee un código y lo combina con lo de este PC: de cada nivel se queda lo mejor (nunca se
  // pierde nada). Devuelve { ok, levels, improved } o { ok: false, error }.
  function loadProgressCode(text) {
    const bad = { ok: false, error: "Ese código no es válido. Revisen que esté completo." };
    let clean = String(text || "").toUpperCase();
    // Si pegan el enlace entero, se toma lo que va después de «progreso=».
    const fromLink = clean.match(/PROGRESO=([0-9A-Z-]+)/);
    if (fromLink) clean = fromLink[1];
    clean = clean.replace(/[\s-]/g, "");
    if (!clean.startsWith(PROGRESS_PREFIX)) return bad;
    // Letras que se confunden al copiarlo a mano: O por 0, I y L por 1.
    clean = clean.slice(PROGRESS_PREFIX.length).replace(/O/g, "0").replace(/[IL]/g, "1");
    const bytes = [];
    let bits = 0;
    let acc = 0;
    for (const ch of clean) {
      const v = B32.indexOf(ch);
      if (v < 0) return bad;
      acc = (acc << 5) | v;
      bits += 5;
      if (bits >= 8) {
        bytes.push((acc >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
      acc &= (1 << bits) - 1;
    }
    if (bytes.length < 3) return bad;
    const body = bytes.slice(0, -2);
    if (hash16(body) !== ((bytes[bytes.length - 2] << 8) | bytes[bytes.length - 1])) return bad;
    if (body[0] !== PROGRESS_VERSION) return { ok: false, error: "Ese código es de otra versión del juego." };
    const byHash = new Map(allRecordKeys().map((k) => [hash16(k), k]));
    const found = [];
    let at = 1;
    while (at < body.length) {
      if (at + 3 > body.length) return bad;
      const h = (body[at] << 8) | body[at + 1];
      const gemsByte = body[at + 2];
      at += 3;
      let frames = 0;
      let shift = 0;
      for (;;) {
        if (at >= body.length || shift > 28) return bad;
        const b = body[at++];
        frames += (b & 0x7f) * 2 ** shift;
        shift += 7;
        if (!(b & 0x80)) break;
      }
      found.push({ key: byHash.get(h), clean: !!(gemsByte & 0x80), gems: gemsByte & 0x7f, frames });
    }
    let improved = 0;
    for (const r of found) {
      if (!r.key) continue; // un nivel que este PC no conoce: se ignora
      const prev = save.levels[r.key];
      const next = {
        done: true,
        bestFrames: prev?.done ? Math.min(prev.bestFrames, r.frames) : r.frames,
        bestGems: Math.max(prev?.bestGems || 0, r.gems),
        clean: !!prev?.clean || r.clean,
      };
      if (!prev?.done || next.bestFrames !== prev.bestFrames || next.bestGems !== prev.bestGems || next.clean !== !!prev.clean) improved++;
      save.levels[r.key] = next;
    }
    writeSave();
    return { ok: true, levels: found.filter((r) => r.key).length, improved };
  }

  function progressSummary() {
    const levels = allRecordKeys().filter((k) => save.levels[k]?.done).length;
    const stars = SEASONS.reduce((n, s) => n + starCount(s), 0);
    return { levels, stars };
  }

  const levelNumber = (i) => (seasonIndex === 0 ? String(i + 1) : `${season().where[i].world + 1}-${season().where[i].num + 1}`);

  // ---------------------------------------------------------------------------
  // Sonido (sintetizado con WebAudio, sin archivos)
  // ---------------------------------------------------------------------------
  const sound = (() => {
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    let ac = null;
    let master = null;
    let noiseBuffer = null;

    // El navegador solo deja crear el audio tras una pulsación del jugador.
    function unlock() {
      if (!AudioCtx) return;
      if (!ac) {
        ac = new AudioCtx();
        master = ac.createGain();
        master.gain.value = save.muted ? 0 : 0.35;
        master.connect(ac.destination);
        noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (ac.state === "suspended") ac.resume();
    }

    function envelope(vol, start, dur) {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      g.connect(master);
      return g;
    }

    function tone(freq, dur, { type = "square", vol = 0.2, to = freq, delay = 0 } = {}) {
      const start = ac.currentTime + delay;
      const osc = ac.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + dur);
      osc.connect(envelope(vol, start, dur));
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }

    function noise(dur, { vol = 0.2, freq = 1000, filter = "bandpass", delay = 0 } = {}) {
      const start = ac.currentTime + delay;
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const f = ac.createBiquadFilter();
      f.type = filter;
      f.frequency.value = freq;
      src.connect(f);
      f.connect(envelope(vol, start, dur));
      src.start(start, Math.random() * 0.5);
      src.stop(start + dur + 0.02);
    }

    const effects = {
      jump: () => tone(330, 0.12, { vol: 0.07, to: 620 }),
      gem: () => {
        tone(1046, 0.1, { type: "triangle", vol: 0.22 });
        tone(1568, 0.22, { type: "triangle", vol: 0.2, delay: 0.07 });
      },
      death: () => {
        tone(280, 0.6, { type: "sawtooth", vol: 0.16, to: 50 });
        noise(0.35, { vol: 0.25, freq: 600 });
      },
      win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, { type: "triangle", vol: 0.2, delay: i * 0.1 })),
      press: () => tone(180, 0.07, { vol: 0.1, to: 120 }),
      release: () => tone(140, 0.06, { vol: 0.07, to: 190 }),
      lever: () => {
        noise(0.05, { vol: 0.25, freq: 2500 });
        tone(400, 0.08, { type: "triangle", vol: 0.12, to: 300, delay: 0.03 });
      },
      wind: () => noise(0.45, { vol: 0.12, freq: 700, filter: "lowpass" }),
      "%": () => noise(0.25, { vol: 0.14, freq: 3500, filter: "highpass" }), // óxido que burbujea
      "+": () => {
        tone(2093 + Math.random() * 600, 0.12, { type: "sine", vol: 0.08 }); // hielo que tintinea
        noise(0.12, { vol: 0.08, freq: 5000, filter: "highpass" });
      },
      "=": () => noise(0.16, { vol: 0.16, freq: 1600 }), // sal que cruje
      "|": () => {
        tone(520, 0.08, { vol: 0.1 }); // cerradura que se abre
        tone(780, 0.14, { type: "triangle", vol: 0.12, delay: 0.06 });
      },
      portal: () => {
        tone(300, 0.25, { type: "sine", vol: 0.15, to: 1200 });
        noise(0.2, { vol: 0.06, freq: 2000 });
      },
      shot: () => noise(0.12, { vol: 0.12, freq: 1200, filter: "lowpass" }),
      hit: () => tone(200, 0.1, { vol: 0.1, to: 80 }),
      stomp: () => tone(260, 0.12, { type: "triangle", vol: 0.18, to: 90 }),
      hurt: () => {
        tone(440, 0.18, { type: "sawtooth", vol: 0.12, to: 180 });
        noise(0.12, { vol: 0.12, freq: 900 });
      },
      pickup: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.1, { type: "triangle", vol: 0.14, delay: i * 0.05 })),
      heart: () => [523, 784].forEach((f, i) => tone(f, 0.16, { type: "sine", vol: 0.18, delay: i * 0.08 })),
      jump2: () => tone(520, 0.12, { vol: 0.07, to: 980 }),
      swap: () => [392, 523, 659, 523, 392].forEach((f, i) => tone(f * 1.5, 0.1, { type: "sine", vol: 0.12, delay: i * 0.05 })),
      bossHit: () => {
        tone(220, 0.15, { type: "square", vol: 0.14, to: 110 });
        noise(0.1, { vol: 0.12, freq: 1500 });
      },
      clink: () => tone(1800, 0.06, { type: "triangle", vol: 0.06, to: 1500 }),
      roar: () => {
        tone(110, 0.8, { type: "sawtooth", vol: 0.18, to: 55 });
        noise(0.6, { vol: 0.15, freq: 250, filter: "lowpass" });
      },
      "/": () => tone(880 + Math.random() * 400, 0.12, { type: "sine", vol: 0.08 }), // el sello se deshace
      spring: () => tone(180, 0.35, { type: "triangle", vol: 0.2, to: 900 }),
      crumble: () => noise(0.3, { vol: 0.16, freq: 400, filter: "lowpass" }),
      shield: () => {
        tone(1400, 0.15, { type: "triangle", vol: 0.12, to: 900 });
        noise(0.08, { vol: 0.08, freq: 4000, filter: "highpass" });
      },
      dart: () => noise(0.06, { vol: 0.06, freq: 3000 }),
      boom: () => {
        noise(0.7, { vol: 0.35, freq: 300, filter: "lowpass" });
        tone(90, 0.5, { type: "sawtooth", vol: 0.12, to: 40 });
      },
      "[": () => noise(0.15, { vol: 0.1, freq: 600, filter: "lowpass" }), // trozos del muro agrietado
      move: () => tone(660, 0.04, { vol: 0.05 }),
      select: () => {
        tone(660, 0.06, { vol: 0.08 });
        tone(990, 0.1, { vol: 0.08, delay: 0.05 });
      },
      locked: () => tone(150, 0.18, { type: "sawtooth", vol: 0.1, to: 110 }),
      torch: () => {
        noise(0.35, { vol: 0.14, freq: 900, filter: "bandpass" }); // fuego que prende
        tone(220, 0.25, { type: "triangle", vol: 0.1, to: 440 });
      },
      flood: () => {
        noise(1.2, { vol: 0.16, freq: 220, filter: "lowpass" }); // rugido del líquido que sube
        tone(70, 0.9, { type: "sine", vol: 0.15, to: 90 });
      },
      drain: () => {
        noise(0.8, { vol: 0.14, freq: 600, filter: "bandpass" }); // gorgoteo
        tone(300, 0.5, { type: "sine", vol: 0.1, to: 120 });
      },
      geyser: () => {
        noise(0.9, { vol: 0.16, freq: 1400, filter: "bandpass" }); // chorro que sale con fuerza
        tone(90, 0.5, { type: "sine", vol: 0.12, to: 180 });
      },
      hiss: () => {
        noise(0.6, { vol: 0.2, freq: 4500, filter: "highpass" }); // vapor
        tone(140, 0.4, { type: "triangle", vol: 0.12, to: 70 });
      },
      flag: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, { type: "triangle", vol: 0.14, delay: i * 0.07 })),
      respawn: () => {
        tone(400, 0.3, { type: "sine", vol: 0.14, to: 900 });
        noise(0.15, { vol: 0.05, freq: 3000, filter: "highpass" });
      },
    };

    return {
      unlock,
      play(name) {
        if (ac && !save.muted) effects[name]();
      },
      toggleMute() {
        save.muted = !save.muted;
        writeSave();
        if (master) master.gain.value = save.muted ? 0 : 0.35;
      },
    };
  })();

  // ---------------------------------------------------------------------------
  // Estado
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  // W × H es la vista (el lienzo): igual para todos los niveles, del tamaño del más grande, para
  // que al cambiar de nivel o de temporada nada cambie de tamaño. El nivel (LW × LH) va centrado
  // en ella (desplazado OX, OY) y el resto se rellena de pared. En el editor, la vista es el nivel.
  let W = 0;
  let H = 0;
  let LW = 0;
  let LH = 0;
  let OX = 0;
  let OY = 0;

  let state = "title"; // title (menú principal) | help | levels | editor | playing | paused | dead | won | ending
  let testLevel = null; // nivel del editor que se está probando (null: niveles del juego)
  let levelIndex = 0; // dentro de la temporada elegida
  let titleIndex = 0; // temporada marcada en la portada
  let menuIndex = 0; // opción marcada en el menú de pausa
  let mainIndex = 0; // opción marcada en el menú principal
  let lastResult = null; // qué récords se batieron en la última victoria
  let level = null;
  let grid = [];
  let liquids = [];
  let breakables = [];
  let dissolving = new Map(); // "c,r" -> { c, r, t, max }
  let barriers = [];
  let fans = [];
  let doors = {};
  let players = [];
  let boxes = [];
  let gems = [];
  let mechs = [];
  let portals = [];
  let enemies = [];
  let items = [];
  let shots = [];
  let darts = []; // dardos de las torretas
  let springs = [];
  let crumbles = []; // tablones frágiles: { c, r, t (frames hasta caer), gone (frames hasta volver) }
  let spikes = [];
  let flags = []; // banderas de control: { c, r, on }
  let obsidian = []; // casillas de obsidiana: { c, r, age } (age: frames desde que se formó)
  let checkpoint = null; // copia del nivel al encender la última bandera (para volver ahí al caer)
  let retries = 0; // veces que se ha vuelto a una bandera en este intento
  let cleanRun = true; // nadie ha perdido un corazón ni ha vuelto a una bandera (tercera estrella)
  let toast = null; // aviso breve en pantalla: { text, frames }
  let boss = null; // jefe final (si el nivel tiene)
  let golem = null; // Gólem de magma (jefe del Mundo 1 de la temporada 2)
  let crab = null; // el Cangrejo hirviente (jefe del Mundo 4 de la temporada 2)
  let automaton = null; // el Autómata de la forja (jefe del Mundo 5 de la temporada 2)
  let yeti = null; // el Yeti de la cumbre (jefe del Mundo 1 de la temporada 3)
  let storm = null; // el Ave de la tormenta (jefe del Mundo 2 de la temporada 3)
  let nimbus = null; // la Nube negra (jefe del Mundo 3 de la temporada 3)
  let colossus = null; // el Coloso de la cumbre (jefe final del desafío)
  let torches = []; // antorchas: { c, r, lit }
  let shade = null; // la Sombra de la mina (jefe del Mundo 3 de la temporada 2)
  let hydra = null; // la Hidra del aljibe (jefe del Mundo 2 de la temporada 2)
  let tide = null; // marea: { type, y (superficie, px), bottom, top, speed, delay, draining }
  let dispensers = []; // sueltan barriles de agua: { c, r, wait }
  let clouds = []; // nubes: { c, r }
  let stormClouds = []; // nubarrones: { c, r }
  let rain = null; // lluvia de los nubarrones: { t, pouring, warn, cfg }
  let thunder = null; // truenos que electrifican el metal: { t, zapping, warn, cfg }
  let gust = null; // ráfagas de viento: { t, dir, blowing, warn, cfg }
  let geysers = []; // { c, r, type, t, offset, steady, h (alto del chorro, px), max, warn, plugged }
  let rocks = []; // rocas que suelta el jefe
  let waves = []; // ondas de choque cuando se estrella contra el suelo
  let shake = 0; // frames que le quedan a la sacudida de pantalla
  let bossDefeatedAt = 0; // levelFrames en que cayó el jefe (para el mensaje)
  let particles = [];
  let background = null;
  let tick = 0;
  // Batalla en curso (null fuera del modo batalla): arena, puntos de cada uno, ronda y fin de ronda.
  let battle = null;
  let arenaIndex = 0; // arena marcada en el menú de batalla
  let modeIndex = 0; // modo marcado en el menú de batalla (0 batalla, 1 caza de gemas)
  let spots = []; // puntos de la arena donde aparecen objetos y gemas: { c, r }
  let endingPage = 0; // 0: la tabla de la temporada; 1: los créditos (si la temporada los trae)
  let creditsStart = 0;
  let levelFrames = 0;
  let deadTimer = 0;
  let deathMessage = "";

  // ---------------------------------------------------------------------------
  // Mapa
  // ---------------------------------------------------------------------------
  function tileAt(c, r) {
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return "#";
    return grid[r][c];
  }

  function isSolidTile(t) {
    return t === "#" || t === OBSIDIAN_TILE || t === CRUMBLE_TILE || t === ICE_FLOOR_TILE || t === METAL_TILE || t in BREAKABLE || t in LIQUID_BY_TILE || t in BARRIER_BY_TILE || t in GEYSER_BY_TILE;
  }

  // Como isSolidTile, pero cada personaje atraviesa la barrera de su elemento.
  function isSolidFor(t, body) {
    if (t in BARRIER_BY_TILE && body?.kind === "player") return body.ch.immune !== BARRIER_BY_TILE[t];
    return isSolidTile(t);
  }

  function makeBody(kind, x, y, w, h) {
    return { kind, x, y, w, h, vx: 0, vy: 0, remX: 0, remY: 0 };
  }

  // Niveles con salas (el desafío final): se juegan una tras otra sin volver al menú. Cada sala es
  // un nivel completo (mapa, jefe…); al llegar a las puertas se pasa a la siguiente con las mismas
  // vidas y el mismo reloj. Al caer se vuelve al principio de la sala (o a su bandera).
  let roomIndex = 0;
  function roomData(base, k) {
    const room = base.rooms[k];
    // En la primera sala se ve el consejo del desafío; en las demás, el de la sala.
    return { ...room, name: base.name, hint: k === 0 ? base.hint : room.hint, roomName: room.name, base, room: k, rooms: base.rooms.length };
  }
  // Lo que se carga de un nivel: el nivel tal cual o, si tiene salas, la sala en la que se va.
  function levelData(base, k = 0) {
    roomIndex = base.rooms ? k : 0;
    return base.rooms ? roomData(base, roomIndex) : base;
  }

  function loadLevel(index, room = 0) {
    loadLevelData(levelData(seasonLevels()[index], room));
  }

  // Carga un nivel. Con lenient (el editor) no lanza errores: devuelve la lista de problemas
  // y carga lo que puede, para poder ver mapas a medio hacer.
  function loadLevelData(data, lenient = false) {
    level = data;
    const where = `Nivel "${level.name}"`;
    const problems = [];
    const fail = (msg) => {
      if (!lenient) throw new Error(`${where}: ${msg}`);
      problems.push(msg);
    };
    const rows = level.map;
    rows.forEach((row, r) => {
      // Las casillas nuevas usan símbolos de un solo carácter (⚑); un emoji ocupa dos y descuadra el mapa.
      if (/[\uD800-\uDFFF]/.test(row)) fail(`la fila ${r} tiene un emoji: usa símbolos simples (como ⚑)`);
      if (row.length !== rows[0].length) fail(`la fila ${r} mide ${row.length} y debería medir ${rows[0].length}`);
    });

    grid = rows.map((row) => row.padEnd(rows[0].length, " ").split(""));
    liquids = [];
    breakables = [];
    dissolving = new Map();
    barriers = [];
    fans = [];
    doors = {};
    boxes = [];
    gems = [];
    portals = [];
    enemies = [];
    items = [];
    shots = [];
    darts = [];
    springs = [];
    crumbles = [];
    spikes = [];
    flags = [];
    obsidian = [];
    cleanRun = true;
    checkpoint = null;
    retries = 0;
    toast = null;
    boss = null;
    golem = null;
    crab = null;
    automaton = null;
    yeti = null;
    storm = null;
    nimbus = null;
    colossus = null;
    hydra = null;
    torches = [];
    shade = null;
    dispensers = [];
    geysers = [];
    clouds = [];
    stormClouds = [];
    spots = [];
    rocks = [];
    waves = [];
    shake = 0;
    bossDefeatedAt = 0;
    const spawns = {};

    const mechById = new Map();
    mechs = Object.entries(level.mechanisms || {}).map(([id, def], i) => {
      const m = {
        id,
        def,
        need: def.need || 1,
        color: def.color || MECH_COLORS[i % MECH_COLORS.length],
        cells: [],
        triggers: [],
        ox: 0,
        oy: 0,
        collidable: true,
        leverOn: false,
        active: false,
        pressedCount: 0,
        phase: "rest", // prensas: rest | warn | slam | hold | rise
        t: 0,
      };
      mechById.set(id, m);
      return m;
    });

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const t = grid[r][c];
        if (t === "#" || t === " " || t === ICE_FLOOR_TILE || t === METAL_TILE) continue;
        if (t === SPOT_TILE) {
          spots.push({ c, r }); // se queda en el mapa (no es sólido ni se ve)
          continue;
        }
        if (t === STORMCLOUD_TILE) {
          stormClouds.push({ c, r }); // se queda en el mapa (no es sólido)
          continue;
        }
        if (t === CLOUD_TILE) {
          clouds.push({ c, r }); // se queda en el mapa: lo usa cloudUnder
          continue;
        }
        if (t in LIQUID_BY_TILE) {
          liquids.push({ c, r, type: LIQUID_BY_TILE[t] });
          continue;
        }
        if (t in BREAKABLE) {
          breakables.push({ c, r, type: t });
          continue;
        }
        if (t in BARRIER_BY_TILE) {
          barriers.push({ c, r, type: BARRIER_BY_TILE[t] });
          continue;
        }
        if (t in GEYSER_BY_TILE) {
          geysers.push({ c, r, type: GEYSER_BY_TILE[t], t: 0, offset: 0, steady: false, h: 0, max: 0, warn: false, plugged: false });
          continue;
        }
        if (t === CRUMBLE_TILE) {
          crumbles.push({ c, r, t: 0, gone: 0 });
          continue;
        }
        if (t === OBSIDIAN_TILE) {
          obsidian.push({ c, r, age: 1e9 }); // (no Infinity: el estado tiene que poder viajar como JSON)
          continue;
        }
        grid[r][c] = " ";
        if (t === SPRING_TILE) {
          springs.push({ c, r, squash: 0 });
          continue;
        }
        if (t === BOSS_TILE) {
          boss = makeBoss(c, r);
          continue;
        }
        if (t === SPIKES_TILE) {
          spikes.push({ c, r });
          continue;
        }
        if (t === FLAG_TILE) {
          flags.push({ c, r, on: false });
          continue;
        }
        if (t === SHADOW_TILE) {
          shade = makeShade(c, r);
          continue;
        }
        if (t === TORCH_TILE || t === LIT_TORCH_TILE) {
          torches.push({ c, r, lit: t === LIT_TORCH_TILE });
          continue;
        }
        if (t === GOLEM_TILE) {
          golem = makeGolem(c, r);
          continue;
        }
        if (t === CRAB_TILE) {
          crab = { c, r }; // se completa al final, cuando ya hay géiseres
          continue;
        }
        if (t === AUTO_TILE) {
          automaton = makeAutomaton(c, r);
          continue;
        }
        if (t === YETI_TILE) {
          yeti = { c, r }; // se completa al final, cuando ya se conoce el lago
          continue;
        }
        if (t === COLOSSUS_TILE) {
          colossus = { c, r }; // se completa al final, junto con sus ráfagas
          continue;
        }
        if (t === NIMBUS_TILE) {
          nimbus = { c, r }; // se completa al final, cuando ya se conocen las antorchas
          continue;
        }
        if (t === STORM_TILE) {
          storm = { c, r }; // se completa al final, junto con sus ráfagas
          continue;
        }
        if (t === HYDRA_TILE) {
          hydra = { c, r }; // se completa al final, cuando ya hay marea
          continue;
        }
        if (t === DISPENSER_TILE) {
          dispensers.push({ c, r, wait: 0 });
          continue;
        }
        if (CHARACTERS.some((ch) => ch.spawn === t)) spawns[t] = { c, r };
        else if (CHARACTERS.some((ch) => ch.door === t)) doors[t] = { c, r };
        else if (t in GEM_BY_TILE) gems.push({ c, r, type: GEM_BY_TILE[t], taken: false });
        else if (t === BOX_TILE) boxes.push(makeBody("box", c * T + (T - BOX) / 2, (r + 1) * T - BOX, BOX, BOX));
        else if (t in BARREL_BY_TILE) {
          boxes.push(Object.assign(makeBody("box", c * T + (T - BOX) / 2, (r + 1) * T - BOX, BOX, BOX), { fill: BARREL_BY_TILE[t] }));
        }
        else if (t === FAN_TILE) fans.push({ c, r, mech: null, on: true, top: r });
        else if (t in PORTAL_PAIR) portals.push({ c, r, id: t });
        else if (t in ITEM_BY_TILE) items.push({ c, r, type: ITEM_BY_TILE[t], taken: false });
        else if (t in ENEMY_BY_TILE) {
          const kind = ENEMY_BY_TILE[t];
          const { w, h, speed } = ENEMIES[kind];
          enemies.push(
            Object.assign(makeBody("enemy", c * T + (T - w) / 2, (r + 1) * T - h, w, h), {
              type: kind,
              vx: -speed,
              alive: true,
              facing: t === ">" ? 1 : -1, // hacia dónde dispara una torreta
              cooldown: TURRET_RATE / 2,
              anim: 0,
            }),
          );
        }
        else if (mechById.get(t)?.def.kind === "fan") fans.push({ c, r, mech: mechById.get(t), on: false, top: r });
        else if (mechById.has(t)) mechById.get(t).cells.push({ c, r });
        else if (mechById.has(t.toLowerCase())) mechById.get(t.toLowerCase()).triggers.push({ c, r, pressed: false, angle: -0.6 });
        else fail(`carácter desconocido "${t}" en la fila ${r}, columna ${c}`);
      }
    }

    for (const m of mechs) {
      const drain = m.def.kind === "drain"; // desagüe: solo botón o palanca, sin casillas
      // Cintas y prensas funcionan solas; con botón o palanca, la cinta cambia de sentido y la prensa se para.
      const auto = m.def.kind === "belt" || m.def.kind === "crusher";
      if (!drain && !m.cells.length && !fans.some((f) => f.mech === m)) fail(`el mecanismo "${m.id}" no tiene casillas en el mapa`);
      if (!m.triggers.length && !auto) fail(`el mecanismo "${m.id}" no tiene botón/palanca "${m.id.toUpperCase()}"`);
      if (drain && !level.tide) fail(`el desagüe "${m.id}" no sirve de nada sin marea ("tide")`);
      if (m.def.kind === "fan" || drain) continue;
      if (auto) {
        m.def = { ...m.def, move: [0, 0] };
        if (m.def.kind === "crusher") m.t = -(m.def.offset || 0); // desfase entre prensas
        continue;
      }
      if (!m.def.move) {
        fail(`el mecanismo "${m.id}" necesita "move" (o kind: "fan")`);
        m.def = { ...m.def, move: [0, 0] };
      } else if (m.def.move[0] && m.def.move[1]) {
        fail(`el mecanismo "${m.id}" solo puede moverse en horizontal o en vertical`);
      }
    }
    for (const p of portals) {
      const pairs = portals.filter((o) => o.id === PORTAL_PAIR[p.id]);
      if (pairs.length !== 1 || portals.filter((o) => o.id === p.id).length !== 1) {
        fail(`el portal "${p.id}" necesita exactamente una pareja "${PORTAL_PAIR[p.id]}"`);
      }
      p.pair = pairs[0] || null;
    }

    players = CHARACTERS.flatMap((ch) => {
      const s = spawns[ch.spawn];
      if (!doors[ch.door] && !level.battle) fail(`falta la puerta de ${ch.name} ("${ch.door}")`);
      if (!s) {
        fail(`falta el inicio de ${ch.name} ("${ch.spawn}")`);
        return [];
      }
      return Object.assign(makeBody("player", s.c * T + (T - PW) / 2, (s.r + 1) * T - PH, PW, PH), {
        ch,
        facing: 1,
        onGround: true,
        pushing: false,
        coyote: 0,
        jumpBuffer: 0,
        anim: 0,
        alive: true,
        inDoor: false,
        inWind: false,
        hearts: MAX_HEARTS,
        hurt: 0, // frames de invencibilidad que quedan
        shotCooldown: 0,
        inv: { keys: 0, weapon: false, boots: false, shield: 0, bombs: 0, lantern: false },
        controls: ch.keys,
        controlLabel: ch.keyLabel,
        swapFlash: 0, // frames que se enseñan sus teclas encima tras un cambio de personaje
        airJumps: 0, // saltos en el aire que le quedan (botas)
        springing: false, // lanzado por un muelle: soltar el salto no lo frena
      });
    });

    tide = null;
    if (level.tide) {
      const cfg = { ...TIDE_DEFAULTS, ...level.tide };
      if (!ELEMENTS[cfg.type]) fail(`la marea tiene que ser de "water", "fire" o "acid" (no "${cfg.type}")`);
      const bottom = (grid.length - 1) * T;
      tide = {
        type: ELEMENTS[cfg.type] ? cfg.type : "water",
        bottom,
        y: bottom - (cfg.start || 0) * T, // superficie: empieza en el suelo (o "start" filas por encima)
        top: cfg.top * T, // no sube más arriba de esta fila
        speed: cfg.speed,
        delay: cfg.delay,
        draining: false,
      };
    }

    rain = null;
    if (stormClouds.length) {
      const cfg = { ...RAIN_DEFAULTS, ...level.rain };
      rain = { t: -(cfg.offset || 0), pouring: false, warn: false, cfg };
    } else if (level.rain) fail('hay "rain" pero el mapa no tiene nubarrones (▓)');
    thunder = null;
    if (grid.some((row) => row.includes(METAL_TILE))) {
      const cfg = { ...THUNDER_DEFAULTS, ...level.thunder };
      thunder = { t: -(cfg.offset || 0), zapping: false, warn: false, cfg };
    } else if (level.thunder) fail('hay "thunder" pero el mapa no tiene suelo de metal (≡)');

    gust = null;
    if (level.gust) {
      const cfg = { ...GUST_DEFAULTS, ...level.gust };
      if (cfg.dir !== 1 && cfg.dir !== -1 && cfg.dir !== "alternate") fail('las ráfagas van con dir 1, -1 o "alternate"');
      gust = { t: -(cfg.offset || 0), dir: cfg.dir === -1 ? -1 : 1, blowing: false, warn: false, cfg };
    }

    if (geysers.length) {
      const cfg = { ...GEYSER_DEFAULTS, ...level.geyser };
      const steady = [].concat(cfg.steady || []);
      for (const el of steady) if (!ELEMENTS[el]) fail(`"steady" de los géiseres solo admite "water", "fire" o "acid" (no "${el}")`);
      geysers.forEach((g, i) => {
        g.offset = i * (cfg.stagger || 0);
        g.steady = steady.includes(g.type);
        g.calm = Math.max(1, cfg.calm);
        g.burst = Math.max(1, cfg.burst);
      });
    } else if (level.geyser) fail("hay \"geyser\" pero el mapa no tiene géiseres (↥ ↟ ⇞)");

    if (colossus) {
      if (level.gust) fail("el Coloso hace sus propias ráfagas: quiten \"gust\" del nivel");
      colossus = makeColossus(colossus.c);
      gust = { t: 0, dir: 1, blowing: false, warn: false, boss: true, cfg: { ...GUST_DEFAULTS, strength: STORM_GUST } };
    }
    if (nimbus) {
      if (!torches.length) fail("la Nube negra necesita al menos una antorcha (†)");
      nimbus = makeNimbus(nimbus.c);
    }
    if (storm) {
      if (level.gust) fail("el Ave de la tormenta hace sus propias ráfagas: quiten \"gust\" del nivel");
      storm = makeStorm(storm.c, storm.r);
      gust = { t: 0, dir: 1, blowing: false, warn: false, boss: true, cfg: { ...GUST_DEFAULTS, strength: STORM_GUST } };
    }
    if (yeti) {
      if (!breakables.some((b) => b.type === FROZEN_TILE)) fail("el Yeti necesita un lago de agua congelada (◇)");
      yeti = makeYeti(yeti.c, yeti.r);
    }
    if (automaton && !mechs.some((m) => m.def.kind === "crusher")) fail("el Autómata necesita al menos una prensa (kind: \"crusher\")");
    if (crab) {
      for (const el of CRAB_PHASES) {
        if (!geysers.some((g) => g.type === el)) fail(`el Cangrejo necesita al menos un géiser de ${ELEMENTS[el].label}`);
      }
      crab = makeCrab(crab.c, crab.r);
    }

    if (hydra) {
      if (!tide || !mechs.some((m) => m.def.kind === "drain")) fail("la Hidra necesita marea (\"tide\") y al menos un desagüe");
      hydra = makeHydra(hydra.c, hydra.r);
      if (tide) {
        tide.type = HYDRA_PHASES[0];
        tide.delay = HYDRA_FLOOD_DELAY;
      }
    }

    LW = grid[0].length * T;
    LH = grid.length * T;
    const editing = state === "editor";
    W = editing ? LW : Math.max(VIEW_COLS * T, LW);
    H = editing ? LH : Math.max(VIEW_ROWS * T, LH);
    // Centrado, en casillas enteras cuando se puede (así el relleno de pared casa con el nivel).
    OX = Math.floor((W - LW) / 2 / (T / 2)) * (T / 2);
    OY = Math.floor((H - LH) / 2 / (T / 2)) * (T / 2);
    canvas.width = W;
    canvas.height = H;
    fitCanvas();
    background = buildBackground();
    particles = [];
    levelFrames = 0;
    return problems;
  }

  function restartLevel() {
    if (battle) {
      startBattle(battle.arena, battle.mode);
      return;
    }
    loadLevelData(levelData(testLevel || seasonLevels()[levelIndex]));
    state = "playing";
  }

  // ---------------------------------------------------------------------------
  // Modo batalla: los tres contra todos en una arena. Cada uno empieza con su orbe; los disparos
  // les quitan vidas a los rivales y caer en un charco ajeno saca de la ronda. Gana la ronda el
  // último en pie y la batalla, el primero en ganar BATTLE_WINS rondas.
  // ---------------------------------------------------------------------------
  function startBattle(i, mode = "battle") {
    testLevel = null;
    battle = {
      arena: i,
      mode,
      scores: CHARACTERS.map(() => 0),
      round: 1,
      roundEnd: 0,
      roundWinner: -1,
      over: false,
      seed: 12345 + i * 977, // sorteo de objetos y gemas: igual en los tres PCs
      itemTimer: BATTLE_ITEM_RATE,
      timeLeft: mode === "gems" ? GEM_HUNT_FRAMES : 0,
      gems: [], // gemas doradas en la arena: { c, r }
      gemTimer: 30,
    };
    loadBattleRound();
  }

  // Número al azar 0..n-1, el mismo en los tres PCs (la semilla va en el estado de la batalla).
  function battleRand(n) {
    battle.seed = (Math.imul(battle.seed, 1103515245) + 12345) >>> 0;
    return (battle.seed >>> 16) % n;
  }

  // Un punto libre de la arena (sin objeto ni gema), o null.
  function freeSpot() {
    const free = spots.filter((sp) => !items.some((it) => !it.taken && it.c === sp.c && it.r === sp.r) && !battle.gems.some((g) => g.c === sp.c && g.r === sp.r));
    return free.length ? free[battleRand(free.length)] : null;
  }

  // Caza de gemas: pierde una gema (si tiene) y la gema vuelve a aparecer en otro sitio.
  function loseGem(p) {
    const i = players.indexOf(p);
    if (battle.scores[i] <= 0) return;
    battle.scores[i]--;
    const sp = freeSpot();
    if (sp) battle.gems.push({ c: sp.c, r: sp.r });
    burst(p.x + p.w / 2, p.y, ["#ffe08a", "#fff3c4", "#ffffff"], 14);
  }

  function loadBattleRound() {
    loadLevelData(ARENAS[battle.arena]);
    for (const p of players) {
      p.inv.weapon = true;
      p.home = { x: p.x, y: p.y }; // en la Caza de gemas se reaparece aquí
    }
    battle.roundEnd = 0;
    battle.roundWinner = -1;
    if (battle.round > 1) levelFrames = HINT_FRAMES; // el consejo de la arena, solo en la primera ronda
    state = "playing";
    toast = { text: battle.mode === "gems" ? "¡A cazar gemas! Dos minutos" : `Ronda ${battle.round}: ¡a pelear!`, frames: TOAST_FRAMES / 2 };
  }

  // De vez en cuando aparece un objeto (corazón, escudo o botas) en un punto libre de la arena.
  function spawnBattleItems() {
    if (!spots.length || --battle.itemTimer > 0) return;
    battle.itemTimer = BATTLE_ITEM_RATE;
    if (items.filter((it) => !it.taken).length >= BATTLE_MAX_ITEMS) return;
    const sp = freeSpot();
    if (!sp) return;
    const kinds = battle.mode === "gems" ? ["shield", "boots"] : ["heart", "shield", "boots"];
    items = items.filter((it) => !it.taken);
    items.push({ c: sp.c, r: sp.r, type: kinds[battleRand(kinds.length)], taken: false });
    burst(sp.c * T + T / 2, sp.r * T + T / 2, ["#ffe08a", "#ffffff"], 10);
  }

  // Caza de gemas: el reloj, las gemas que aparecen, quién las agarra y los que reaparecen.
  function updateGemHunt() {
    if (--battle.timeLeft <= 0) {
      battle.timeLeft = 0;
      battle.over = true;
      state = "won";
      sound.play("win");
      return;
    }
    if (--battle.gemTimer <= 0) {
      battle.gemTimer = GEM_HUNT_RATE;
      if (battle.gems.length < GEM_HUNT_MAX) {
        const sp = freeSpot();
        if (sp) battle.gems.push({ c: sp.c, r: sp.r });
      }
    }
    for (const p of players) {
      if (!p.alive) {
        if (--p.respawn <= 0) {
          Object.assign(p, { alive: true, x: p.home.x, y: p.home.y, vx: 0, vy: 0, remX: 0, remY: 0, hurt: HURT_FRAMES });
          burst(p.x + p.w / 2, p.y + p.h / 2, ["#ffe08a", "#ffffff", p.ch.color], 16);
          sound.play("respawn");
        }
        continue;
      }
      const g = battle.gems.find((gm) => intersects(gm.c * T + 6, gm.r * T + 6, T - 12, T - 12, p));
      if (g) {
        battle.gems.splice(battle.gems.indexOf(g), 1);
        battle.scores[players.indexOf(p)]++;
        burst(g.c * T + T / 2, g.r * T + T / 2, ["#ffe08a", "#fff3c4", "#ffffff"], 16);
        sound.play("gem");
      }
    }
  }

  // Cada frame: ¿queda uno solo (o nadie)? Fin de la ronda; al rato, la siguiente o el final.
  function updateBattle() {
    spawnBattleItems();
    if (battle.mode === "gems") {
      updateGemHunt();
      return;
    }
    if (!battle.roundEnd) {
      const alive = players.filter((p) => p.alive);
      if (alive.length > 1) return;
      battle.roundEnd = 1;
      battle.roundWinner = alive.length ? players.indexOf(alive[0]) : -1;
      if (battle.roundWinner >= 0) battle.scores[battle.roundWinner]++;
      sound.play(alive.length ? "win" : "death");
      return;
    }
    for (const p of players) if (p.alive) p.hurt = Math.max(p.hurt, 2); // ya ganó: nada le hace daño
    if (++battle.roundEnd < ROUND_END_FRAMES) return;
    if (battle.scores.some((n) => n >= BATTLE_WINS)) {
      battle.over = true;
      state = "won";
      sound.play("win");
    } else {
      battle.round++;
      loadBattleRound();
    }
  }

  function openBattleMenu() {
    battle = null;
    state = "battlemenu";
    testLevel = null;
    arenaIndex = Math.min(arenaIndex, ARENAS.length - 1);
    if (ARENAS[arenaIndex]) loadLevelData(ARENAS[arenaIndex]);
  }

  function arenaButtonRect(i) {
    const perRow = Math.min(ARENAS.length, 4);
    const w = Math.min(230, (Math.min(W, 1100) - 80 - (perRow - 1) * 18) / perRow);
    const gap = 18;
    const total = perRow * w + (perRow - 1) * gap;
    return { x: W / 2 - total / 2 + (i % perRow) * (w + gap), y: H / 2 + 20 + Math.floor(i / perRow) * 96, w, h: 80 };
  }

  function modeTabRect(i) {
    const w = 220;
    const gap = 16;
    const total = BATTLE_MODES.length * w + (BATTLE_MODES.length - 1) * gap;
    return { x: W / 2 - total / 2 + i * (w + gap), y: 120, w, h: 40 };
  }

  function updateBattleMenu() {
    const n = ARENAS.length;
    const before = arenaIndex;
    if (menuKey("left")) arenaIndex = (arenaIndex + n - 1) % n;
    if (menuKey("right")) arenaIndex = (arenaIndex + 1) % n;
    const pointed = pointedItem(n, arenaButtonRect);
    if (pointed !== null) arenaIndex = pointed;
    if (arenaIndex !== before) {
      sound.play("move");
      loadLevelData(ARENAS[arenaIndex]);
    }
    // ↑ ↓ (o clic en las pestañas) cambian de modo.
    const pointedMode = pointedItem(BATTLE_MODES.length, modeTabRect);
    if (menuKey("up") || menuKey("down") || (clicked && pointedMode !== null && pointedMode !== modeIndex)) {
      modeIndex = clicked && pointedMode !== null ? pointedMode : (modeIndex + 1) % BATTLE_MODES.length;
      sound.play("move");
    }
    const mode = BATTLE_MODES[modeIndex].id;
    if (menuKey("ok") || (clicked && pointed !== null)) {
      sound.play("select");
      if (net.active) {
        net.send?.({ t: "start", battle: arenaIndex, mode });
        netStartBattle(arenaIndex, mode);
      } else startBattle(arenaIndex, mode);
    } else if (menuKey("back")) {
      battle = null;
      openTitle();
    }
  }

  // Pasa a la siguiente sala: mismo reloj, mismas vidas y quien maneja a quién no cambia.
  function nextRoom() {
    const keep = { levelFrames, cleanRun, retries, hearts: players.map((p) => p.hearts) };
    loadLevelData(levelData(level.base, roomIndex + 1));
    ({ levelFrames, cleanRun, retries } = keep);
    players.forEach((p, i) => (p.hearts = Math.max(1, keep.hearts[i] ?? MAX_HEARTS)));
    // Al caer en esta sala se vuelve aquí (no al principio del desafío).
    checkpoint = structuredClone(liveState());
    state = "playing";
    toast = { text: `Sala ${roomIndex + 1} de ${level.rooms}: ${level.roomName}`, frames: TOAST_FRAMES };
    for (const p of players) burst(p.x + p.w / 2, p.y + p.h / 2, ["#ffe08a", "#ffffff", p.ch.color], 16);
    sound.play("flag");
  }

  // ---------------------------------------------------------------------------
  // Banderas de control: se encienden cuando los tres están junto a ella. Al caer alguien
  // (o con R) se vuelve a como estaba todo en ese momento, con las vidas llenas.
  // ---------------------------------------------------------------------------
  const flagZone = (f) => ({ x: (f.c - 1) * T, y: (f.r - 1) * T, w: 3 * T, h: 2 * T });
  const nearFlag = (f, p) => {
    const z = flagZone(f);
    return p.alive && intersects(z.x, z.y, z.w, z.h, p);
  };

  // Todo lo que cambia mientras se juega (los disparos y las partículas no hacen falta).
  // Los personajes se guardan por número para no copiar CHARACTERS.
  function liveState() {
    return {
      grid, liquids, breakables, dissolving, barriers, fans, doors, boxes, gems, mechs, portals,
      enemies, items, springs, crumbles, spikes, flags, obsidian, boss, bossDefeatedAt, golem, crab, automaton, yeti, storm, nimbus, colossus, dispensers, tide, hydra, torches, shade, geysers, gust, rain, thunder,
      players: players.map((p) => ({
        ...p,
        ch: CHARACTERS.indexOf(p.ch),
        controls: CHARACTERS.findIndex((ch) => ch.keys === p.controls),
      })),
    };
  }

  function updateFlags() {
    for (const f of flags) {
      if (f.on || !players.length || !players.every((p) => nearFlag(f, p))) continue;
      f.on = true;
      checkpoint = structuredClone(liveState());
      burst(f.c * T + T / 2, f.r * T, ["#ffe08a", "#ffffff", "#ffb347"], 30);
      sound.play("flag");
      toast = { text: "¡Bandera de control! Si alguien cae, vuelven aquí.", frames: TOAST_FRAMES };
    }
  }

  function backToCheckpoint() {
    const s = structuredClone(checkpoint);
    ({ grid, liquids, breakables, dissolving, barriers, fans, doors, boxes, gems, mechs, portals } = s);
    ({ enemies, items, springs, crumbles, spikes, flags, obsidian, boss, bossDefeatedAt, golem, crab, automaton, yeti, storm, nimbus, colossus, dispensers, tide, hydra, torches, shade, geysers, gust, rain, thunder } = s);
    players = s.players.map((p) =>
      Object.assign(p, {
        ch: CHARACTERS[p.ch],
        controls: CHARACTERS[p.controls].keys,
        alive: true,
        hearts: MAX_HEARTS,
        hurt: HURT_FRAMES, // un rato de invencibilidad para no caer otra vez nada más volver
        vx: 0,
        vy: 0,
        inDoor: false,
      }),
    );
    shots = [];
    darts = [];
    rocks = [];
    waves = [];
    particles = [];
    shake = 0;
    toast = null;
    retries++;
    cleanRun = false;
    state = "playing";
    for (const p of players) burst(p.x + p.w / 2, p.y + p.h / 2, ["#ffe08a", "#ffffff", p.ch.color], 16);
    sound.play("respawn");
  }

  // R, o el tiempo tras una muerte: a la última bandera si hay; si no, desde el principio.
  function retry() {
    if (battle) return; // en batalla no se reintenta: la ronda sigue
    if (checkpoint) backToCheckpoint();
    else restartLevel();
  }

  // ---------------------------------------------------------------------------
  // Colisiones (posiciones enteras, movimiento píxel a píxel)
  // ---------------------------------------------------------------------------
  function intersects(x, y, w, h, b) {
    return x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y;
  }

  function hitsMech(m, x, y, w, h) {
    for (const cell of m.cells) {
      const px = cell.c * T + m.ox;
      const py = cell.r * T + m.oy;
      if (x < px + T && x + w > px && y < py + T && y + h > py) return true;
    }
    return false;
  }

  function solidAt(x, y, w, h, self) {
    const c0 = Math.floor(x / T);
    const c1 = Math.floor((x + w - 1) / T);
    const r0 = Math.floor(y / T);
    const r1 = Math.floor((y + h - 1) / T);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (isSolidFor(tileAt(c, r), self)) return true;
      }
    }
    for (const m of mechs) {
      if (m.collidable && hitsMech(m, x, y, w, h)) return true;
    }
    for (const b of boxes) {
      // Una caja que ya se solapa con el cuerpo no lo bloquea (así nadie se queda atrapado).
      if (b !== self && intersects(x, y, w, h, b) && !(self && intersects(self.x, self.y, self.w, self.h, b))) return true;
    }
    return false;
  }

  // ¿Está apoyado justo encima de una nube? (Las nubes solo frenan a lo que cae desde arriba.)
  function cloudUnder(b) {
    const bottom = b.y + b.h;
    if (bottom % T !== 0) return false;
    const r = bottom / T;
    for (let c = Math.floor(b.x / T); c <= Math.floor((b.x + b.w - 1) / T); c++) if (tileAt(c, r) === CLOUD_TILE) return true;
    return false;
  }

  function stepBody(b, sx, sy) {
    if (sy > 0 && cloudUnder(b)) return false;
    if (solidAt(b.x + sx, b.y + sy, b.w, b.h, b)) return false;
    b.x += sx;
    b.y += sy;
    return true;
  }

  function isOnGround(b) {
    return cloudUnder(b) || solidAt(b.x, b.y + 1, b.w, b.h, b);
  }

  function moveX(body, amount) {
    body.remX += amount;
    let move = Math.round(body.remX);
    body.remX -= move;
    const s = Math.sign(move);
    while (move !== 0) {
      if (stepBody(body, s, 0)) {
        move -= s;
        continue;
      }
      if (body.kind === "player") {
        const box = boxes.find(
          (b) => intersects(body.x + s, body.y, body.w, body.h, b) && !intersects(body.x, body.y, body.w, body.h, b),
        );
        if (box && stepBody(box, s, 0)) {
          body.pushing = true;
          // En el hielo, la caja sale patinando hasta que choca con algo.
          if (onIce(box)) box.vx = s * BOX_ICE_SPEED;
          if (stepBody(body, s, 0)) {
            move -= s;
            continue;
          }
        }
      }
      body.remX = 0;
      return false;
    }
    return true;
  }

  function moveY(body, amount) {
    body.remY += amount;
    let move = Math.round(body.remY);
    body.remY -= move;
    const s = Math.sign(move);
    while (move !== 0) {
      if (stepBody(body, 0, s) || (s < 0 && body.kind === "player" && slideAroundCorner(body))) {
        move -= s;
        continue;
      }
      body.remY = 0;
      return false;
    }
    return true;
  }

  // Al subir rozando el borde de un techo, desplaza un poco al personaje para que pase.
  function slideAroundCorner(body) {
    for (let d = 1; d <= CORNER_CORRECTION; d++) {
      for (const sx of [-d, d]) {
        if (!solidAt(body.x + sx, body.y, body.w, body.h, body) && !solidAt(body.x + sx, body.y - 1, body.w, body.h, body)) {
          body.x += sx;
          body.y -= 1;
          return true;
        }
      }
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Mecanismos
  // ---------------------------------------------------------------------------
  function bodies() {
    return [...players.filter((p) => p.alive), ...boxes];
  }

  function updateTriggers() {
    const all = bodies();
    for (const m of mechs) {
      if (m.def.trigger === "lever") {
        for (const tr of m.triggers) {
          for (const p of players) {
            if (!p.alive || !intersects(tr.c * T + 4, tr.r * T, T - 8, T, p)) continue;
            const was = m.leverOn;
            if (p.vx > 0.5) m.leverOn = true;
            else if (p.vx < -0.5) m.leverOn = false;
            if (m.leverOn !== was) sound.play("lever");
          }
        }
        for (const tr of m.triggers) tr.angle += ((m.leverOn ? 0.6 : -0.6) - tr.angle) * 0.25;
        m.active = m.leverOn;
      } else {
        m.pressedCount = 0;
        for (const tr of m.triggers) {
          const was = tr.pressed;
          tr.pressed = all.some((b) => intersects(tr.c * T + 4, (tr.r + 1) * T - 6, T - 8, 6, b));
          if (tr.pressed !== was) sound.play(tr.pressed ? "press" : "release");
          if (tr.pressed) m.pressedCount++;
        }
        m.active = m.pressedCount >= m.need;
      }
    }
  }

  // Mueve la plataforma 1 píxel, arrastrando a quien va encima y empujando a quien estorba.
  // Si alguien quedaría aplastado, la plataforma no se mueve.
  function mechStep(m, sx, sy) {
    const all = bodies();
    const riders = all.filter((b) => !hitsMech(m, b.x, b.y, b.w, b.h) && hitsMech(m, b.x, b.y + 1, b.w, b.h));
    m.ox += sx;
    m.oy += sy;
    m.collidable = false;
    let ok = true;
    for (const b of all) {
      const hit = hitsMech(m, b.x, b.y, b.w, b.h);
      if (hit || riders.includes(b)) {
        const moved = stepBody(b, sx, sy);
        if (hit && !moved) ok = false;
      }
    }
    m.collidable = true;
    if (!ok) {
      m.ox -= sx;
      m.oy -= sy;
    }
    return ok;
  }

  // ¿Chocaría la prensa con el mapa (o con otra plataforma) al bajar un píxel?
  function mechHitsTerrain(m, dy) {
    for (const cell of m.cells) {
      const x = cell.c * T + m.ox;
      const y = cell.r * T + m.oy + dy;
      if (solidTileIn(x, y, T, T)) return true;
    }
    return mechs.some((o) => o !== m && o.collidable && m.cells.some((cell) => hitsMech(o, cell.c * T + m.ox, cell.r * T + m.oy + dy, T, T)));
  }

  function solidTileIn(x, y, w, h) {
    for (let r = Math.floor(y / T); r <= Math.floor((y + h - 1) / T); r++) {
      for (let c = Math.floor(x / T); c <= Math.floor((x + w - 1) / T); c++) if (isSolidTile(tileAt(c, r))) return true;
    }
    return false;
  }

  // La prensa baja un píxel: empuja hacia abajo lo que tenga debajo; a un personaje que ya no
  // puede bajar lo aplasta; una caja (o barril) que no puede bajar la atasca.
  function crusherStepDown(m) {
    if (mechHitsTerrain(m, 1)) return false;
    // El Autómata para la prensa con la cabeza… y se lleva un golpe (si no está ya aturdido).
    if (automaton && automaton.state !== "dead") {
      const body = autoBody(automaton);
      if (m.cells.some((cell) => intersects(cell.c * T + m.ox, cell.r * T + m.oy + 1, T, T, body))) {
        if (automaton.state !== "stunned" && automaton.state !== "dying") {
          hitAutomaton(automaton);
          // Cada prensa aguanta pocos golpes contra su blindaje: luego queda rota (hay que usar otra).
          m.bossHits = (m.bossHits || 0) + 1;
          if (m.bossHits >= CRUSHER_BOSS_HITS && automaton.state !== "dying") {
            m.broken = true;
            toast = { text: "¡Esa prensa quedó rota! Atráiganlo bajo otra.", frames: TOAST_FRAMES };
          }
        }
        return false;
      }
    }
    const all = bodies();
    m.oy += 1;
    m.collidable = false;
    let ok = true;
    for (const b of all) {
      if (!hitsMech(m, b.x, b.y, b.w, b.h) || stepBody(b, 0, 1)) continue;
      if (b.kind === "player") {
        killPlayer(b, `${b.ch.name} quedó bajo una prensa`, ["#9a9aa6", "#4a4a55", "#ffd166"]);
        ok = false;
      } else ok = false;
    }
    m.collidable = true;
    if (!ok) m.oy -= 1;
    return ok;
  }

  function updateCrusher(m) {
    if (m.broken) {
      // Rota: sube y se queda arriba para siempre.
      if (m.phase !== "rest") for (let i = 0; i < CRUSHER_RISE && m.oy > 0; i++) mechStep(m, 0, -1);
      if (m.oy <= 0) m.phase = "rest";
      return;
    }
    // Prensa manual: espera arriba hasta que alguien pisa su botón (o mueve su palanca); entonces
    // avisa un instante y cae. Si el botón sigue pisado cuando vuelve arriba, cae otra vez.
    if (m.def.manual) {
      if (m.phase === "rest") {
        m.t = 0;
        if (m.active) m.phase = "warn";
        return;
      }
      if (m.phase === "warn") {
        if (++m.t >= CRUSHER_WARN_MANUAL) [m.phase, m.t] = ["slam", 0];
        return;
      }
    }
    // Con su botón pisado o su palanca a la derecha, la prensa sube y se queda arriba.
    if (m.triggers.length && m.active && !m.def.manual) {
      for (let i = 0; i < CRUSHER_RISE && m.oy > 0; i++) mechStep(m, 0, -1);
      m.phase = "rest";
      m.t = 0;
      return;
    }
    m.t++;
    if (m.phase === "rest") {
      if (m.t >= (m.def.wait ?? CRUSHER_WAIT)) [m.phase, m.t] = ["warn", 0];
    } else if (m.phase === "warn") {
      if (m.t >= CRUSHER_WARN) [m.phase, m.t] = ["slam", 0];
    } else if (m.phase === "slam") {
      for (let i = 0; i < CRUSHER_SLAM; i++) {
        if (!crusherStepDown(m)) {
          [m.phase, m.t] = ["hold", 0];
          shake = Math.max(shake, 6);
          sound.play("boom");
          const cx = (m.cells.reduce((a, c) => a + c.c, 0) / m.cells.length) * T + T / 2 + m.ox;
          const bottom = Math.max(...m.cells.map((c) => c.r)) * T + T + m.oy;
          burst(cx, bottom, ["#8a7a62", "#5a4a33", "#ffd166"], 14);
          break;
        }
      }
    } else if (m.phase === "hold") {
      if (m.t >= CRUSHER_HOLD) [m.phase, m.t] = ["rise", 0];
    } else if (m.phase === "rise") {
      // Las manuales suben el doble de rápido (para poder volver a usarlas enseguida).
      for (let i = 0; i < CRUSHER_RISE * (m.def.manual ? 2 : 1); i++) {
        if (m.oy <= 0) {
          m.oy = 0;
          [m.phase, m.t] = ["rest", 0];
          break;
        }
        if (!mechStep(m, 0, -1)) break;
      }
    }
  }

  // Sentido en que arrastra ahora una cinta (1 derecha, -1 izquierda).
  const beltDir = (m) => (m.def.dir || 1) * (m.triggers.length && m.active ? -1 : 1);

  // Las cintas arrastran a lo que esté encima (personajes, cajas y barriles).
  function updateBelts() {
    for (const m of mechs) {
      if (m.def.kind !== "belt") continue;
      const dx = BELT_SPEED * beltDir(m);
      for (const b of bodies()) {
        if (!hitsMech(m, b.x, b.y, b.w, b.h) && hitsMech(m, b.x, b.y + 1, b.w, b.h)) moveX(b, dx);
      }
    }
  }

  function updateMechs() {
    for (const m of mechs) {
      if (m.def.kind === "crusher") {
        updateCrusher(m);
        continue;
      }
      if (m.def.kind === "fan" || m.def.kind === "drain" || m.def.kind === "belt") continue;
      const tx = m.active ? m.def.move[0] * T : 0;
      const ty = m.active ? m.def.move[1] * T : 0;
      const speed = m.def.speed || PLATFORM_SPEED;
      const dx = Math.max(-speed, Math.min(speed, tx - m.ox));
      const dy = Math.max(-speed, Math.min(speed, ty - m.oy));
      for (let i = 0; i < Math.abs(dx); i++) if (!mechStep(m, Math.sign(dx), 0)) break;
      for (let i = 0; i < Math.abs(dy); i++) if (!mechStep(m, 0, Math.sign(dy))) break;
    }
  }

  // ---------------------------------------------------------------------------
  // Ventiladores
  // ---------------------------------------------------------------------------
  function airBlocked(c, r) {
    if (isSolidTile(tileAt(c, r))) return true;
    return mechs.some((m) => m.collidable && hitsMech(m, c * T + 4, r * T + 4, T - 8, T - 8));
  }

  // La corriente sube desde el ventilador hasta FAN_RANGE casillas o hasta el primer obstáculo.
  function updateFans() {
    for (const f of fans) {
      f.on = !f.mech || f.mech.active;
      if (airBlocked(f.c, f.r)) {
        f.top = null;
        continue;
      }
      f.top = f.r;
      while (f.r - f.top < FAN_RANGE - 1 && !airBlocked(f.c, f.top - 1)) f.top--;
    }
  }

  // Devuelve el ventilador cuya corriente toca al personaje (o null).
  function windAt(p) {
    // La corriente sobresale FAN_HOVER píxeles por arriba: así se flota justo por encima del suelo
    // del piso superior y se puede salir andando.
    return (
      fans.find((f) => f.on && f.top !== null && intersects(f.c * T, f.top * T - FAN_HOVER, T, (f.r - f.top + 1) * T + FAN_HOVER, p)) ||
      null
    );
  }

  // ---------------------------------------------------------------------------
  // Ráfagas de viento: cada cierto tiempo sopla de lado (avisa antes). Con dir "alternate",
  // cambia de sentido en cada ráfaga.
  // ---------------------------------------------------------------------------
  // ¿Hay una pared (o una caja, o una compuerta cerrada) a pocas casillas, del lado de donde viene
  // el viento y a la altura del cuerpo? Ahí la ráfaga no empuja.
  function windSheltered(b) {
    const edge = gust.dir > 0 ? Math.floor(b.x / T) : Math.floor((b.x + b.w - 1) / T);
    for (let k = 1; k <= GUST_SHELTER; k++) {
      const c = edge - k * gust.dir;
      if (solidAt(c * T + 2, b.y, T - 4, b.h, b)) return true;
    }
    return false;
  }

  function updateGust() {
    const g = gust;
    g.t++;
    const cycle = g.cfg.calm + g.cfg.blow;
    if (g.t < 0) return;
    const phase = g.t % cycle;
    const n = Math.floor(g.t / cycle);
    const blowing = phase >= g.cfg.calm;
    g.warn = !blowing && phase >= g.cfg.calm - GUST_WARN;
    if (g.cfg.dir === "alternate") g.dir = n % 2 ? -1 : 1;
    if (blowing && !g.blowing) sound.play("wind");
    g.blowing = blowing;
  }

  // ---------------------------------------------------------------------------
  // La tormenta: lluvia de los nubarrones y truenos que electrifican el metal
  // ---------------------------------------------------------------------------
  // Fase de un ciclo calma → activo: { on, warn } (con aviso los últimos `warn` frames de calma).
  function cyclePhase(o, active, warnFrames) {
    o.t++;
    if (o.t < 0) return { on: false, warn: false };
    const cycle = o.cfg.calm + o.cfg[active];
    const phase = o.t % cycle;
    return { on: phase >= o.cfg.calm, warn: phase < o.cfg.calm && phase >= o.cfg.calm - warnFrames };
  }

  // Hasta dónde cae la lluvia de un nubarrón: la primera casilla sólida (o caja) de debajo.
  function rainBottom(c, r) {
    let rr = r + 1;
    while (rr < grid.length - 1 && !isSolidTile(tileAt(c, rr)) && !boxes.some((b) => intersects(c * T + 8, rr * T, T - 16, T, b)) && !mechs.some((m) => m.collidable && hitsMech(m, c * T + 8, rr * T, T - 16, T))) rr++;
    return rr;
  }

  function updateRain() {
    const { on, warn } = cyclePhase(rain, "pour", RAIN_WARN);
    if (on && !rain.pouring) sound.play("flood");
    rain.pouring = on;
    rain.warn = warn;
    if (!on) return;
    for (const { c, r } of stormClouds) {
      rainColumn(c, r);
      if (state !== "playing") return;
    }
  }

  // Lluvia en la columna c desde debajo de la fila r: la sal que moja se disuelve, la lava se enfría
  // en obsidiana, las antorchas se apagan y a Chispa (al de fuego) le quita vidas. Devuelve cuántas
  // antorchas apagó.
  function rainColumn(c, r) {
    const bottom = rainBottom(c, r);
    const t = tileAt(c, bottom);
    if (t === "=" && !dissolving.has(key(c, bottom))) startDissolve(c, bottom);
    else if (t === "L") {
      grid[bottom][c] = OBSIDIAN_TILE;
      obsidian.push({ c, r: bottom, age: 0 });
      liquids = liquids.filter((l) => grid[l.r][l.c] !== OBSIDIAN_TILE);
      burst(c * T + T / 2, bottom * T + 4, ["#e8e8f0", "#b9b4cc", "#ffffff"], 10);
      sound.play("hiss");
    }
    let doused = 0;
    for (const tc of torches) {
      if (tc.lit && tc.c === c && tc.r > r && tc.r < bottom) {
        tc.lit = false;
        tc.wet = TORCH_WET;
        doused++;
        burst(c * T + T / 2, tc.r * T + 6, ["#e8e8f0", "#b9b4cc", "#ffffff"], 12);
        sound.play("hiss");
      }
    }
    for (const p of players) {
      if (p.alive && p.hurt === 0 && p.ch.immune === "fire" && intersects(c * T + 6, (r + 1) * T, T - 12, (bottom - r - 1) * T, p)) {
        hurtPlayer(p, { x: c * T, w: T }, "se mojó con la lluvia");
        if (state !== "playing") return doused;
      }
    }
    return doused;
  }

  // ¿Toca suelo de metal? (de pie encima o pegado de lado; no vale rozar una esquina)
  function touchesMetal(p) {
    const feet = p.y + p.h;
    if (feet % T === 0) {
      for (let c = Math.floor(p.x / T); c <= Math.floor((p.x + p.w - 1) / T); c++) if (tileAt(c, feet / T) === METAL_TILE) return true;
    }
    for (let r = Math.floor(p.y / T); r <= Math.floor((feet - 1) / T); r++) {
      if (tileAt(Math.floor((p.x - 1) / T), r) === METAL_TILE || tileAt(Math.floor((p.x + p.w) / T), r) === METAL_TILE) return true;
    }
    return false;
  }

  function updateThunder() {
    const { on, warn } = cyclePhase(thunder, "zap", THUNDER_WARN);
    if (on && !thunder.zapping) {
      sound.play("boom");
      shake = Math.max(shake, 6);
    }
    thunder.zapping = on;
    thunder.warn = warn;
    if (!on) return;
    for (const p of players) {
      if (p.alive && p.hurt === 0 && touchesMetal(p)) {
        hurtPlayer(p, { x: p.x + p.w / 2 - p.facing, w: 0 }, "recibió una descarga");
        if (state !== "playing") return;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Géiseres
  // ---------------------------------------------------------------------------
  // Lo que para un chorro: una pared, una plataforma o una caja encima.
  function geyserBlocked(c, r) {
    if (airBlocked(c, r)) return true;
    return boxes.some((b) => intersects(c * T + 8, r * T + 4, T - 16, T - 8, b));
  }

  function updateGeysers() {
    for (const g of geysers) {
      if (g.plugged) continue;
      g.t++;
      // Hasta dónde puede subir: FAN_RANGE casillas (y un poco más, para salir andando arriba,
      // como en los ventiladores) o hasta el primer obstáculo.
      let rows = 0;
      while (rows < FAN_RANGE && !geyserBlocked(g.c, g.r - 1 - rows)) rows++;
      g.max = rows * T + (rows === FAN_RANGE ? FAN_HOVER : 0);
      const phase = (g.t + g.offset) % (g.calm + g.burst);
      const erupting = g.steady || phase >= g.calm;
      g.warn = !erupting && phase >= g.calm - GEYSER_WARN;
      if (erupting && g.h === 0 && g.max > 0) {
        sound.play("geyser");
        burst(g.c * T + T / 2, g.r * T, [ELEMENTS[g.type].top, ELEMENTS[g.type].body], 10);
      }
      g.h = erupting ? Math.min(g.max, g.h + GEYSER_RISE) : Math.max(0, g.h - GEYSER_FALL);
      if (g.h > g.max) g.h = g.max; // algo lo tapó mientras salía
    }
  }

  // El rectángulo del chorro (o null si no sale). inset: píxeles que se quitan por los lados.
  function geyserRect(g, inset = 0) {
    if (g.plugged || g.h <= 0) return null;
    return { x: g.c * T + inset, y: g.r * T - g.h, w: T - inset * 2, h: g.h };
  }

  // El géiser cuyo chorro toca al personaje: el suyo lo sube (como un ventilador)…
  function geyserLift(p) {
    return (
      geysers.find((g) => {
        if (g.type !== p.ch.immune) return false;
        const z = geyserRect(g);
        return z && intersects(z.x, z.y, z.w, z.h, p);
      }) || null
    );
  }

  // …y uno ajeno lo mata.
  function deadlyGeyser(p) {
    for (const g of geysers) {
      if (g.type === p.ch.immune) continue;
      const z = geyserRect(g, GEYSER_MARGIN);
      if (z && intersects(z.x, z.y, z.w, z.h, p)) return g.type;
    }
    return null;
  }

  // Un barril del elemento contrario encima del respiradero lo sella con obsidiana.
  function plugGeyser(g) {
    g.plugged = true;
    g.h = 0;
    grid[g.r][g.c] = OBSIDIAN_TILE;
    obsidian.push({ c: g.c, r: g.r, age: 0 });
    burst(g.c * T + T / 2, g.r * T, ["#e8e8f0", "#b9b4cc", "#ffffff", ELEMENTS[g.type].body], 30);
    sound.play("hiss");
    toast = { text: `¡Géiser de ${ELEMENTS[g.type].label} sellado!`, frames: TOAST_FRAMES / 2 };
  }

  // ---------------------------------------------------------------------------
  // Bloques que se rompen (óxido, hielo, sal)
  // ---------------------------------------------------------------------------
  const key = (c, r) => `${c},${r}`;

  function startDissolve(c0, r0) {
    const type = tileAt(c0, r0);
    const queue = [[c0, r0, 0]];
    const seen = new Set([key(c0, r0)]);
    while (queue.length) {
      const [c, r, d] = queue.shift();
      if (!dissolving.has(key(c, r))) {
        const frozen = type === FROZEN_TILE;
        const t = (frozen ? FROZEN_MELT_DELAY : DISSOLVE_DELAY) + d * (frozen ? FROZEN_MELT_SPREAD : DISSOLVE_SPREAD);
        dissolving.set(key(c, r), { c, r, t, max: t, type });
      }
      for (const [nc, nr] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
        if (tileAt(nc, nr) === type && !seen.has(key(nc, nr))) {
          seen.add(key(nc, nr));
          queue.push([nc, nr, d + 1]);
        }
      }
    }
  }

  function updateBreakables() {
    for (const p of players) {
      if (!p.alive) continue;
      const c0 = Math.floor((p.x - 1) / T);
      const c1 = Math.floor((p.x + p.w) / T);
      const r0 = Math.floor((p.y - 1) / T);
      const r1 = Math.floor((p.y + p.h) / T);
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const t = tileAt(c, r);
          if (dissolving.has(key(c, r))) continue;
          if (BREAKABLE[t]?.by === p.ch.immune) startDissolve(c, r);
          else if (t === LOCK_TILE && p.inv.keys > 0) {
            // Una llave abre la cerradura entera (todas las casillas | pegadas).
            p.inv.keys--;
            startDissolve(c, r);
          } else if (t === CRACKED_TILE && p.inv.bombs > 0) {
            p.inv.bombs--;
            explode(c, r);
          }
        }
      }
    }
    for (const [k, d] of dissolving) {
      if (--d.t > 0) continue;
      const into = BREAKABLE[d.type].into;
      grid[d.r][d.c] = into || " ";
      if (into) liquids.push({ c: d.c, r: d.r, type: LIQUID_BY_TILE[into] }); // el hielo del charco se derrite
      dissolving.delete(k);
      burst(d.c * T + T / 2, d.r * T + T / 2, BREAKABLE[d.type].burst, 14);
      sound.play(into ? "+" : d.type);
    }
  }

  // ---------------------------------------------------------------------------
  // Jugadores
  // ---------------------------------------------------------------------------
  function onLiquid(b) {
    const r = Math.floor((b.y + b.h) / T);
    for (let c = Math.floor(b.x / T); c <= Math.floor((b.x + b.w - 1) / T); c++) if (tileAt(c, r) in LIQUID_BY_TILE) return true;
    return false;
  }

  // ¿Pisa hielo (suelo de hielo o agua congelada)? Vale para personajes y cajas.
  function onIce(p) {
    const r = Math.floor((p.y + p.h) / T);
    for (let c = Math.floor(p.x / T); c <= Math.floor((p.x + p.w - 1) / T); c++) {
      const t = tileAt(c, r);
      if (t === ICE_FLOOR_TILE || t === FROZEN_TILE) return true;
    }
    return false;
  }

  function updatePlayer(p) {
    if (!p.alive) return; // en batalla, quien queda fuera espera a la siguiente ronda
    const k = inputOf(p); // las teclas son del jugador; el personaje (p.ch) puede cambiar con un amuleto
    const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    if (dir) p.facing = dir;

    // En hielo se resbala (menos Chispa): cuesta arrancar, se corre un poco más y se sigue
    // deslizando al soltar.
    const slippery = p.onGround && p.ch.immune !== "fire" && onIce(p);
    const speed = (p.pushing ? MOVE_SPEED * PUSH_SPEED_FACTOR : MOVE_SPEED) * (slippery ? ICE_SPEED : 1);
    p.vx += (dir * speed - p.vx) * (slippery ? (dir ? ICE_GRIP : ICE_COAST) : p.onGround ? 0.35 : 0.2);
    if (Math.abs(p.vx) < 0.05) p.vx = 0;

    if (k.jumpPressed) p.jumpBuffer = JUMP_BUFFER_FRAMES;
    else if (p.jumpBuffer > 0) p.jumpBuffer--;

    if (p.onGround) {
      p.coyote = COYOTE_FRAMES;
      p.airJumps = p.inv.boots ? 1 : 0;
    } else if (p.coyote > 0) p.coyote--;

    if (p.jumpBuffer > 0 && p.coyote > 0) {
      p.vy = -JUMP_SPEED;
      p.remY = 0;
      p.jumpBuffer = 0;
      p.coyote = 0;
      sound.play("jump");
    } else if (k.jumpPressed && p.airJumps > 0 && !p.inWind) {
      // Segundo salto en el aire gracias a las botas.
      p.airJumps--;
      p.vy = -DOUBLE_JUMP_SPEED;
      p.remY = 0;
      p.jumpBuffer = 0;
      p.springing = false;
      burst(p.x + p.w / 2, p.y + p.h, ["#ffffff", "#ffd76a"], 8);
      sound.play("jump2");
    }

    p.vy += GRAVITY;
    const wind = windAt(p) || geyserLift(p);
    if (wind && !p.inWind) sound.play("wind");
    p.inWind = !!wind;
    if (wind) {
      p.vy = Math.max(p.vy - FAN_LIFT, -FAN_MAX_RISE);
      // Sin teclas, la corriente centra al personaje para que no se enganche en los bordes del hueco.
      if (!dir) p.vx += ((wind.c + 0.5) * T - (p.x + p.w / 2)) * FAN_CENTERING;
    } else if (!k.jumpHeld && p.vy < 0 && !p.springing) {
      // Soltar el salto antes de tiempo hace un salto más corto.
      p.vy += GRAVITY;
    }
    if (p.vy >= 0) p.springing = false;
    if (p.vy > MAX_FALL) p.vy = MAX_FALL;

    p.pushing = false;
    if (!moveX(p, p.vx)) p.vx = 0;
    // Una ráfaga empuja a todos de lado (detrás de una pared, no).
    if (gust?.blowing && !windSheltered(p)) moveX(p, gust.cfg.strength * gust.dir);
    if (!moveY(p, p.vy)) p.vy = 0;
    p.onGround = isOnGround(p);

    // Al caer sobre un muelle sale disparado hacia arriba.
    const spring = p.onGround && springs.find((s) => intersects(s.c * T + 6, (s.r + 1) * T - 8, T - 12, 8, p));
    if (spring) {
      p.vy = -SPRING_SPEED;
      p.springing = true;
      p.onGround = false;
      p.coyote = 0;
      spring.squash = 12;
      sound.play("spring");
    }

    if (p.onGround && Math.abs(p.vx) > 0.4) p.anim += Math.abs(p.vx) * 0.22;

    if (p.hurt > 0) p.hurt--;
    if (p.swapFlash > 0) p.swapFlash--;
    if (p.shotCooldown > 0) p.shotCooldown--;
    if (k.firePressed && p.inv.weapon && p.shotCooldown === 0) shoot(p);

    const door = doors[p.ch.door];
    const cx = p.x + p.w / 2;
    p.inDoor =
      !!door && // en las arenas de batalla no hay puertas
      p.onGround &&
      cx >= door.c * T &&
      cx <= (door.c + 1) * T &&
      Math.floor((p.y + p.h - 1) / T) === door.r;
  }

  function updateBoxes() {
    for (const b of boxes) {
      // Las cajas (no los barriles) flotan en la marea y suben con ella, llevando a quien va encima.
      if (tide && !b.fill && b.y + b.h * FLOAT_LINE >= tide.y - 1) {
        b.vy = 0;
        b.remY = 0;
        const rise = Math.min(FLOAT_SPEED, Math.round(b.y - (tide.y - b.h * FLOAT_LINE)));
        for (let i = 0; i < rise && floatUp(b); i++);
        continue;
      }
      b.vy = Math.min(b.vy + GRAVITY, MAX_FALL);
      if (!moveY(b, b.vy)) b.vy = 0;
      // Caja patinando: sigue hasta chocar; al salir del hielo (sobre suelo normal) se para.
      if (b.vx) {
        const grounded = isOnGround(b);
        if (grounded && !onIce(b) && !onLiquid(b)) b.vx = 0; // por encima de un charco también sigue
        else if (!moveX(b, b.vx)) b.vx = 0;
      }
    }
    // Un barril encima de un charco del elemento contrario lo solidifica.
    for (const b of boxes) {
      if (!b.fill || !isOnGround(b)) continue;
      const c = Math.floor((b.x + b.w / 2) / T);
      const r = Math.floor((b.y + b.h) / T);
      if (LIQUID_BY_TILE[tileAt(c, r)] === MIXES_WITH[b.fill]) {
        solidify(c, r);
        b.used = true;
        const el = ELEMENTS[b.fill];
        burst(b.x + b.w / 2, b.y + b.h / 2, [el.top, el.body, "#9a6a35", "#e8e8f0"], 24);
      }
      const g = geysers.find((o) => !o.plugged && o.c === c && o.r === r && o.type === MIXES_WITH[b.fill]);
      if (g) {
        plugGeyser(g);
        b.used = true;
      }
    }
    // Un barril del elemento contrario que se hunde en la marea la hace bajar.
    if (tide) {
      for (const b of boxes) {
        if (b.used || !b.fill || b.fill !== MIXES_WITH[tide.type] || b.y + b.h < tide.y + 10) continue;
        b.used = true;
        tide.y = Math.min(tide.bottom, tide.y + TIDE_BARREL_DROP * T);
        const el = ELEMENTS[b.fill];
        burst(b.x + b.w / 2, tide.y - TIDE_BARREL_DROP * T, [el.top, "#e8e8f0", "#ffffff"], 30);
        sound.play("hiss");
        toast = { text: `¡${ELEMENTS[tide.type].name[0].toUpperCase()}${ELEMENTS[tide.type].name.slice(1)} baja!`, frames: TOAST_FRAMES / 2 };
      }
    }
    boxes = boxes.filter((b) => !b.used);
    for (const o of obsidian) if (o.age < 90) o.age++;
  }

  // Sube una caja 1 píxel con lo que tenga encima (si no hay techo).
  function floatUp(b) {
    const riders = bodies().filter((o) => o !== b && o.y + o.h === b.y && o.x < b.x + b.w && o.x + o.w > b.x);
    const moved = riders.filter((r) => stepBody(r, 0, -1));
    // Si alguien de encima toca techo, la balsa no se le escapa por debajo: se para con él.
    if (moved.length === riders.length && stepBody(b, 0, -1)) return true;
    for (const r of moved) stepBody(r, 0, 1);
    return false;
  }

  // Convierte en obsidiana el charco entero (todas las casillas del mismo líquido pegadas).
  function solidify(c0, r0) {
    const type = tileAt(c0, r0);
    const queue = [[c0, r0]];
    const seen = new Set([key(c0, r0)]);
    while (queue.length) {
      const [c, r] = queue.shift();
      grid[r][c] = OBSIDIAN_TILE;
      obsidian.push({ c, r, age: 0 });
      burst(c * T + T / 2, r * T + 4, ["#e8e8f0", "#b9b4cc", "#ffffff"], 6); // vapor
      for (const [nc, nr] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
        if (tileAt(nc, nr) === type && !seen.has(key(nc, nr))) {
          seen.add(key(nc, nr));
          queue.push([nc, nr]);
        }
      }
    }
    liquids = liquids.filter((l) => grid[l.r][l.c] !== OBSIDIAN_TILE);
    sound.play("hiss");
  }

  // Devuelve el elemento que mata al personaje si está pisando un charco ajeno.
  function deadlyLiquidUnder(p) {
    if (!p.alive || !p.onGround) return null;
    const r = Math.floor((p.y + p.h) / T);
    const left = Math.floor((p.x + POOL_MARGIN) / T);
    const right = Math.floor((p.x + p.w - 1 - POOL_MARGIN) / T);
    for (let c = left; c <= right; c++) {
      const type = LIQUID_BY_TILE[tileAt(c, r)];
      if (type && type !== p.ch.immune) return type;
    }
    return null;
  }

  function collectGems() {
    for (const g of gems) {
      if (g.taken) continue;
      for (const p of players) {
        if (p.alive && p.ch.immune === g.type && intersects(g.c * T + 8, g.r * T + 8, 16, 16, p)) {
          g.taken = true;
          burst(g.c * T + T / 2, g.r * T + T / 2, [ELEMENTS[g.type].gem, "#ffffff"], 16);
          sound.play("gem");
        }
      }
    }
  }

  function killPlayer(p, message, colors) {
    if (battle?.mode === "gems") {
      // En la Caza de gemas nadie queda fuera: suelta una gema y reaparece en su inicio.
      p.alive = false;
      p.respawn = GEM_HUNT_RESPAWN;
      p.hearts = MAX_HEARTS;
      burst(p.x + p.w / 2, p.y + p.h / 2, [...colors, p.ch.color, "#d8d8d8"], 45);
      sound.play("death");
      loseGem(p);
      return;
    }
    if (battle) {
      // En batalla, quien cae queda fuera de la ronda; los demás siguen.
      p.alive = false;
      burst(p.x + p.w / 2, p.y + p.h / 2, [...colors, p.ch.color, "#d8d8d8"], 45);
      sound.play("death");
      if (!battle.roundEnd) toast = { text: `${message}: ¡queda fuera de la ronda!`, frames: TOAST_FRAMES / 2 };
      return;
    }
    p.alive = false;
    deathMessage = message;
    burst(p.x + p.w / 2, p.y + p.h / 2, [...colors, p.ch.color, "#d8d8d8"], 45);
    state = "dead";
    deadTimer = 0;
    sound.play("death");
  }

  function drownPlayer(p, type) {
    const el = ELEMENTS[type];
    killPlayer(p, `${p.ch.name} cayó en ${el.name}`, [el.top, el.body]);
  }

  // Un golpe quita un corazón (o una carga de escudo), empuja hacia atrás y da un rato de invencibilidad.
  // from: lo que golpea (con x, w); cause: cómo se cuenta si el golpe mata.
  function hurtPlayer(p, from, cause) {
    const away = Math.sign(p.x + p.w / 2 - (from.x + from.w / 2)) || -p.facing;
    if (p.inv.shield > 0) {
      p.inv.shield--;
      p.hurt = HURT_FRAMES / 2;
      p.vx = away * KNOCKBACK * 0.6;
      p.vy = -KNOCKBACK * 0.6;
      burst(p.x + p.w / 2, p.y + p.h / 2, ["#7fd4ff", "#ffffff"], 14);
      sound.play("shield");
      return;
    }
    if (battle?.mode === "gems") {
      // En la Caza de gemas un golpe no quita vida: hace soltar una gema.
      loseGem(p);
      p.hurt = HURT_FRAMES;
      p.vx = away * KNOCKBACK;
      p.vy = -KNOCKBACK;
      sound.play("hurt");
      return;
    }
    p.hearts--;
    cleanRun = false;
    if (p.hearts <= 0) {
      killPlayer(p, `${p.ch.name} ${cause}`, ["#5a3d6b", "#2b1d33"]);
      return;
    }
    p.hurt = HURT_FRAMES;
    p.vx = away * KNOCKBACK;
    p.vy = -KNOCKBACK;
    burst(p.x + p.w / 2, p.y + p.h / 2, ["#ff6b6b", "#ffffff"], 12);
    sound.play("hurt");
  }

  // Los pinchos quitan una vida (no matan de golpe como los charcos).
  function spikeContacts() {
    for (const s of spikes) {
      for (const p of players) {
        if (!p.alive || p.hurt > 0 || !intersects(s.c * T + 4, (s.r + 1) * T - 12, T - 8, 12, p)) continue;
        hurtPlayer(p, { x: s.c * T, w: T }, "se chuzó con unas púas");
        if (state !== "playing") return;
      }
    }
  }

  // Tablones frágiles: se caen un rato después de pisarlos y vuelven a aparecer más tarde.
  function updateCrumbles() {
    const standing = [...players.filter((p) => p.alive), ...boxes];
    for (const cr of crumbles) {
      const x = cr.c * T;
      const y = cr.r * T;
      if (cr.gone > 0) {
        // Solo vuelve si no hay nadie dentro de su hueco.
        if (--cr.gone === 0) {
          if ([...standing, ...enemies.filter((e) => e.alive)].some((b) => intersects(x, y, T, T, b))) cr.gone = 1;
          else grid[cr.r][cr.c] = CRUMBLE_TILE;
        }
      } else if (cr.t > 0) {
        if (--cr.t === 0) {
          grid[cr.r][cr.c] = " ";
          cr.gone = CRUMBLE_RESPAWN;
          burst(x + T / 2, y + T / 2, ["#8a5a2b", "#c58b4c", "#5e3d1a"], 12);
          sound.play("crumble");
        }
      } else if (standing.some((b) => intersects(x, y - 1, T, 1, b))) {
        cr.t = CRUMBLE_FRAMES;
      }
    }
  }

  // Bomba: abre el muro agrietado entero y acaba con los bichos que haya cerca.
  function explode(c, r) {
    startDissolve(c, r);
    const cx = c * T + T / 2;
    const cy = r * T + T / 2;
    for (const e of enemies) {
      if (e.alive && Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy) < BOMB_RADIUS * T) defeatEnemy(e);
    }
    burst(cx, cy, ["#ffb347", "#ff6b3d", "#fff3c4", "#5a4a33"], 40);
    sound.play("boom");
  }

  // ---------------------------------------------------------------------------
  // Objetos (llaves, orbes de arma, corazones): cualquiera puede cogerlos y van a su inventario
  // ---------------------------------------------------------------------------
  function collectItems() {
    for (const it of items) {
      if (it.taken) continue;
      for (const p of players) {
        if (!p.alive || !intersects(it.c * T + 6, it.r * T + 6, T - 12, T - 12, p)) continue;
        // Quien ya lo tiene (arma, botas, escudo lleno) o tiene la vida llena lo deja para otro.
        if (it.type === "weapon" && p.inv.weapon) continue;
        if (it.type === "boots" && p.inv.boots) continue;
        if (it.type === "shield" && p.inv.shield >= MAX_SHIELDS) continue;
        if (it.type === "lantern" && p.inv.lantern) continue;
        if (it.type === "swap") {
          swapCharacters();
        } else if (it.type === "heart") {
          if (p.hearts >= MAX_HEARTS) continue;
          p.hearts++;
          sound.play("heart");
        } else {
          if (it.type === "key") p.inv.keys++;
          else if (it.type === "weapon") p.inv.weapon = true;
          else if (it.type === "boots") p.inv.boots = true;
          else if (it.type === "shield") p.inv.shield++;
          else if (it.type === "lantern") p.inv.lantern = true;
          else p.inv.bombs++;
          sound.play("pickup");
        }
        it.taken = true;
        burst(it.c * T + T / 2, it.r * T + T / 2, ["#ffe08a", "#ffffff"], 14);
        break;
      }
    }
  }

  // Amuleto del cambio: los tres cambian de personaje en ronda (Chispa → Gota → Acidito → Chispa).
  // Cada jugador conserva sus teclas, su sitio y su inventario; cambian su elemento y su puerta.
  function swapCharacters() {
    for (const p of players) {
      p.ch = CHARACTERS[(CHARACTERS.indexOf(p.ch) + 1) % CHARACTERS.length];
      p.swapFlash = 150;
      // Quien estaba cruzando una barrera que ahora es sólida para él sale al hueco libre más cercano.
      for (let d = 1; d <= T && solidAt(p.x, p.y, p.w, p.h, p); d++) {
        if (!solidAt(p.x, p.y + d, p.w, p.h, p)) p.y += d;
        else if (!solidAt(p.x, p.y - d, p.w, p.h, p)) p.y -= d;
      }
      burst(p.x + p.w / 2, p.y + p.h / 2, [p.ch.color, "#ffffff", ELEMENTS[p.ch.immune].top], 24);
    }
    sound.play("swap");
  }

  // ---------------------------------------------------------------------------
  // Portales: personajes y cajas aparecen en la pareja conservando su velocidad
  // ---------------------------------------------------------------------------
  function portalUnder(b) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    return portals.find((p) => cx >= p.c * T && cx < (p.c + 1) * T && cy >= p.r * T - 8 && cy < (p.r + 1) * T) || null;
  }

  function updatePortals() {
    for (const b of [...players.filter((p) => p.alive), ...boxes]) {
      const here = portalUnder(b);
      // Tras salir por un portal hay que dejarlo antes de poder volver a usarlo.
      if (b.portalLock) {
        if (here !== b.portalLock) b.portalLock = null;
        continue;
      }
      if (!here) continue;
      const to = here.pair;
      if (!to) continue;
      const nx = to.c * T + (T - b.w) / 2;
      const ny = (to.r + 1) * T - b.h;
      if (solidAt(nx, ny, b.w, b.h, b)) continue;
      burst(b.x + b.w / 2, b.y + b.h / 2, [PORTAL_COLORS[here.id], "#ffffff"], 10);
      b.x = nx;
      b.y = ny;
      b.remX = b.remY = 0;
      b.portalLock = to;
      burst(nx + b.w / 2, ny + b.h / 2, [PORTAL_COLORS[to.id], "#ffffff"], 10);
      sound.play("portal");
    }
  }

  // ---------------------------------------------------------------------------
  // Enemigos
  // ---------------------------------------------------------------------------
  function nearestPlayer(e, maxDx, maxDy) {
    let best = null;
    let bestD = Infinity;
    for (const p of players) {
      if (!p.alive) continue;
      const dx = p.x + p.w / 2 - (e.x + e.w / 2);
      const dy = p.y + p.h / 2 - (e.y + e.h / 2);
      if (Math.abs(dx) >= maxDx || Math.abs(dy) >= maxDy) continue;
      const d = Math.hypot(dx, dy);
      if (d < bestD) {
        best = p;
        bestD = d;
      }
    }
    return best;
  }

  function updateEnemies() {
    for (const e of enemies) {
      if (!e.alive) continue;
      const def = ENEMIES[e.type];
      e.anim++;
      if (e.type === "turret") {
        // Dispara cuando ve a alguien en su fila, delante de ella.
        if (e.cooldown > 0) e.cooldown--;
        const seen = players.some(
          (p) => p.alive && Math.abs(p.y + p.h - (e.y + e.h)) < T && (p.x - e.x) * e.facing > 0 && Math.abs(p.x - e.x) < TURRET_SIGHT * T,
        );
        if (seen && e.cooldown === 0) {
          e.cooldown = TURRET_RATE;
          darts.push({ x: e.facing > 0 ? e.x + e.w : e.x - 10, y: e.y + 8, w: 10, h: 6, vx: e.facing * DART_SPEED });
          sound.play("dart");
        }
        continue;
      }
      if (e.type === "ghost") {
        // Atraviesa las paredes hacia el personaje más cercano; si no ve a nadie, flota quieto.
        const p = nearestPlayer(e, GHOST_SIGHT * T, GHOST_SIGHT_ROWS * T);
        if (p) {
          const dx = p.x + p.w / 2 - (e.x + e.w / 2);
          const dy = p.y + p.h / 2 - (e.y + e.h / 2);
          const d = Math.hypot(dx, dy) || 1;
          e.x += (dx / d) * def.speed;
          e.y += (dy / d) * def.speed;
          e.vx = dx;
        }
        continue;
      }
      if (!def.flies) {
        e.vy = Math.min(e.vy + GRAVITY, MAX_FALL);
        if (!moveY(e, e.vy)) e.vy = 0;
        // El escarabajo se da la vuelta antes de caerse de un borde.
        const dir = Math.sign(e.vx);
        const aheadX = dir > 0 ? e.x + e.w : e.x - 1;
        if (isOnGround(e) && !solidAt(aheadX, e.y + e.h, 1, 1, e)) e.vx = -e.vx;
      }
      if (!moveX(e, e.vx)) e.vx = -e.vx;
    }
  }

  function enemyContacts() {
    for (const e of enemies) {
      if (!e.alive) continue;
      for (const p of players) {
        if (!p.alive || !intersects(e.x + 2, e.y + 2, e.w - 4, e.h - 2, p)) continue;
        const wasAbove = p.y + p.h - p.vy <= e.y + 6;
        if (p.vy > 0 && wasAbove && ENEMIES[e.type].stompable) {
          defeatEnemy(e);
          p.vy = -STOMP_BOUNCE;
          sound.play("stomp");
        } else if (p.hurt === 0) {
          // Saltar sobre un erizo también duele (y rebota).
          if (wasAbove && e.type === "hedgehog") p.vy = -STOMP_BOUNCE;
          hurtPlayer(p, e, `fue derrotado por ${ENEMIES[e.type].name}`);
          if (state !== "playing") return;
        }
      }
    }
  }

  function updateDarts() {
    for (const d of darts) {
      d.x += d.vx;
      const hit = players.find((p) => p.alive && (!d.target || p === d.target) && intersects(d.x, d.y, d.w, d.h, p));
      if (hit) {
        if (hit.hurt === 0) hurtPlayer(hit, d, d.cause || "fue alcanzado por un dardo");
        d.dead = true;
        if (state !== "playing") break;
      } else if (solidAt(d.x, d.y, d.w, d.h, null)) {
        // Las paredes, las barreras y las cajas paran los dardos.
        burst(d.x + d.w / 2, d.y + d.h / 2, ["#c9c2b0", "#6d6658"], 5);
        d.dead = true;
      }
    }
    darts = darts.filter((d) => !d.dead);
  }

  function defeatEnemy(e) {
    e.alive = false;
    burst(e.x + e.w / 2, e.y + e.h / 2, ["#6b4f8a", "#2b1d33", "#c9b6e4"], 20);
  }

  // ---------------------------------------------------------------------------
  // Disparos: cada personaje lanza su elemento, que rompe a distancia el bloque que él rompe
  // ---------------------------------------------------------------------------
  function shoot(p) {
    p.shotCooldown = SHOT_COOLDOWN;
    shots.push({
      owner: p,
      type: p.ch.immune,
      x: p.x + p.w / 2 - 5 + p.facing * 8,
      y: p.y + 8,
      w: 10,
      h: 10,
      vx: p.facing * SHOT_SPEED,
      life: SHOT_LIFE,
    });
    sound.play("shot");
  }

  function updateShots() {
    for (const s of shots) {
      s.x += s.vx;
      s.life--;
      if (boss && hitBoss(s)) {
        s.life = 0;
        continue;
      }
      if (colossus && hitColossus(s)) {
        s.life = 0;
        continue;
      }
      // En batalla, los disparos le dan a los rivales (al que dispara, no).
      const rival = battle && players.find((p) => p.alive && p !== s.owner && intersects(s.x, s.y, s.w, s.h, p));
      if (rival) {
        if (rival.hurt === 0 && !battle.roundEnd) hurtPlayer(rival, s, `recibió un disparo de ${s.owner.ch.name}`);
        s.life = 0;
        continue;
      }
      const hitEnemy = enemies.find((e) => e.alive && intersects(s.x, s.y, s.w, s.h, e));
      if (hitEnemy) {
        defeatEnemy(hitEnemy);
        sound.play("hit");
        s.life = 0;
        continue;
      }
      if (solidAt(s.x, s.y, s.w, s.h, s.owner)) {
        const c = Math.floor((s.x + s.w / 2 + Math.sign(s.vx) * 4) / T);
        const r = Math.floor((s.y + s.h / 2) / T);
        const t = tileAt(c, r);
        if (BREAKABLE[t]?.by === s.type && !dissolving.has(key(c, r))) startDissolve(c, r);
        const el = ELEMENTS[s.type];
        burst(s.x + s.w / 2, s.y + s.h / 2, [el.top, el.body], 8);
        s.life = 0;
      }
    }
    shots = shots.filter((s) => s.life > 0);
  }

  // ---------------------------------------------------------------------------
  // Jefe final: flota sobre la arena; su ojo cambia de color y solo le daña ese elemento
  // ---------------------------------------------------------------------------
  function makeBoss(c, r) {
    const cfg = level.boss || {};
    const aimRow = cfg.aimRow ?? 11; // fila desde la que se le dispara al ojo cuando flota
    const shotCenter = (row) => (row + 1) * T - PH + 13;
    const visorCenter = (BOSS_VISOR[0] + BOSS_VISOR[1]) / 2;
    return {
      name: cfg.name || "El Guardián del Templo",
      x: c * T,
      y: shotCenter(aimRow) - visorCenter,
      hoverY: shotCenter(aimRow) - visorCenter,
      groundY: (grid.length - 1) * T - BOSS_H,
      aimRow,
      minX: (cfg.left ?? 6) * T,
      maxX: ((cfg.right ?? grid[0].length - 7) + 1) * T - BOSS_W,
      dir: 1,
      phase: 0,
      hp: BOSS_HP,
      state: "intro", // intro | hover | rise | dive | ground | return | dying | dead
      timer: BOSS_INTRO,
      dartTimer: 60,
      rockTimer: 100,
      slamTimer: BOSS_SLAM_RATE,
      flash: 0,
    };
  }

  const bossBody = (b) => ({ x: b.x, y: b.y, w: BOSS_W, h: BOSS_H });

  // Un disparo que toca al jefe se gasta; solo le hace daño en el ojo y con el elemento de la fase.
  function hitBoss(s) {
    const b = boss;
    if (b.state === "dying" || b.state === "dead" || !intersects(s.x, s.y, s.w, s.h, bossBody(b))) return false;
    const visor = { x: b.x, y: b.y + BOSS_VISOR[0], w: BOSS_W, h: BOSS_VISOR[1] - BOSS_VISOR[0] };
    const el = BOSS_PHASES[b.phase];
    if (b.state !== "intro" && s.type === el && intersects(s.x, s.y, s.w, s.h, visor)) {
      b.hp--;
      b.flash = 10;
      burst(s.x + s.w / 2, s.y + s.h / 2, [ELEMENTS[el].top, ELEMENTS[el].body, "#ffffff"], 16);
      sound.play("bossHit");
      if (b.hp <= 0) nextBossPhase(b);
    } else {
      burst(s.x + s.w / 2, s.y + s.h / 2, ["#c9c2b0", "#6d6658"], 6);
      sound.play("clink");
    }
    return true;
  }

  function nextBossPhase(b) {
    if (b.phase < BOSS_PHASES.length - 1) {
      b.phase++;
      b.hp = BOSS_HP;
      b.slamTimer = 120;
      shake = Math.max(shake, 14);
      burst(b.x + BOSS_W / 2, b.y + BOSS_H / 2, [ELEMENTS[BOSS_PHASES[b.phase]].body, "#ffffff"], 40);
      sound.play("roar");
    } else {
      b.state = "dying";
      b.timer = 100;
      sound.play("roar");
    }
  }

  function spawnEnemy(kind, x, y) {
    const { w, h, speed } = ENEMIES[kind];
    enemies.push(Object.assign(makeBody("enemy", x, y, w, h), { type: kind, vx: -speed, alive: true, facing: -1, cooldown: 0, anim: 0 }));
  }

  function updateBoss() {
    const b = boss;
    if (b.flash > 0) b.flash--;
    updateRocksAndWaves();
    if (b.state === "dead") return;
    if (b.state === "dying") {
      shake = Math.max(shake, 4);
      if (b.timer % 6 === 0) {
        burst(b.x + Math.random() * BOSS_W, b.y + Math.random() * BOSS_H, ["#ffb347", "#c86bff", "#ffffff"], 12);
        sound.play("crumble");
      }
      if (--b.timer <= 0) defeatBoss(b);
      return;
    }
    if (b.state === "intro") {
      if (--b.timer <= 0) b.state = "hover";
      return;
    }

    const phase = b.phase;
    if (b.state === "hover") {
      b.x += b.dir * BOSS_SPEED[phase];
      if (b.x <= b.minX) [b.x, b.dir] = [b.minX, 1];
      if (b.x >= b.maxX) [b.x, b.dir] = [b.maxX, -1];
      // Dardo de piedra a la altura del ojo contra quien puede hacerle daño (el del color de su ojo)
      if (--b.dartTimer <= 0) {
        b.dartTimer = BOSS_DART_RATE[phase];
        const target = players.find((p) => p.alive && p.ch.immune === BOSS_PHASES[phase]);
        if (target) {
          const dir = Math.sign(target.x - (b.x + BOSS_W / 2)) || 1;
          // Solo hiere a su objetivo: atraviesa a los demás (va del color del ojo para que se vea).
          darts.push({ x: dir > 0 ? b.x + BOSS_W : b.x - 12, y: b.y + 55, w: 12, h: 6, vx: dir * 3.5, cause: "fue alcanzado por el Guardián", target, color: ELEMENTS[BOSS_PHASES[phase]].body });
          sound.play("dart");
        }
      }
      // Lluvia de rocas sobre la arena
      if (--b.rockTimer <= 0) {
        b.rockTimer = BOSS_ROCK_RATE[phase];
        for (const vx of [-2.2, 0, 2.2]) rocks.push({ x: b.x + BOSS_W / 2 - 7, y: b.y + BOSS_H, w: 14, h: 14, vx, vy: -1.5 });
      }
      if (phase >= 1 && --b.slamTimer <= 0) b.state = "rise";
    } else if (b.state === "rise") {
      b.y -= 3;
      if (b.y <= b.hoverY - 70) b.state = "dive";
    } else if (b.state === "dive") {
      b.y += 9;
      if (b.y >= b.groundY) {
        // Se estrella: tiembla todo y salen ondas de choque por el suelo
        b.y = b.groundY;
        b.state = "ground";
        b.timer = BOSS_GROUND_TIME;
        shake = 22;
        const floorY = b.groundY + BOSS_H;
        waves.push({ x: b.x - 24, y: floorY - 14, w: 22, h: 14, vx: -4 }, { x: b.x + BOSS_W + 2, y: floorY - 14, w: 22, h: 14, vx: 4 });
        burst(b.x + BOSS_W / 2, floorY, ["#8a7a62", "#c9c2b0"], 30);
        sound.play("boom");
        if (phase >= 2) {
          const batY = (b.aimRow + 1) * T - ENEMIES.bat.h;
          spawnEnemy("bat", b.minX, batY);
          spawnEnemy("bat", b.maxX + BOSS_W - ENEMIES.bat.w, batY);
        }
      }
    } else if (b.state === "ground") {
      if (--b.timer <= 0) b.state = "return";
    } else if (b.state === "return") {
      b.y -= 3;
      if (b.y <= b.hoverY) {
        b.y = b.hoverY;
        b.state = "hover";
        b.slamTimer = BOSS_SLAM_RATE;
      }
    }

    // Tocarlo duele (y si cae encima de alguien, más)
    const body = { x: b.x + 6, y: b.y + 6, w: BOSS_W - 12, h: BOSS_H - 10 };
    for (const p of players) {
      if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
        hurtPlayer(p, bossBody(b), "fue aplastado por el Guardián");
        if (state !== "playing") return;
      }
    }
  }

  function updateRocksAndWaves() {
    for (const r of rocks) {
      r.vy = Math.min(r.vy + 0.3, MAX_FALL);
      r.x += r.vx;
      r.y += r.vy;
      const hit = players.find((p) => p.alive && intersects(r.x, r.y, r.w, r.h, p));
      if (hit) {
        // A Chispa una bola de nieve no le hace nada: se derrite al tocarla.
        if (r.snow && hit.ch.immune === "fire") burst(r.x + r.w / 2, r.y + r.h / 2, ["#e8f6ff", "#bfe9ff"], 8);
        else if (hit.hurt === 0) hurtPlayer(hit, r, r.cause || "fue golpeado por una roca");
        r.dead = true;
      } else if (solidAt(r.x, r.y, r.w, r.h, null)) {
        burst(r.x + r.w / 2, r.y + r.h, ["#8a7a62", "#5a4a33"], 6);
        r.dead = true;
      }
      if (state !== "playing") break;
    }
    rocks = rocks.filter((r) => !r.dead);
    for (const w of waves) {
      w.x += w.vx;
      const hit = players.find((p) => p.alive && intersects(w.x, w.y, w.w, w.h, p));
      if (hit && hit.hurt === 0) hurtPlayer(hit, w, w.cause || "no saltó la onda del Guardián");
      if (solidAt(w.x, w.y, w.w, w.h - 2, null) || w.x < -40 || w.x > LW + 40) w.dead = true;
      if (state !== "playing") break;
    }
    waves = waves.filter((w) => !w.dead);
  }

  function defeatBoss(b) {
    b.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(b.x + BOSS_W / 2, b.y + BOSS_H / 2, ["#ffb347", "#c86bff", "#ffe08a", "#ffffff", "#5a4a33"], 90);
    sound.play("boom");
    sound.play("win");
    // Caen sus murciélagos, sus rocas y el sello de las puertas.
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    waves = [];
    darts = [];
    breakSeals();
  }

  function breakSeals() {
    for (const br of breakables) {
      if (br.type === SEAL_TILE && grid[br.r][br.c] === SEAL_TILE && !dissolving.has(key(br.c, br.r))) startDissolve(br.c, br.r);
    }
  }

  // ---------------------------------------------------------------------------
  // Gólem de magma: patrulla el suelo, lanza brasas y da pisotones; cada barril de agua que
  // le toca lo enfría (un golpe). Al cuarto se queda hecho obsidiana y se rompe el sello.
  // ---------------------------------------------------------------------------
  function makeGolem(c, r) {
    const cfg = level.golem || {};
    return {
      name: cfg.name || "El Gólem de magma",
      x: c * T + T / 2 - GOLEM_W / 2,
      y: (r + 1) * T - GOLEM_H,
      minX: (cfg.left ?? 3) * T,
      maxX: ((cfg.right ?? grid[0].length - 4) + 1) * T - GOLEM_W,
      dir: -1,
      hits: 0,
      state: "intro", // intro | walk | stomp | hurt | dying | dead
      timer: 90,
      stompTimer: GOLEM_STOMP_RATE[0],
      emberTimer: GOLEM_EMBER_RATE[0] / 2,
      flash: 0,
      anim: 0,
    };
  }

  const golemBody = (g) => ({ x: g.x + 8, y: g.y + 10, w: GOLEM_W - 16, h: GOLEM_H - 10 });

  function updateGolem() {
    const g = golem;
    if (g.flash > 0) g.flash--;
    g.anim++;
    updateRocksAndWaves();
    if (g.state === "dead" || state !== "playing") return;
    if (g.state === "dying") {
      shake = Math.max(shake, 3);
      if (g.timer % 6 === 0) {
        burst(g.x + Math.random() * GOLEM_W, g.y + Math.random() * GOLEM_H, ["#1b1726", "#6f63a0", "#ff8a3d", "#e8e8f0"], 10);
        sound.play("crumble");
      }
      if (--g.timer <= 0) defeatGolem(g);
      return;
    }
    if (g.state === "intro") {
      if (--g.timer <= 0) g.state = "walk";
      return;
    }

    // Un barril de agua que le toca se gasta y le da un golpe (mientras se recupera, no).
    const body = golemBody(g);
    if (g.state !== "hurt") {
      const barrel = boxes.find((b) => b.fill === "water" && intersects(body.x, body.y, body.w, body.h, b));
      if (barrel) {
        boxes = boxes.filter((b) => b !== barrel);
        hitGolem(g);
        return;
      }
    }

    const lvl = Math.min(g.hits, GOLEM_SPEED.length - 1);
    if (g.state === "hurt") {
      if (--g.timer <= 0) g.state = "walk";
    } else if (g.state === "walk") {
      g.x += g.dir * GOLEM_SPEED[lvl];
      if (g.x <= g.minX) [g.x, g.dir] = [g.minX, 1];
      if (g.x >= g.maxX) [g.x, g.dir] = [g.maxX, -1];
      if (--g.emberTimer <= 0) {
        g.emberTimer = GOLEM_EMBER_RATE[lvl];
        for (const vx of [-2.6, -1.1, 1.1, 2.6]) {
          rocks.push({ x: g.x + GOLEM_W / 2 - 7, y: g.y + 6, w: 14, h: 14, vx, vy: -7, ember: true, cause: "se quemó con una brasa del Gólem" });
        }
        sound.play("shot");
      }
      if (--g.stompTimer <= 0) {
        g.state = "stomp";
        g.timer = 40;
      }
    } else if (g.state === "stomp") {
      // Levanta un pie y lo deja caer: ondas de choque a los dos lados.
      if (--g.timer <= 0) {
        g.state = "walk";
        g.stompTimer = GOLEM_STOMP_RATE[lvl];
        shake = 18;
        const floorY = g.y + GOLEM_H;
        const cause = "no saltó la onda del Gólem";
        waves.push({ x: g.x - 24, y: floorY - 14, w: 22, h: 14, vx: -4, cause }, { x: g.x + GOLEM_W + 2, y: floorY - 14, w: 22, h: 14, vx: 4, cause });
        burst(g.x + GOLEM_W / 2, floorY, ["#ff8a3d", "#ffd166", "#5a4a33"], 30);
        sound.play("boom");
      }
    }

    // Tocarlo quema.
    for (const p of players) {
      if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
        hurtPlayer(p, { x: g.x, w: GOLEM_W }, "se quemó con el Gólem de magma");
        if (state !== "playing") return;
      }
    }
  }

  function hitGolem(g) {
    g.hits++;
    g.flash = 24;
    shake = Math.max(shake, 8);
    burst(g.x + GOLEM_W / 2, g.y + GOLEM_H / 3, ["#e8e8f0", "#ffffff", "#9fd8ff", "#b9b4cc"], 40); // vapor
    sound.play("hiss");
    sound.play("bossHit");
    if (g.hits >= GOLEM_HP) {
      g.state = "dying";
      g.timer = 90;
      sound.play("roar");
      return;
    }
    g.state = "hurt";
    g.timer = GOLEM_HURT;
    g.stompTimer = Math.min(g.stompTimer, GOLEM_STOMP_RATE[g.hits]);
  }

  function defeatGolem(g) {
    g.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(g.x + GOLEM_W / 2, g.y + GOLEM_H / 2, ["#1b1726", "#6f63a0", "#ff8a3d", "#ffffff"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    waves = [];
    // Los barriles de los dispensadores se evaporan (así ninguno acaba tapando una puerta).
    for (const b of boxes) if (b.from) burst(b.x + b.w / 2, b.y + b.h / 2, ["#e8e8f0", "#9fd8ff"], 12);
    boxes = boxes.filter((b) => !b.from);
    breakSeals();
  }

  // ---------------------------------------------------------------------------
  // Cangrejo hirviente
  // ---------------------------------------------------------------------------
  function makeCrab(c, r) {
    const cfg = level.crab || {};
    return {
      name: cfg.name || "El Cangrejo hirviente",
      x: c * T + T / 2 - CRAB_W / 2,
      y: (r + 1) * T - CRAB_H,
      floorY: (r + 1) * T - CRAB_H, // siempre anda por este suelo (al saltar vuelve a él)
      minX: (cfg.left ?? 2) * T,
      maxX: ((cfg.right ?? grid[0].length - 3) + 1) * T - CRAB_W,
      dir: -1,
      hits: 0,
      state: "intro", // intro | walk | windup | rest | jump | hurt | dying | dead
      timer: 120,
      jumpTimer: CRAB_JUMP_RATE[0],
      vy: 0,
      flash: 0,
      anim: 0,
    };
  }

  const crabWeak = (k) => CRAB_PHASES[Math.min(CRAB_PHASES.length - 1, Math.floor(k.hits / CRAB_HITS_PER_PHASE))];
  const crabBody = (k) => ({ x: k.x + 6, y: k.y + 8, w: CRAB_W - 12, h: CRAB_H - 8 });
  const crabWeakText = (k) => {
    const el = crabWeak(k);
    return `Ahora le duele ${ELEMENTS[el].name}: llévenlo a un géiser de ${CHARACTERS.find((ch) => ch.immune === el).name}`;
  };

  function updateCrab() {
    const k = crab;
    if (k.flash > 0) k.flash--;
    k.anim++;
    updateRocksAndWaves();
    if (k.state === "dead" || state !== "playing") return;
    if (k.state === "dying") {
      shake = Math.max(shake, 3);
      if (k.timer % 6 === 0) {
        burst(k.x + Math.random() * CRAB_W, k.y + Math.random() * CRAB_H, ["#e8e8f0", "#ff8a3d", "#ffd166", "#ffffff"], 10);
        sound.play("hiss");
      }
      if (--k.timer <= 0) defeatCrab(k);
      return;
    }
    if (k.state === "intro") {
      if (--k.timer <= 0) {
        k.state = "walk";
        toast = { text: crabWeakText(k), frames: TOAST_FRAMES };
      }
      return;
    }

    // Un chorro del elemento que le duele, saliendo debajo de él: un golpe.
    const body = crabBody(k);
    if (k.state !== "hurt" && k.state !== "jump") {
      const weak = crabWeak(k);
      const jet = geysers.find((g) => {
        if (g.type !== weak || g.h < T) return false;
        const z = geyserRect(g);
        return z && intersects(z.x, z.y, z.w, z.h, body);
      });
      if (jet) {
        hitCrab(k);
        return;
      }
    }

    const lvl = Math.min(k.hits, CRAB_SPEED.length - 1);
    // Persigue al más cercano de los que pisan su suelo; si todos están en las repisas, se queda
    // debajo del más cercano (allí no los alcanza).
    const cx = k.x + CRAB_W / 2;
    const onFloor = (p) => Math.abs(p.y + p.h - (k.floorY + CRAB_H)) < T;
    const alive = players.filter((p) => p.alive);
    const pool = alive.some(onFloor) ? alive.filter(onFloor) : alive;
    const target = pool.reduce((best, p) => {
      const d = Math.abs(p.x + p.w / 2 - cx);
      return !best || d < best.d ? { p, d } : best;
    }, null)?.p;
    const move = (dx) => {
      k.x = Math.max(k.minX, Math.min(k.maxX, k.x + dx));
    };

    if (k.state === "hurt") {
      // Huye hacia la pared que tenga más lejos, rápido.
      move(k.dir * 2.6);
      if (--k.timer <= 0) k.state = "walk";
    } else if (k.state === "walk") {
      if (target) {
        const dx = target.x + target.w / 2 - cx;
        k.dir = Math.sign(dx) || k.dir;
        const sameFloor = Math.abs(target.y + target.h - (k.y + CRAB_H)) < T;
        if (Math.abs(dx) <= CRAB_REACH && sameFloor) {
          k.state = "windup";
          k.timer = CRAB_WINDUP;
          sound.play("move");
        } else if (Math.abs(dx) > 8) move(k.dir * CRAB_SPEED[lvl]);
      }
      if (--k.jumpTimer <= 0) {
        k.state = "jump";
        k.vy = -9;
      }
    } else if (k.state === "windup") {
      if (--k.timer <= 0) {
        // Pellizco: hace daño a quien siga al alcance de las tenazas.
        const reach = { x: k.x - 26, y: k.y - 6, w: CRAB_W + 52, h: CRAB_H + 6 };
        for (const p of players) {
          if (p.alive && p.hurt === 0 && intersects(reach.x, reach.y, reach.w, reach.h, p)) {
            hurtPlayer(p, { x: k.x, w: CRAB_W }, "se llevó un pellizco del Cangrejo hirviente");
            if (state !== "playing") return;
          }
        }
        burst(cx + k.dir * (CRAB_W / 2 + 10), k.y + 20, ["#ff8a3d", "#ffffff"], 10);
        sound.play("hurt");
        k.state = "rest";
        k.timer = CRAB_REST;
      }
    } else if (k.state === "rest") {
      if (--k.timer <= 0) k.state = "walk";
    } else if (k.state === "jump") {
      k.vy += GRAVITY;
      k.y += k.vy;
      if (k.y >= k.floorY) {
        k.y = k.floorY;
        k.vy = 0;
        k.state = "walk";
        k.jumpTimer = CRAB_JUMP_RATE[lvl];
        shake = 14;
        const cause = "no saltó la onda del Cangrejo";
        waves.push({ x: k.x - 24, y: k.y + CRAB_H - 14, w: 22, h: 14, vx: -4, cause }, { x: k.x + CRAB_W + 2, y: k.y + CRAB_H - 14, w: 22, h: 14, vx: 4, cause });
        burst(cx, k.y + CRAB_H, ["#ff8a3d", "#ffd166", "#5a3a30"], 24);
        sound.play("boom");
      }
    }

    // Tocarlo quema (menos mientras huye: así no castiga al que lo acaba de golpear).
    if (k.state !== "hurt") {
      for (const p of players) {
        if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
          hurtPlayer(p, { x: k.x, w: CRAB_W }, "se quemó con el Cangrejo hirviente");
          if (state !== "playing") return;
        }
      }
    }
  }

  function hitCrab(k) {
    const before = crabWeak(k);
    k.hits++;
    k.flash = 30;
    shake = Math.max(shake, 8);
    burst(k.x + CRAB_W / 2, k.y + CRAB_H / 3, ["#e8e8f0", "#ffffff", ELEMENTS[before].top, ELEMENTS[before].body], 40);
    sound.play("hiss");
    sound.play("bossHit");
    if (k.hits >= CRAB_HP) {
      k.state = "dying";
      k.timer = 90;
      sound.play("roar");
      return;
    }
    k.state = "hurt";
    k.timer = CRAB_HURT;
    // Huye hacia la pared que tiene más lejos.
    k.dir = k.x - k.minX > k.maxX - k.x ? -1 : 1;
    if (crabWeak(k) !== before) toast = { text: crabWeakText(k), frames: TOAST_FRAMES };
  }

  function defeatCrab(k) {
    k.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(k.x + CRAB_W / 2, k.y + CRAB_H / 2, ["#ff8a3d", "#ffd166", "#e8e8f0", "#ffffff"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    waves = [];
    breakSeals();
  }

  // ---------------------------------------------------------------------------
  // Autómata de la forja
  // ---------------------------------------------------------------------------
  function makeAutomaton(c, r) {
    const cfg = level.automaton || {};
    return {
      name: cfg.name || "El Autómata de la forja",
      x: c * T + T / 2 - AUTO_W / 2,
      y: (r + 1) * T - AUTO_H,
      minX: (cfg.left ?? 2) * T,
      maxX: ((cfg.right ?? grid[0].length - 3) + 1) * T - AUTO_W,
      dir: -1,
      hits: 0,
      state: "intro", // intro | walk | windup | rest | stunned | dying | dead
      timer: 120,
      rivetTimer: AUTO_RIVET_RATE[0],
      flash: 0,
      anim: 0,
    };
  }

  const autoBody = (a) => ({ x: a.x + 8, y: a.y + 6, w: AUTO_W - 16, h: AUTO_H - 6 });

  function updateAutomaton() {
    const a = automaton;
    if (a.flash > 0) a.flash--;
    a.anim++;
    updateRocksAndWaves();
    if (a.state === "dead" || state !== "playing") return;
    if (a.state === "dying") {
      shake = Math.max(shake, 3);
      if (a.timer % 6 === 0) {
        burst(a.x + Math.random() * AUTO_W, a.y + Math.random() * AUTO_H, ["#ffd166", "#ff8a3d", "#9a9aa6", "#ffffff"], 10);
        sound.play("boom");
      }
      if (--a.timer <= 0) defeatAutomaton(a);
      return;
    }
    if (a.state === "intro") {
      if (--a.timer <= 0) {
        a.state = "walk";
        toast = { text: "Cada prensa cae con el botón de su color, en los balcones. Cada una aguanta dos golpes.", frames: TOAST_FRAMES };
      }
      return;
    }

    const lvl = Math.min(a.hits, AUTO_SPEED.length - 1);
    const cx = a.x + AUTO_W / 2;
    const floorY = a.y + AUTO_H;
    const onFloor = (p) => Math.abs(p.y + p.h - floorY) < T;
    const alive = players.filter((p) => p.alive);
    const pool = alive.some(onFloor) ? alive.filter(onFloor) : alive;
    const target = pool.reduce((best, p) => {
      const d = Math.abs(p.x + p.w / 2 - cx);
      return !best || d < best.d ? { p, d } : best;
    }, null)?.p;

    // Remaches en arco hacia quien persigue, solo de lejos (de cerca usa los martillos); también
    // a los de los balcones cuando no hay nadie en el suelo.
    const far = target && Math.abs(target.x + target.w / 2 - cx) > 180;
    if (a.state !== "stunned" && far && --a.rivetTimer <= 0) {
      a.rivetTimer = AUTO_RIVET_RATE[lvl];
      const tx = target.x + target.w / 2;
      const vx = Math.max(-6, Math.min(6, (tx - cx) / 50));
      rocks.push({ x: cx - 6, y: a.y + 4, w: 12, h: 12, vx, vy: -7.5, rivet: true, cause: "recibió un remache del Autómata" });
      sound.play("shot");
    }

    if (a.state === "stunned") {
      if (--a.timer <= 0) a.state = "walk";
    } else if (a.state === "walk") {
      if (target) {
        const dx = target.x + target.w / 2 - cx;
        a.dir = Math.sign(dx) || a.dir;
        if (Math.abs(dx) <= AUTO_REACH && onFloor(target)) {
          a.state = "windup";
          a.timer = AUTO_WINDUP;
          sound.play("move");
        } else if (Math.abs(dx) > 8) a.x = Math.max(a.minX, Math.min(a.maxX, a.x + a.dir * AUTO_SPEED[lvl]));
      }
    } else if (a.state === "windup") {
      if (--a.timer <= 0) {
        // Martillazo: daña a quien siga al alcance y hace temblar el suelo.
        const reach = { x: a.x - 30, y: a.y - 10, w: AUTO_W + 60, h: AUTO_H + 10 };
        for (const p of players) {
          if (p.alive && p.hurt === 0 && intersects(reach.x, reach.y, reach.w, reach.h, p)) {
            hurtPlayer(p, { x: a.x, w: AUTO_W }, "recibió un martillazo del Autómata");
            if (state !== "playing") return;
          }
        }
        shake = Math.max(shake, 10);
        burst(cx + a.dir * (AUTO_W / 2 + 6), floorY, ["#ffd166", "#9a9aa6", "#5a4a33"], 18);
        sound.play("boom");
        a.state = "rest";
        a.timer = AUTO_REST;
      }
    } else if (a.state === "rest") {
      if (--a.timer <= 0) a.state = "walk";
    }

    // Tocarlo duele (menos aturdido).
    if (a.state !== "stunned") {
      const body = autoBody(a);
      for (const p of players) {
        if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
          hurtPlayer(p, { x: a.x, w: AUTO_W }, "chocó con el Autómata de la forja");
          if (state !== "playing") return;
        }
      }
    }
  }

  function hitAutomaton(a) {
    a.hits++;
    a.flash = 30;
    shake = Math.max(shake, 12);
    burst(a.x + AUTO_W / 2, a.y + 10, ["#ffd166", "#ffffff", "#9a9aa6", "#ff8a3d"], 40);
    sound.play("bossHit");
    if (a.hits >= AUTO_HP) {
      a.state = "dying";
      a.timer = 100;
      sound.play("roar");
      return;
    }
    a.state = "stunned";
    a.timer = AUTO_STUN;
    a.rivetTimer = Math.max(a.rivetTimer, 60);
    toast = { text: `¡Prensazo! Le quedan ${AUTO_HP - a.hits}`, frames: TOAST_FRAMES / 2 };
  }

  function defeatAutomaton(a) {
    a.state = "dead";
    // Las prensas de su arena suben y se quedan quietas (ya no hacen falta).
    for (const m of mechs) if (m.def.kind === "crusher" && m.def.manual) m.broken = true;
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(a.x + AUTO_W / 2, a.y + AUTO_H / 2, ["#ffd166", "#ff8a3d", "#9a9aa6", "#ffffff"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    waves = [];
    breakSeals();
  }

  // ---------------------------------------------------------------------------
  // Yeti de la cumbre
  // ---------------------------------------------------------------------------
  function makeYeti(c, r) {
    const cfg = level.yeti || {};
    return {
      name: cfg.name || "El Yeti de la cumbre",
      x: c * T + T / 2 - YETI_W / 2,
      y: (r + 1) * T - YETI_H,
      floorY: (r + 1) * T - YETI_H,
      minX: (cfg.left ?? 1) * T,
      maxX: ((cfg.right ?? grid[0].length - 2) + 1) * T - YETI_W,
      // El lago: las casillas de agua congelada del nivel (las vuelve a congelar tras cada golpe).
      lake: breakables.filter((b) => b.type === FROZEN_TILE).map((b) => ({ c: b.c, r: b.r })),
      dir: -1,
      hits: 0,
      state: "intro", // intro | walk | windup | rest | dunk | climb | breath | dying | dead
      timer: 120,
      shoreX: 0,
      snowTimer: YETI_SNOW_RATE[0],
      flash: 0,
      anim: 0,
    };
  }

  const yetiBody = (y) => ({ x: y.x + 8, y: y.y + 8, w: YETI_W - 16, h: YETI_H - 8 });

  // Vuelve a congelar el lago (lo que se haya derretido).
  function refreezeLake(y) {
    for (const { c, r } of y.lake) {
      if (grid[r][c] !== "~") continue;
      grid[r][c] = FROZEN_TILE;
      dissolving.delete(key(c, r));
      burst(c * T + T / 2, r * T + 4, ["#e8f6ff", "#bfe9ff", "#ffffff"], 4);
    }
    liquids = liquids.filter((l) => grid[l.r][l.c] !== FROZEN_TILE);
    sound.play("+");
  }

  function updateYeti() {
    const y = yeti;
    if (y.flash > 0) y.flash--;
    y.anim++;
    updateRocksAndWaves();
    if (y.state === "dead" || state !== "playing") return;
    if (y.state === "dying") {
      shake = Math.max(shake, 3);
      if (y.timer % 6 === 0) burst(y.x + Math.random() * YETI_W, y.y + Math.random() * YETI_H, ["#ffffff", "#bfe9ff", "#1f7bff"], 10);
      if (--y.timer <= 0) defeatYeti(y);
      return;
    }
    if (y.state === "intro") {
      if (--y.timer <= 0) {
        y.state = "walk";
        toast = { text: "¡Acidito, fuera del lago cuando se derrita! Las bolas de nieve a Chispa no le hacen nada.", frames: TOAST_FRAMES };
      }
      return;
    }
    const cx = y.x + YETI_W / 2;
    const lvl = Math.min(y.hits, YETI_SPEED.length - 1);

    // ¿Se derritió el lago justo debajo? Se hunde: un golpe.
    if (y.state === "walk" || y.state === "windup" || y.state === "rest") {
      const c = Math.floor(cx / T);
      const r = Math.floor((y.floorY + YETI_H) / T);
      if (grid[r]?.[c] === "~" && y.lake.some((l) => l.c === c && l.r === r)) {
        hitYeti(y);
        return;
      }
    }

    if (y.state === "dunk") {
      if (--y.timer <= 0) {
        // Sale hacia la orilla más cercana (una casilla de suelo que no sea del lago).
        const row = Math.floor((y.floorY + YETI_H) / T);
        let best = null;
        for (let c = 1; c < grid[0].length - 1; c++) {
          const solid = isSolidTile(tileAt(c, row)) && !y.lake.some((l) => l.c === c && l.r === row) && tileAt(c, row) !== "~";
          if (!solid) continue;
          const x = Math.max(y.minX, Math.min(y.maxX, c * T + T / 2 - YETI_W / 2));
          if (!best || Math.abs(x - y.x) < Math.abs(best - y.x)) best = x;
        }
        y.shoreX = best ?? y.x;
        y.state = "climb";
      }
      return;
    }
    if (y.state === "climb") {
      const d = y.shoreX - y.x;
      y.x += Math.sign(d) * Math.min(Math.abs(d), 3);
      if (Math.abs(d) < 1) {
        y.state = "breath";
        y.timer = YETI_BREATH;
      }
      return;
    }
    if (y.state === "breath") {
      if (y.timer % 8 === 0) burst(cx + y.dir * 30, y.y + 26, ["#e8f6ff", "#bfe9ff", "#ffffff"], 6);
      if (--y.timer <= 0) {
        refreezeLake(y);
        y.state = "walk";
      }
      return;
    }

    // Persigue al más cercano de los que pisan su suelo (si no hay, espera debajo del más cercano).
    const onFloor = (p) => Math.abs(p.y + p.h - (y.floorY + YETI_H)) < T;
    const alive = players.filter((p) => p.alive);
    const pool = alive.some(onFloor) ? alive.filter(onFloor) : alive;
    const target = pool.reduce((best, p) => {
      const d = Math.abs(p.x + p.w / 2 - cx);
      return !best || d < best.d ? { p, d } : best;
    }, null)?.p;
    // Bolas de nieve en arco, solo de lejos.
    if (target && Math.abs(target.x + target.w / 2 - cx) > 180 && --y.snowTimer <= 0) {
      y.snowTimer = YETI_SNOW_RATE[lvl];
      const vx = Math.max(-6, Math.min(6, (target.x + target.w / 2 - cx) / 50));
      rocks.push({ x: cx - 7, y: y.y + 6, w: 14, h: 14, vx, vy: -7.5, snow: true, cause: "recibió una bola de nieve del Yeti" });
      sound.play("shot");
    }
    if (y.state === "walk") {
      if (target) {
        const dx = target.x + target.w / 2 - cx;
        y.dir = Math.sign(dx) || y.dir;
        if (Math.abs(dx) <= YETI_REACH && onFloor(target)) {
          y.state = "windup";
          y.timer = YETI_WINDUP;
          sound.play("move");
        } else if (Math.abs(dx) > 8) y.x = Math.max(y.minX, Math.min(y.maxX, y.x + y.dir * YETI_SPEED[lvl]));
      }
    } else if (y.state === "windup") {
      if (--y.timer <= 0) {
        const reach = { x: y.x - 28, y: y.y - 6, w: YETI_W + 56, h: YETI_H + 6 };
        for (const p of players) {
          if (p.alive && p.hurt === 0 && intersects(reach.x, reach.y, reach.w, reach.h, p)) {
            hurtPlayer(p, { x: y.x, w: YETI_W }, "recibió un zarpazo del Yeti");
            if (state !== "playing") return;
          }
        }
        burst(cx + y.dir * (YETI_W / 2 + 8), y.y + 30, ["#ffffff", "#bfe9ff"], 12);
        sound.play("hurt");
        y.state = "rest";
        y.timer = YETI_REST;
      }
    } else if (y.state === "rest") {
      if (--y.timer <= 0) y.state = "walk";
    }

    const body = yetiBody(y);
    for (const p of players) {
      if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
        hurtPlayer(p, { x: y.x, w: YETI_W }, "chocó con el Yeti");
        if (state !== "playing") return;
      }
    }
  }

  function hitYeti(y) {
    y.hits++;
    y.flash = 30;
    shake = Math.max(shake, 8);
    burst(y.x + YETI_W / 2, y.floorY + YETI_H, ["#1f7bff", "#a8e6ff", "#ffffff"], 40);
    sound.play("bossHit");
    if (y.hits >= YETI_HP) {
      y.state = "dying";
      y.timer = 100;
      sound.play("roar");
      return;
    }
    y.state = "dunk";
    y.timer = YETI_DUNK;
    toast = { text: `¡Al agua! Le quedan ${YETI_HP - y.hits}`, frames: TOAST_FRAMES / 2 };
  }

  function defeatYeti(y) {
    y.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(y.x + YETI_W / 2, y.y + YETI_H / 2, ["#ffffff", "#bfe9ff", "#1f7bff"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    waves = [];
    refreezeLake(y); // el lago queda congelado para que todos lleguen a las puertas
    breakSeals();
  }

  // ---------------------------------------------------------------------------
  // Ave de la tormenta
  // ---------------------------------------------------------------------------
  function makeStorm(c) {
    const cfg = level.storm || {};
    const minX = (cfg.left ?? 1) * T;
    const maxX = ((cfg.right ?? grid[0].length - 2) + 1) * T - STORM_W;
    return {
      name: cfg.name || "El Ave de la tormenta",
      x: Math.max(minX, Math.min(maxX, c * T + T / 2 - STORM_W / 2)),
      y: STORM_FLY_Y,
      minX,
      maxX,
      dir: 1,
      hits: 0,
      state: "intro", // intro | fly | divewarn | dive | stunned | rise | flapwarn | flap | cast | dying | dead
      timer: 120,
      attack: 0, // cuántos ataques lleva (elige el siguiente y a quién apunta)
      tx: 0, // a dónde apunta la picada
      ty: 0,
      vx: 0,
      vy: 0,
      bolts: [], // rayos: { c, t, strike, bottom }
      flash: 0,
      anim: 0,
    };
  }

  const stormBody = (s) => ({ x: s.x + 6, y: s.y + 6, w: STORM_W - 12, h: STORM_H - 8 });
  // ¿Hay suelo (o un charco) justo debajo del ave? Las nubes no la paran.
  function stormGrounded(s) {
    const r = Math.floor((s.y + STORM_H) / T);
    for (let c = Math.floor((s.x + 10) / T); c <= Math.floor((s.x + STORM_W - 11) / T); c++) {
      if (isSolidTile(tileAt(c, r))) return r;
    }
    return -1;
  }

  function updateStorm() {
    const s = storm;
    if (s.flash > 0) s.flash--;
    s.anim++;
    if (s.state === "dead") return;
    if (s.state === "dying") {
      shake = Math.max(shake, 3);
      if (s.timer % 6 === 0) burst(s.x + Math.random() * STORM_W, s.y + Math.random() * STORM_H, ["#ffe066", "#ffffff", "#6b7fa8"], 10);
      if (--s.timer <= 0) defeatStorm(s);
      return;
    }
    if (s.state === "intro") {
      if (--s.timer <= 0) {
        s.state = "fly";
        s.timer = STORM_FLY[0];
        toast = { text: "Cuando chille, apártense: si se estrella, queda mareada. ¡Sáltenle encima! Bajo los techos no caen rayos.", frames: TOAST_FRAMES };
      }
      return;
    }
    const lvl = Math.min(s.hits, STORM_SPEED.length - 1);
    const cx = s.x + STORM_W / 2;
    updateBolts(s);
    if (state !== "playing") return;

    if (s.state === "fly") {
      s.x += s.dir * STORM_SPEED[lvl];
      if (s.x <= s.minX || s.x >= s.maxX) {
        s.x = Math.max(s.minX, Math.min(s.maxX, s.x));
        s.dir = -s.dir;
      }
      s.y = STORM_FLY_Y + Math.sin(s.anim * 0.06) * 6;
      if (--s.timer <= 0) startStormAttack(s);
    } else if (s.state === "divewarn") {
      // Se acerca por arriba al blanco y, en los últimos frames, deja de apuntar.
      const target = players[s.target];
      if (s.timer > STORM_DIVE_LOCK && target?.alive) {
        s.tx = target.x + target.w / 2;
        s.ty = target.y + target.h;
        const dx = s.tx - cx;
        s.x = Math.max(s.minX, Math.min(s.maxX, s.x + Math.sign(dx) * Math.min(Math.abs(dx), STORM_SPEED[lvl] * 1.5)));
        s.dir = Math.sign(dx) || s.dir;
      }
      if (--s.timer <= 0) {
        const dx = s.tx - cx;
        const dy = s.ty - (s.y + STORM_H);
        const len = Math.hypot(dx, dy) || 1;
        s.vx = (dx / len) * STORM_DIVE_SPEED[lvl];
        s.vy = Math.max(2, (dy / len) * STORM_DIVE_SPEED[lvl]);
        s.state = "dive";
        sound.play("roar");
      }
    } else if (s.state === "dive") {
      for (let k = 0; k < 4; k++) {
        s.x = Math.max(s.minX, Math.min(s.maxX, s.x + s.vx / 4));
        s.y += s.vy / 4;
        const r = stormGrounded(s);
        if (r >= 0 || s.y + STORM_H >= LH - T) {
          if (r >= 0) s.y = r * T - STORM_H;
          s.state = "stunned";
          s.timer = STORM_STUN[lvl];
          shake = Math.max(shake, 10);
          burst(s.x + STORM_W / 2, s.y + STORM_H, ["#ffffff", "#c9d6ee", "#ffe066"], 24);
          sound.play("boom");
          break;
        }
      }
    } else if (s.state === "stunned") {
      if (stormGrounded(s) < 0) s.y += 4; // si quedó en el aire, cae
      if (--s.timer <= 0) s.state = "rise";
      // ¡Encima! Quien le cae encima le da un golpe y sale rebotando.
      for (const p of players) {
        if (!p.alive || p.vy <= 0) continue;
        const feet = p.y + p.h;
        if (p.x + p.w > s.x + 8 && p.x < s.x + STORM_W - 8 && feet >= s.y - 4 && feet <= s.y + 20) {
          p.vy = -JUMP_SPEED * 0.85;
          hitStorm(s);
          return;
        }
      }
    } else if (s.state === "rise") {
      s.y = Math.max(STORM_FLY_Y, s.y - STORM_RISE);
      if (s.y <= STORM_FLY_Y) {
        s.state = "fly";
        s.timer = STORM_FLY[lvl];
      }
    } else if (s.state === "flapwarn") {
      if (--s.timer <= 0) {
        s.state = "flap";
        s.timer = STORM_FLAP_BLOW;
        gust.warn = false;
        gust.blowing = true;
        sound.play("wind");
      }
    } else if (s.state === "flap") {
      gust.t++;
      if (--s.timer <= 0) {
        gust.blowing = false;
        s.state = "fly";
        s.timer = STORM_FLY[lvl];
      }
    } else if (s.state === "cast") {
      if (--s.timer <= 0) {
        s.state = "fly";
        s.timer = STORM_FLY[lvl];
      }
    }

    // Tocarla mientras vuela o se lanza duele (mareada en el suelo, no).
    if (s.state !== "stunned" && s.state !== "rise") {
      const body = stormBody(s);
      for (const p of players) {
        if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
          hurtPlayer(p, { x: s.x, w: STORM_W }, "chocó con el Ave de la tormenta");
          if (state !== "playing") return;
        }
      }
    }
  }

  function startStormAttack(s) {
    const kind = STORM_ATTACKS[s.attack % STORM_ATTACKS.length];
    const alive = players.map((p, i) => i).filter((i) => players[i].alive);
    s.attack++;
    if (!alive.length) return;
    if (kind === "dive") {
      s.target = alive[Math.floor(s.attack / 2) % alive.length];
      s.state = "divewarn";
      s.timer = STORM_DIVE_WARN;
      sound.play("hiss");
    } else if (kind === "flap") {
      // Sopla alejándose de ella: desde la izquierda, hacia la derecha, y al revés.
      const mid = (s.minX + s.maxX + STORM_W) / 2;
      gust.dir = s.x + STORM_W / 2 < mid ? 1 : -1;
      gust.warn = true;
      s.state = "flapwarn";
      s.timer = STORM_FLAP_WARN;
    } else {
      // Un rayo sobre la columna de cada uno (con aviso).
      for (const i of alive) {
        const p = players[i];
        const c = Math.floor((p.x + p.w / 2) / T);
        if (!s.bolts.some((b) => b.c === c)) s.bolts.push({ c, t: STORM_BOLT_WARN, strike: false, bottom: 0 });
      }
      s.state = "cast";
      s.timer = 40;
      sound.play("hiss");
    }
  }

  function updateBolts(s) {
    for (const b of s.bolts) {
      if (--b.t > 0) {
        if (!b.strike) continue;
        // Mientras cae, quema a quien esté en la columna por encima del primer techo.
        for (const p of players) {
          if (p.alive && p.hurt === 0 && intersects(b.c * T + 6, 0, T - 12, b.bottom, p)) {
            hurtPlayer(p, { x: b.c * T, w: T }, "recibió un rayo");
            if (state !== "playing") return;
          }
        }
        continue;
      }
      if (b.strike) {
        b.done = true;
        continue;
      }
      b.strike = true;
      b.t = STORM_BOLT_STRIKE;
      let r = 1;
      while (r < grid.length - 1 && !isSolidTile(tileAt(b.c, r))) r++;
      b.bottom = r * T;
      shake = Math.max(shake, 5);
      burst(b.c * T + T / 2, b.bottom, ["#fff7b0", "#ffe066", "#ffffff"], 16);
      sound.play("boom");
    }
    s.bolts = s.bolts.filter((b) => !b.done);
  }

  function hitStorm(s) {
    s.hits++;
    s.flash = 30;
    shake = Math.max(shake, 8);
    burst(s.x + STORM_W / 2, s.y, ["#ffe066", "#ffffff", "#6b7fa8"], 40);
    sound.play("bossHit");
    if (s.hits >= STORM_HP) {
      s.state = "dying";
      s.timer = 100;
      s.bolts = [];
      gust.blowing = gust.warn = false;
      sound.play("roar");
      return;
    }
    s.state = "rise";
    toast = { text: `¡Toma! Le quedan ${STORM_HP - s.hits}`, frames: TOAST_FRAMES / 2 };
  }

  function defeatStorm(s) {
    s.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(s.x + STORM_W / 2, s.y + STORM_H / 2, ["#ffe066", "#ffffff", "#6b7fa8"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    s.bolts = [];
    gust.blowing = gust.warn = false;
    breakSeals();
  }

  // ---------------------------------------------------------------------------
  // La Nube negra
  // ---------------------------------------------------------------------------
  function makeNimbus(c) {
    const cfg = level.nimbus || {};
    const minX = (cfg.left ?? 1) * T;
    const maxX = ((cfg.right ?? grid[0].length - 2) + 1) * T - NIMBUS_W;
    return {
      name: cfg.name || "La Nube negra",
      x: Math.max(minX, Math.min(maxX, c * T + T / 2 - NIMBUS_W / 2)),
      y: NIMBUS_Y,
      minX,
      maxX,
      hits: 0,
      state: "intro", // intro | chase | hurt | dying | dead
      timer: 120,
      flash: 0,
      anim: 0,
    };
  }

  // Columnas en las que llueve (las tres de debajo del centro de la nube).
  function nimbusColumns(n) {
    const cc = Math.floor((n.x + NIMBUS_W / 2) / T);
    return [cc - 1, cc, cc + 1];
  }

  function updateNimbus() {
    const n = nimbus;
    if (n.flash > 0) n.flash--;
    n.anim++;
    if (n.state === "dead") return;
    if (n.state === "dying") {
      shake = Math.max(shake, 3);
      if (n.timer % 5 === 0) burst(n.x + Math.random() * NIMBUS_W, n.y + Math.random() * NIMBUS_H, ["#e8e8f0", "#b9b4cc", "#ffffff"], 10);
      if (--n.timer <= 0) defeatNimbus(n);
      return;
    }
    if (n.state === "intro") {
      if (--n.timer <= 0) {
        n.state = "chase";
        sound.play("flood");
        toast = { text: "¡Chispa, enciende las antorchas y llévatela detrás! Su lluvia las apaga… y la hace hervir.", frames: TOAST_FRAMES };
      }
      return;
    }
    const lvl = Math.min(n.hits, NIMBUS_SPEED.length - 1);
    // Persigue a Chispa (al de fuego); si no está, al más cercano.
    const alive = players.filter((p) => p.alive);
    const cx = n.x + NIMBUS_W / 2;
    const target = alive.find((p) => p.ch.immune === "fire") || alive.reduce((a, p) => (!a || Math.abs(p.x - cx) < Math.abs(a.x - cx) ? p : a), null);
    if (n.state === "hurt") {
      if (n.timer % 6 === 0) burst(n.x + 20 + Math.random() * (NIMBUS_W - 40), n.y + NIMBUS_H - 10, ["#ffffff", "#e8e8f0"], 4); // vapor
      if (--n.timer <= 0) {
        n.state = "chase";
        sound.play("flood");
      }
      return;
    }
    if (target) {
      const dx = target.x + target.w / 2 - cx;
      n.x = Math.max(n.minX, Math.min(n.maxX, n.x + Math.sign(dx) * Math.min(Math.abs(dx), NIMBUS_SPEED[lvl])));
    }
    n.y = NIMBUS_Y + Math.sin(n.anim * 0.04) * 4;
    const r = Math.floor((n.y + NIMBUS_H - 1) / T);
    let doused = 0;
    for (const c of nimbusColumns(n)) {
      doused += rainColumn(c, r);
      if (state !== "playing") return;
    }
    if (doused) hitNimbus(n);
  }

  function hitNimbus(n) {
    n.hits++;
    n.flash = 30;
    shake = Math.max(shake, 8);
    burst(n.x + NIMBUS_W / 2, n.y + NIMBUS_H, ["#ffffff", "#e8e8f0", "#ffd166"], 40);
    sound.play("bossHit");
    if (n.hits >= NIMBUS_HP) {
      n.state = "dying";
      n.timer = 110;
      sound.play("roar");
      return;
    }
    n.state = "hurt";
    n.timer = NIMBUS_HURT;
    toast = { text: `¡La antorcha la hizo hervir! Le quedan ${NIMBUS_HP - n.hits}`, frames: TOAST_FRAMES / 2 };
  }

  function defeatNimbus(n) {
    n.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(n.x + NIMBUS_W / 2, n.y + NIMBUS_H / 2, ["#ffffff", "#e8e8f0", "#ffd166"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    breakSeals();
  }

  // ---------------------------------------------------------------------------
  // El Coloso de la cumbre (jefe final del desafío)
  // ---------------------------------------------------------------------------
  function makeColossus(c) {
    const cfg = level.colossus || {};
    const aimRow = cfg.aimRow ?? 10; // fila de los pies desde la que los disparos le dan al núcleo
    const shotY = (aimRow + 1) * T - PH + 13; // altura del centro de un disparo desde esa fila
    const minX = (cfg.left ?? 6) * T;
    const maxX = ((cfg.right ?? grid[0].length - 7) + 1) * T - COLOSSUS_W;
    return {
      name: cfg.name || "El Coloso de la cumbre",
      x: Math.max(minX, Math.min(maxX, c * T + T / 2 - COLOSSUS_W / 2)),
      y: shotY - COLOSSUS_CORE_Y,
      hoverY: shotY - COLOSSUS_CORE_Y,
      minX,
      maxX,
      dir: 1,
      hits: 0,
      state: "intro", // intro | fight | hurt | dying | dead
      timer: 140,
      attackTimer: 90,
      storm: 0, // en la fase del ácido: cuántos ataques lleva (ráfaga, rayos, ráfaga…)
      flapping: 0,
      bolts: [],
      flash: 0,
      anim: 0,
    };
  }

  const colossusPhase = (k) => COLOSSUS_PHASES[Math.min(COLOSSUS_PHASES.length - 1, Math.floor(k.hits / COLOSSUS_HITS_PER_PHASE))];
  const colossusCore = (k) => ({ x: k.x + COLOSSUS_W / 2 - 16, y: k.y + COLOSSUS_CORE_Y - 16, w: 32, h: 32 });
  const COLOSSUS_SHOOTER = { fire: "Chispa", water: "Gota", acid: "Acidito" };
  function colossusPhaseText(k) {
    const el = colossusPhase(k);
    const who = players.find((p) => p.ch.immune === el)?.ch.name || COLOSSUS_SHOOTER[el];
    return `Su núcleo es de ${ELEMENTS[el].label}: ¡${who}, dispárale desde las repisas!`;
  }

  // Un disparo que llega al núcleo se gasta: solo le hace daño si es del elemento de la fase.
  function hitColossus(s) {
    const k = colossus;
    if (k.state === "dead" || k.state === "dying") return false;
    // El cuerpo es de roca hueca: los disparos lo atraviesan hasta el núcleo.
    const core = colossusCore(k);
    if (!intersects(core.x, core.y, core.w, core.h, s)) return false;
    if (k.state === "fight" && s.type === colossusPhase(k)) {
      hurtColossus(k);
    } else {
      burst(s.x + s.w / 2, s.y + s.h / 2, ["#d8e2ee", "#ffffff"], 6);
      sound.play("clink");
    }
    return true;
  }

  function updateColossus() {
    const k = colossus;
    if (k.flash > 0) k.flash--;
    k.anim++;
    updateRocksAndWaves();
    if (k.state === "dead") return;
    if (k.state === "dying") {
      shake = Math.max(shake, 4);
      if (k.timer % 5 === 0) burst(k.x + Math.random() * COLOSSUS_W, k.y + Math.random() * COLOSSUS_H, ["#ffd166", "#9fd8ff", "#7dff4d", "#ffffff"], 10);
      if (--k.timer <= 0) defeatColossus(k);
      return;
    }
    if (k.state === "intro") {
      if (--k.timer <= 0) {
        k.state = "fight";
        toast = { text: colossusPhaseText(k), frames: TOAST_FRAMES };
      }
      return;
    }
    const lvl = Math.min(COLOSSUS_SPEED.length - 1, Math.floor(k.hits / COLOSSUS_HITS_PER_PHASE));
    updateBolts(k);
    if (state !== "playing") return;
    // Flota de lado a lado por delante de las repisas.
    if (!k.flapping) {
      k.x += k.dir * COLOSSUS_SPEED[lvl] * (k.state === "hurt" ? 2 : 1);
      if (k.x <= k.minX || k.x >= k.maxX) {
        k.x = Math.max(k.minX, Math.min(k.maxX, k.x));
        k.dir = -k.dir;
      }
    }
    k.y = k.hoverY + Math.sin(k.anim * 0.05) * 3;
    if (k.state === "hurt") {
      if (--k.timer <= 0) k.state = "fight";
      return;
    }
    const phase = colossusPhase(k);
    const cx = k.x + COLOSSUS_W / 2;
    const alive = players.filter((p) => p.alive);
    if (phase === "fire") {
      // Bolas de nieve en arco hacia cada uno (a Chispa no le hacen nada).
      if (--k.attackTimer <= 0) {
        k.attackTimer = COLOSSUS_SNOW_RATE;
        for (const p of alive) {
          const vx = Math.max(-6, Math.min(6, (p.x + p.w / 2 - cx) / 45));
          rocks.push({ x: cx - 7, y: k.y + 20, w: 14, h: 14, vx, vy: -6, snow: true, cause: "recibió una bola de nieve del Coloso" });
        }
        sound.play("shot");
      }
    } else if (phase === "water") {
      // Llueve debajo de él (a Chispa le quita vidas).
      const r = Math.floor((k.y + COLOSSUS_H - 1) / T);
      const cc = Math.floor(cx / T);
      for (const c of [cc - 1, cc, cc + 1]) {
        rainColumn(c, r);
        if (state !== "playing") return;
      }
    } else {
      // Ácido: alterna una ráfaga (sopla alejándose de él) y rayos sobre la columna de cada uno.
      if (k.flapping) {
        k.flapping--;
        if (k.flapping === STORM_FLAP_BLOW) {
          gust.warn = false;
          gust.blowing = true;
          sound.play("wind");
        }
        if (gust.blowing) gust.t++;
        if (k.flapping === 0) gust.blowing = gust.warn = false;
      } else if (--k.attackTimer <= 0) {
        k.attackTimer = COLOSSUS_STORM_RATE;
        if (k.storm++ % 2 === 0) {
          const mid = (k.minX + k.maxX + COLOSSUS_W) / 2;
          gust.dir = cx < mid ? 1 : -1;
          gust.warn = true;
          k.flapping = STORM_FLAP_WARN + STORM_FLAP_BLOW;
        } else {
          for (const p of alive) {
            const c = Math.floor((p.x + p.w / 2) / T);
            if (!k.bolts.some((b) => b.c === c)) k.bolts.push({ c, t: STORM_BOLT_WARN, strike: false, bottom: 0 });
          }
          sound.play("hiss");
        }
      }
    }
    // Tocarlo duele.
    for (const p of players) {
      if (p.alive && p.hurt === 0 && intersects(k.x + 14, k.y + 14, COLOSSUS_W - 28, COLOSSUS_H - 20, p)) {
        hurtPlayer(p, { x: k.x, w: COLOSSUS_W }, "chocó con el Coloso");
        if (state !== "playing") return;
      }
    }
  }

  function hurtColossus(k) {
    const before = colossusPhase(k);
    k.hits++;
    k.flash = 30;
    shake = Math.max(shake, 8);
    burst(k.x + COLOSSUS_W / 2, k.y + COLOSSUS_CORE_Y, [ELEMENTS[before].top, ELEMENTS[before].body, "#ffffff"], 40);
    sound.play("bossHit");
    if (k.hits >= COLOSSUS_HP) {
      k.state = "dying";
      k.timer = 140;
      k.bolts = [];
      gust.blowing = gust.warn = false;
      rocks = [];
      sound.play("roar");
      return;
    }
    k.state = "hurt";
    k.timer = COLOSSUS_HURT;
    if (colossusPhase(k) !== before) {
      // Cambia de fase: lo de la anterior se acaba.
      k.attackTimer = 120;
      k.flapping = 0;
      gust.blowing = gust.warn = false;
      rocks = [];
      toast = { text: colossusPhaseText(k), frames: TOAST_FRAMES };
    } else toast = { text: `¡En el núcleo! Le quedan ${COLOSSUS_HP - k.hits}`, frames: TOAST_FRAMES / 2 };
  }

  function defeatColossus(k) {
    k.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 40;
    burst(k.x + COLOSSUS_W / 2, k.y + COLOSSUS_H / 2, ["#ffd166", "#9fd8ff", "#7dff4d", "#ffffff", "#ff8a3d"], 120);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    k.bolts = [];
    gust.blowing = gust.warn = false;
    breakSeals();
  }

  // La marea espera un rato y luego sube; un desagüe activo la hace bajar. Quien no es de su
  // elemento y se queda con la cabeza por debajo de la superficie se hunde.
  function updateTide() {
    const t = tide;
    const draining = mechs.some((m) => m.def.kind === "drain" && m.active);
    if (draining) {
      t.y = Math.min(t.bottom, t.y + t.speed * DRAIN_FACTOR);
    } else if (t.delay > 0) {
      if (--t.delay === 0) {
        toast = { text: `¡Sube ${ELEMENTS[t.type].name}! Solo ${CHARACTERS.find((ch) => ch.immune === t.type).name} aguanta dentro.`, frames: TOAST_FRAMES };
        sound.play("flood");
      }
    } else {
      t.y = Math.max(t.top, t.y - t.speed);
    }
    if (draining !== t.draining) sound.play(draining ? "drain" : "flood");
    t.draining = draining;
    for (const p of players) {
      if (p.alive && p.ch.immune !== t.type && p.y + p.h * 0.4 > t.y) {
        const el = ELEMENTS[t.type];
        killPlayer(p, `${p.ch.name} se hundió en ${el.name}`, [el.top, el.body]);
        return;
      }
    }
  }

  function makeHydra(c, r) {
    const cfg = level.hydra || {};
    return {
      name: cfg.name || "La Hidra del aljibe",
      x: c * T + T / 2 - HYDRA_W / 2,
      y: (r + 1) * T - HYDRA_H,
      hits: 0,
      state: "fight", // fight | hurt | dying | dead
      timer: 0,
      armed: false, // la marea ha llegado arriba en esta fase: vaciarla ya cuenta como golpe
      spitTimer: 120,
      flash: 0,
      anim: 0,
    };
  }

  const hydraBody = (h) => ({ x: h.x + 10, y: h.y + 30, w: HYDRA_W - 20, h: HYDRA_H - 30 });

  function updateHydra() {
    const h = hydra;
    h.anim++;
    if (h.flash > 0) h.flash--;
    updateRocksAndWaves();
    if (h.state === "dead" || state !== "playing") return;
    if (h.state === "dying") {
      if (h.timer % 6 === 0) {
        burst(h.x + Math.random() * HYDRA_W, h.y + Math.random() * HYDRA_H, ["#a8e6ff", "#ffd166", "#d9ff7a", "#ffffff"], 10);
        sound.play("crumble");
      }
      if (--h.timer <= 0) defeatHydra(h);
      return;
    }
    const phase = Math.min(h.hits, HYDRA_PHASES.length - 1);
    // La marea tiene que llegar arriba para que vaciarla después cuente.
    if (tide.y <= tide.top + T) h.armed = true;
    if (h.armed && tide.draining && tide.y >= tide.bottom - 1) {
      hitHydra(h);
      return;
    }
    if (h.state === "hurt" && --h.timer <= 0) h.state = "fight";
    // Escupe una bola de su elemento, en arco, a quien vea (alterna entre los tres).
    if (h.state === "fight" && --h.spitTimer <= 0) {
      h.spitTimer = HYDRA_SPIT_RATE[phase];
      const alive = players.filter((p) => p.alive);
      const target = alive[Math.floor(h.anim / 7) % alive.length];
      if (target) {
        const sx = h.x + HYDRA_W / 2 - 7;
        const sy = h.y - 4;
        const t = 55;
        const g = 0.3; // gravedad de las rocas
        const vx = (target.x + target.w / 2 - sx - 7) / t;
        const vy = (target.y + target.h / 2 - sy - 7 - (g * t * t) / 2) / t;
        rocks.push({ x: sx, y: sy, w: 14, h: 14, vx, vy, element: HYDRA_PHASES[phase], cause: "fue alcanzado por la Hidra" });
        sound.play("shot");
      }
    }
    // Tocarla duele.
    const body = hydraBody(h);
    for (const p of players) {
      if (p.alive && p.hurt === 0 && intersects(body.x, body.y, body.w, body.h, p)) {
        hurtPlayer(p, { x: h.x, w: HYDRA_W }, "fue mordido por la Hidra");
        if (state !== "playing") return;
      }
    }
  }

  // Al quedarse en seco recibe un golpe; la siguiente inundación es del elemento siguiente.
  function hitHydra(h) {
    h.hits++;
    h.armed = false;
    h.flash = 30;
    shake = Math.max(shake, 10);
    burst(h.x + HYDRA_W / 2, h.y + HYDRA_H / 3, ["#ffffff", "#e8e8f0", ELEMENTS[tide.type].top], 40);
    sound.play("bossHit");
    sound.play("roar");
    rocks = [];
    if (h.hits >= HYDRA_PHASES.length) {
      h.state = "dying";
      h.timer = 100;
      tide.top = tide.bottom / T; // ya no vuelve a subir
      tide.delay = 1e9;
      return;
    }
    h.state = "hurt";
    h.timer = HYDRA_HURT;
    tide.type = HYDRA_PHASES[h.hits];
    tide.delay = HYDRA_FLOOD_DELAY;
    const who = CHARACTERS.find((ch) => ch.immune === tide.type).name;
    toast = { text: `¡La Hidra se enfada! Ahora va a subir ${ELEMENTS[tide.type].name}: le toca a ${who}.`, frames: TOAST_FRAMES };
  }

  function defeatHydra(h) {
    h.state = "dead";
    bossDefeatedAt = levelFrames;
    shake = 30;
    burst(h.x + HYDRA_W / 2, h.y + HYDRA_H / 2, ["#a8e6ff", "#ffd166", "#d9ff7a", "#ffffff"], 90);
    sound.play("boom");
    sound.play("win");
    for (const e of enemies) if (e.alive) defeatEnemy(e);
    rocks = [];
    breakSeals();
  }

  // Chispa enciende una antorcha al tocarla; una bola de fuego también.
  function updateTorches() {
    for (const tc of torches) {
      // La marea de agua apaga las antorchas que cubre; la de lava las enciende.
      if (tide && tide.y < tc.r * T + 8) {
        if (tide.type === "water" && tc.lit) {
          tc.lit = false;
          burst(tc.c * T + T / 2, tc.r * T + 6, ["#e8e8f0", "#b9b4cc"], 10);
          sound.play("hiss");
        } else if (tide.type === "fire" && !tc.lit) {
          tc.lit = true;
          sound.play("torch");
        }
        continue;
      }
      if (tc.lit) continue;
      if (tc.wet > 0) {
        tc.wet--; // empapada: no prende hasta que se seque
        continue;
      }
      const x = tc.c * T + 8;
      const y = tc.r * T + 4;
      const byChispa = players.some((p) => p.alive && p.ch.immune === "fire" && intersects(x, y, T - 16, T - 4, p));
      const byShot = shots.some((s) => s.type === "fire" && intersects(x, y, T - 16, T - 4, s));
      if (!byChispa && !byShot) continue;
      tc.lit = true;
      burst(tc.c * T + T / 2, tc.r * T + 6, ["#ffd166", "#ff8a1a", "#ffffff"], 16);
      sound.play("torch");
    }
  }

  function makeShade(c, r) {
    const cfg = level.shade || {};
    return {
      name: cfg.name || "La Sombra de la mina",
      x: c * T + T / 2 - SHADOW_SIZE / 2,
      y: r * T + T / 2 - SHADOW_SIZE / 2,
      hits: 0,
      state: "intro", // intro | hunt | hurt | dying | dead
      timer: 120,
      burn: 0, // frames seguidos a la luz de una antorcha
      snuffTimer: SHADOW_SNUFF_RATE[0],
      anim: 0,
    };
  }

  const shadeCenter = (sh) => ({ x: sh.x + SHADOW_SIZE / 2, y: sh.y + SHADOW_SIZE / 2 });
  // La antorcha encendida que la alumbra (si hay alguna lo bastante cerca).
  function torchOnShade(sh) {
    const c = shadeCenter(sh);
    return torches.find((tc) => tc.lit && Math.hypot(tc.c * T + T / 2 - c.x, tc.r * T + 6 - c.y) < LIGHT.torch * 0.55) || null;
  }

  function snuff(tc) {
    tc.lit = false;
    burst(tc.c * T + T / 2, tc.r * T + 6, ["#3b2a4a", "#6f63a0", "#b9b4cc"], 14);
    sound.play("hiss");
  }

  function updateShade() {
    const sh = shade;
    sh.anim++;
    if (sh.state === "dead") return;
    if (sh.state === "dying") {
      if (sh.timer % 5 === 0) burst(sh.x + Math.random() * SHADOW_SIZE, sh.y + Math.random() * SHADOW_SIZE, ["#3b2a4a", "#6f63a0", "#ffe08a"], 10);
      if (--sh.timer <= 0) {
        sh.state = "dead";
        bossDefeatedAt = levelFrames;
        shake = 20;
        burst(sh.x + SHADOW_SIZE / 2, sh.y + SHADOW_SIZE / 2, ["#ffe08a", "#ffffff", "#6f63a0"], 80);
        sound.play("boom");
        sound.play("win");
        for (const tc of torches) tc.lit = true; // ya no hay quien las apague: todo se ilumina
        breakSeals();
      }
      return;
    }
    if (sh.state === "intro") {
      if (--sh.timer <= 0) sh.state = "hunt";
      return;
    }
    const lvl = Math.min(sh.hits, SHADOW_SPEED.length - 1);
    if (sh.state === "hurt" && --sh.timer <= 0) sh.state = "hunt";
    // Persigue a quien no lleva luz propia (Gota o Acidito); si no queda nadie, a Chispa.
    const alive = players.filter((p) => p.alive);
    const prey = alive.filter((p) => p.ch.immune !== "fire");
    const c = shadeCenter(sh);
    const near = (list) => list.reduce((best, p) => (!best || Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(best.x - c.x, best.y - c.y) ? p : best), null);
    const target = near(prey.length ? prey : alive);
    if (target && sh.state === "hunt") {
      const dx = target.x + target.w / 2 - c.x;
      const dy = target.y + target.h / 2 - c.y;
      const d = Math.hypot(dx, dy) || 1;
      sh.x += (dx / d) * SHADOW_SPEED[lvl];
      sh.y += (dy / d) * SHADOW_SPEED[lvl];
    }
    // A la luz de una antorcha se va quemando; si aguanta lo bastante, golpe.
    const tc = sh.state === "hunt" ? torchOnShade(sh) : null;
    sh.burn = tc ? sh.burn + 1 : Math.max(0, sh.burn - 2);
    if (tc && sh.burn >= SHADOW_BURN) {
      hitShade(sh, tc);
      return;
    }
    // Apaga una antorcha por su cuenta de vez en cuando.
    if (--sh.snuffTimer <= 0) {
      sh.snuffTimer = SHADOW_SNUFF_RATE[lvl];
      const lit = torches.filter((t) => t.lit);
      if (lit.length) snuff(lit[sh.anim % lit.length]);
    }
    // Tocarla duele.
    if (sh.state === "hunt") {
      for (const p of players) {
        if (p.alive && p.hurt === 0 && intersects(sh.x + 8, sh.y + 8, SHADOW_SIZE - 16, SHADOW_SIZE - 16, p)) {
          hurtPlayer(p, { x: sh.x, w: SHADOW_SIZE }, "fue atrapado por la Sombra");
          if (state !== "playing") return;
        }
      }
    }
  }

  function hitShade(sh, tc) {
    sh.hits++;
    sh.burn = 0;
    snuff(tc);
    shake = Math.max(shake, 8);
    burst(sh.x + SHADOW_SIZE / 2, sh.y + SHADOW_SIZE / 2, ["#ffe08a", "#ffffff", "#6f63a0"], 30);
    sound.play("bossHit");
    if (sh.hits >= SHADOW_HP) {
      sh.state = "dying";
      sh.timer = 90;
      sound.play("roar");
      return;
    }
    // Huye al rincón más lejano de quienes persigue.
    const corners = [[2, 3], [grid[0].length - 3, 3], [2, grid.length - 6], [grid[0].length - 3, grid.length - 6]];
    const far = (cc) => Math.min(...players.filter((p) => p.alive).map((p) => Math.hypot(cc[0] * T - p.x, cc[1] * T - p.y)));
    const [fc, fr] = corners.reduce((a, b) => (far(b) > far(a) ? b : a));
    sh.x = fc * T - SHADOW_SIZE / 2;
    sh.y = fr * T - SHADOW_SIZE / 2;
    sh.state = "hurt";
    sh.timer = SHADOW_HURT;
  }

  // Lo que da luz en un nivel a oscuras: { x, y, r } (radio en píxeles).
  function lightSources(t) {
    const out = [];
    const flick = (k) => 1 + Math.sin(t * 9 + k) * 0.03 + Math.sin(t * 23 + k * 2) * 0.015;
    for (const p of players) {
      if (!p.alive) continue;
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      out.push({ x: cx, y: cy, r: p.ch.immune === "fire" ? LIGHT.chispa * flick(1) : LIGHT.glow });
      if (p.inv.lantern) out.push({ x: cx, y: cy - 6, r: LIGHT.lantern * flick(3) });
    }
    torches.forEach((tc, i) => tc.lit && out.push({ x: tc.c * T + T / 2, y: tc.r * T + 6, r: LIGHT.torch * flick(i + 5) }));
    for (const l of liquids) if (l.type !== "water") out.push({ x: l.c * T + T / 2, y: l.r * T + 6, r: l.type === "fire" ? LIGHT.lava : LIGHT.acid });
    for (const g of gems) if (!g.taken) out.push({ x: g.c * T + T / 2, y: g.r * T + T / 2, r: LIGHT.gem });
    for (const d of Object.values(doors)) out.push({ x: d.c * T + T / 2, y: d.r * T, r: LIGHT.door });
    for (const p of portals) out.push({ x: p.c * T + T / 2, y: p.r * T + T / 2, r: LIGHT.portal });
    for (const e of enemies) if (e.alive && e.type === "ghost") out.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, r: LIGHT.ghost });
    for (const s of shots) out.push({ x: s.x + s.w / 2, y: s.y + s.h / 2, r: LIGHT.shot });
    for (const g of geysers) {
      if (g.plugged) continue;
      if (g.type === "water") {
        // El agua no brilla, pero sus burbujas y su chorro se ven un poco (si no, sería una trampa invisible).
        if (g.warn || g.h > 0) out.push({ x: g.c * T + T / 2, y: g.r * T - Math.max(8, g.h / 2), r: LIGHT.glow });
        continue;
      }
      const r = g.type === "fire" ? LIGHT.lava : LIGHT.acid;
      out.push({ x: g.c * T + T / 2, y: g.r * T, r });
      if (g.h > T) out.push({ x: g.c * T + T / 2, y: g.r * T - g.h / 2, r: r * 1.6 });
    }
    for (const it of items) if (!it.taken && it.type === "lantern") out.push({ x: it.c * T + T / 2, y: it.r * T + T / 2, r: LIGHT.glow });
    return out;
  }

  // Los dispensadores sueltan un barril de agua cuando el suyo se ha gastado (al rato).
  function updateDispensers() {
    if (golem && (golem.state === "dying" || golem.state === "dead")) return;
    for (const d of dispensers) {
      const id = key(d.c, d.r);
      if (boxes.some((b) => b.from === id)) continue;
      if (d.wait > 0) {
        d.wait--;
        continue;
      }
      const x = d.c * T + (T - BOX) / 2;
      const y = (d.r + 1) * T - BOX;
      if (boxes.some((b) => intersects(x, y, BOX, BOX, b))) continue;
      boxes.push(Object.assign(makeBody("box", x, y, BOX, BOX), { fill: "water", from: id }));
      d.wait = DISPENSER_DELAY;
      burst(x + BOX / 2, y, ["#a8e6ff", "#1f7bff", "#ffffff"], 10);
      sound.play("clink");
    }
  }

  function winLevel() {
    state = "won";
    for (const p of players) {
      burst(p.x + p.w / 2, p.y, [p.ch.color, "#ffffff", ELEMENTS[p.ch.immune].top], 30);
    }
    sound.play("win");

    // Los niveles del editor no guardan récords.
    if (testLevel) {
      lastResult = null;
      return;
    }
    const prev = recordOf(levelIndex);
    const taken = gemCount().taken;
    const nextSeasonWasOpen = isSeasonUnlocked(seasonIndex + 1);
    const starsBefore = starsOf(season(), levelIndex);
    lastResult = {
      first: !prev?.done,
      time: !!prev?.done && levelFrames < prev.bestFrames,
      gems: !!prev?.done && taken > prev.bestGems,
    };
    save.levels[recordKey(season(), level)] = {
      done: true,
      bestFrames: prev?.done ? Math.min(prev.bestFrames, levelFrames) : levelFrames,
      bestGems: Math.max(prev?.bestGems || 0, taken),
      clean: !!prev?.clean || cleanRun,
    };
    lastResult.stars = starsOf(season(), levelIndex);
    lastResult.newStars = lastResult.stars.map((on, k) => on && !starsBefore[k]);
    lastResult.run = [true, taken === gems.length, cleanRun]; // lo conseguido en esta partida
    // Terminar una temporada abre la siguiente.
    lastResult.newSeason = SEASONS[seasonIndex + 1] && !nextSeasonWasOpen && isSeasonUnlocked(seasonIndex + 1) ? SEASONS[seasonIndex + 1] : null;
    writeSave();
    askPersistentStorage();
  }

  // ---------------------------------------------------------------------------
  // Menús
  // ---------------------------------------------------------------------------
  const CARD_W = 168;
  const CARD_H = 172;
  const CARD_GAP = 20;
  // El menú enseña los niveles del mundo del nivel marcado (la temporada 1 es un solo mundo).
  function worldRange() {
    const where = season().where;
    const world = where[levelIndex].world;
    const start = where.findIndex((w) => w.world === world);
    let end = start;
    while (end < where.length && where[end].world === world) end++;
    return { world, start, n: end - start };
  }
  // Hasta 6 niveles, una fila; hasta 10, filas de 5; con más, dos filas de tarjetas más estrechas
  // para que quepan. Con más de 16, tres filas de tarjetas más bajas.
  const cardsPerRow = (n) => (n <= 6 ? n : n <= 10 ? 5 : Math.ceil(n / (n <= 16 ? 2 : 3)));
  // Probando un nivel del editor, la pausa lleva de vuelta al editor en vez de al menú.
  const pauseItems = () => [
    "Continuar",
    ...(checkpoint ? ["Volver a la bandera"] : []),
    "Reiniciar nivel",
    testLevel ? "Volver al editor" : "Elegir nivel",
    ...(globalThis.Recomendaciones && !testLevel ? ["¿Tienes recomendaciones?"] : []),
    "Sonido",
  ];

  function editorButtonRect() {
    return { x: W - 214, y: 44, w: 190, h: 36 };
  }

  // i: posición dentro del mundo que se enseña.
  function levelCardRect(i) {
    const { n } = worldRange();
    const perRow = cardsPerRow(n);
    // El ancho se calcula sobre 1024 px como mucho: así no cambia al pasar por un nivel más ancho.
    const w = Math.min(CARD_W, (Math.min(W, 1024) - 60 - (perRow - 1) * CARD_GAP) / perRow);
    const rows = Math.ceil(n / perRow);
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, n - row * perRow);
    const rowW = inRow * w + (inRow - 1) * CARD_GAP;
    const h = Math.min(CARD_H, (576 - 200 - (rows - 1) * CARD_GAP) / rows);
    const top = H / 2 - (rows * h + (rows - 1) * CARD_GAP) / 2 + 16;
    return {
      x: W / 2 - rowW / 2 + (i % perRow) * (w + CARD_GAP),
      y: top + row * (h + CARD_GAP),
      w,
      h,
    };
  }

  // Botones de temporada en la portada.
  function seasonButtonRect(i) {
    const w = 340;
    const gap = 30;
    const total = SEASONS.length * w + (SEASONS.length - 1) * gap;
    return { x: W / 2 - total / 2 + i * (w + gap), y: 132, w, h: 58 };
  }

  // Menú principal: [id, texto]. En red (el anfitrión) solo lo que tiene sentido para los tres.
  function mainItems() {
    const fullscreen = !!globalThis.document?.documentElement?.requestFullscreen;
    const items = net.active
      ? [["play", "Elegir nivel para los tres"], ...(ARENAS.length ? [["battle", "Batalla: todos contra todos"]] : []), ["online", "Sala online"], ["help", "Cómo se juega"], ["sound"]]
      : [
          ["play", touchScreen() ? "Jugar en este celular" : "Jugar en este PC"],
          ...(ARENAS.length ? [["battle", "Batalla: todos contra todos"]] : []),
          ...(globalThis.Online ? [["online", touchScreen() ? "Jugar online (cada uno en su celular o PC)" : "Jugar online (cada uno en su PC)"]] : []),
          ...(globalThis.Progreso ? [["progress", "Guardar o cargar progreso"]] : []),
          ["help", "Cómo se juega"],
          ...(globalThis.Recomendaciones ? [["ideas", "¿Tienes recomendaciones?"]] : []),
          ["sound"],
          ...(fullscreen ? [["fullscreen"]] : []),
          ...(globalThis.Editor ? [["editor", "Editor de niveles"]] : []),
        ];
    return items;
  }
  // En celulares y tabletas (tactil.js marca la página) los textos hablan de celular, no de PC.
  const touchScreen = () => !!globalThis.document?.documentElement?.classList?.contains("touch");
  function mainLabel([id, label]) {
    if (id === "sound") return `Sonido: ${save.muted ? "no" : "sí"}`;
    if (id === "fullscreen") return `Pantalla completa: ${globalThis.document?.fullscreenElement ? "sí" : "no"}`;
    return label;
  }
  function mainItemRect(i) {
    // Con muchas opciones, más juntas para que quepan.
    const n = mainItems().length;
    const step = n > 8 ? 35 : n > 7 ? 39 : 45;
    return { x: W / 2 - 180, y: 208 + i * step, w: 360, h: step - 6 };
  }

  function pauseItemRect(i) {
    return { x: W / 2 - 150, y: H / 2 - 70 + i * 48, w: 300, h: 40 };
  }

  const pointerIn = (r) => pointer && pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h;

  // Devuelve el índice que señala el ratón (si se ha movido) o null.
  function pointedItem(count, rectOf) {
    if (!pointerMoved && !clicked) return null;
    for (let i = 0; i < count; i++) if (pointerIn(rectOf(i))) return i;
    return null;
  }

  // En la portada se elige temporada; el fondo enseña su primer nivel.
  // Menú principal: ← → eligen temporada; ↑ ↓, la opción; ENTER (o clic) la acepta.
  function updateTitle() {
    if (pressed.has("KeyO") && !net.active && globalThis.Online) {
      globalThis.Online.open();
      return;
    }
    if (pressed.has("KeyG") && globalThis.Progreso) {
      globalThis.Progreso.open();
      return;
    }
    const n = SEASONS.length;
    const before = titleIndex;
    if (menuKey("left")) titleIndex = (titleIndex + n - 1) % n;
    if (menuKey("right")) titleIndex = (titleIndex + 1) % n;
    const pointedSeason = pointedItem(n, seasonButtonRect);
    if (pointedSeason !== null && clicked) titleIndex = pointedSeason;
    if (titleIndex !== before) {
      sound.play("move");
      if (isSeasonUnlocked(titleIndex)) loadLevelData(SEASONS[titleIndex].levels[0]);
    }

    const items = mainItems();
    if (mainIndex >= items.length) mainIndex = 0;
    const beforeItem = mainIndex;
    if (menuKey("up")) mainIndex = (mainIndex + items.length - 1) % items.length;
    if (menuKey("down")) mainIndex = (mainIndex + 1) % items.length;
    const pointed = pointedItem(items.length, mainItemRect);
    if (pointed !== null) mainIndex = pointed;
    if (mainIndex !== beforeItem) sound.play("move");
    if (menuKey("ok") || (clicked && pointed !== null)) chooseMainItem(items[mainIndex][0]);
  }

  function chooseMainItem(id) {
    if (id === "play") {
      if (!isSeasonUnlocked(titleIndex)) {
        sound.play("locked");
        return;
      }
      sound.play("select");
      openSeason(titleIndex);
      return;
    }
    sound.play("select");
    if (id === "battle") openBattleMenu();
    else if (id === "online") globalThis.Online?.open();
    else if (id === "progress") globalThis.Progreso?.open();
    else if (id === "ideas") globalThis.Recomendaciones?.open();
    else if (id === "help") state = "help";
    else if (id === "sound") sound.toggleMute();
    else if (id === "fullscreen") toggleFullscreen();
    else if (id === "editor") {
      loadLevelData(SEASONS[titleIndex].levels[0]);
      openEditor();
    }
  }

  function toggleFullscreen() {
    const doc = globalThis.document;
    try {
      if (doc.fullscreenElement) doc.exitFullscreen();
      else doc.documentElement.requestFullscreen().catch(() => {});
    } catch {
      // El navegador no lo permite: no pasa nada.
    }
  }

  function openSeason(si) {
    if (si !== seasonIndex) levelIndex = 0;
    seasonIndex = si;
    save.season = si;
    writeSave();
    openLevelMenu();
  }

  function openTitle() {
    battle = null;
    state = "title";
    titleIndex = seasonIndex;
    mainIndex = 0;
  }

  // El fondo del menú de niveles es el propio nivel marcado.
  function selectLevel(i) {
    if (i === levelIndex) return;
    levelIndex = i;
    loadLevel(i);
    sound.play("move");
  }

  function openLevelMenu() {
    battle = null;
    state = "levels";
    testLevel = null;
    // Por defecto, el primer nivel sin completar.
    let i = seasonLevels().findIndex((_, j) => isUnlocked(j) && !recordOf(j)?.done);
    if (i < 0) i = Math.min(levelIndex, seasonLevels().length - 1);
    levelIndex = i;
    loadLevel(i);
  }

  function updateLevelMenu() {
    if (pressed.has("KeyG") && globalThis.Progreso) {
      globalThis.Progreso.open();
      return;
    }
    const all = seasonLevels().length;
    const { start, n } = worldRange();
    const worlds = season().worlds.length;
    const firstOfWorld = (w) => season().where.findIndex((x) => x.world === w);
    let i = levelIndex;
    // ← → recorren toda la temporada (pasando de un mundo al siguiente).
    if (menuKey("left")) i = (i + all - 1) % all;
    if (menuKey("right")) i = (i + 1) % all;
    // ↑ ↓ cambian de fila y, desde la primera o la última, de mundo.
    const perRow = cardsPerRow(n);
    const k = i - start;
    const world = season().where[levelIndex].world;
    if (menuKey("up")) {
      if (k - perRow >= 0) i -= perRow;
      else if (world > 0) i = firstOfWorld(world - 1);
    }
    if (menuKey("down")) {
      if (k + perRow < n) i += perRow;
      else if (world + 1 < worlds) i = firstOfWorld(world + 1);
    }
    const pointed = pointedItem(n, levelCardRect);
    if (pointed !== null) i = start + pointed;
    selectLevel(i);

    if (menuKey("ok") || (clicked && pointed !== null)) {
      if (isUnlocked(levelIndex)) {
        sound.play("select");
        if (net.active) {
          net.send?.({ t: "start", season: seasonIndex, level: levelIndex });
          netStartLevel(seasonIndex, levelIndex);
        } else restartLevel();
      } else {
        sound.play("locked");
      }
    } else if (menuKey("back")) {
      openTitle();
    } else if (pressed.has("KeyE") || (clicked && pointerIn(editorButtonRect()))) {
      openEditor();
    }
  }

  function pauseGame() {
    state = "paused";
    menuIndex = 0;
  }

  function updatePauseMenu() {
    const items = pauseItems();
    const n = items.length;
    const before = menuIndex;
    if (menuKey("up")) menuIndex = (menuIndex + n - 1) % n;
    if (menuKey("down")) menuIndex = (menuIndex + 1) % n;
    const pointed = pointedItem(n, pauseItemRect);
    if (pointed !== null) menuIndex = pointed;
    if (menuIndex !== before) sound.play("move");

    if (menuKey("back") || pressed.has("KeyP")) {
      state = "playing";
    } else if (menuKey("ok") || (clicked && pointed !== null)) {
      const choice = items[menuIndex];
      if (choice === "Continuar") state = "playing";
      else if (choice === "Volver a la bandera") backToCheckpoint();
      else if (choice === "Reiniciar nivel") restartLevel();
      else if (choice === "Elegir nivel") (battle ? openBattleMenu() : openLevelMenu());
      else if (choice === "Volver al editor") backToEditor();
      else if (choice === "¿Tienes recomendaciones?") globalThis.Recomendaciones?.open();
      else sound.toggleMute();
      sound.play("select");
    }
  }

  // ---------------------------------------------------------------------------
  // Partículas
  // ---------------------------------------------------------------------------
  function burst(x, y, colors, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 3.5;
      const life = 40 + Math.random() * 50;
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 1.8,
        g: 0.06,
        life, max: life,
        size: 2 + Math.random() * 3,
        color: colors[i % colors.length],
      });
    }
  }

  function updateParticles() {
    for (const q of particles) {
      q.vy += q.g;
      q.vx *= 0.98;
      q.x += q.vx;
      q.y += q.vy;
      q.life--;
    }
    particles = particles.filter((q) => q.life > 0);
  }

  // ---------------------------------------------------------------------------
  // Juego en red: cada PC maneja un personaje (0 Chispa, 1 Gota, 2 Acidito) y simula la partida
  // entera; solo viajan las teclas de cada frame. Un frame no se simula hasta tener las teclas de
  // los tres (se mandan NET_DELAY frames por adelantado). Cada NET_HASH_EVERY frames los invitados
  // mandan un resumen del estado al anfitrión; si no coincide con el suyo, el anfitrión les manda
  // el estado completo. La conexión (salas, códigos, WebRTC) está en online.js.
  // ---------------------------------------------------------------------------
  const NET_DELAY = 6;
  const NET_HASH_EVERY = 30;
  const NET_MAX_STEPS = 4; // frames que se pueden recuperar de golpe tras un parón
  const BIT = { left: 1, right: 2, jump: 4, jumpPressed: 8, firePressed: 16, retry: 32 };
  const ALL_KEYS = {
    left: CHARACTERS.flatMap((ch) => keyList(ch.keys.left)),
    right: CHARACTERS.flatMap((ch) => keyList(ch.keys.right)),
    jump: CHARACTERS.flatMap((ch) => keyList(ch.keys.jump)),
    fire: CHARACTERS.flatMap((ch) => keyList(ch.keys.fire)),
  };
  const net = {
    active: false,
    host: false,
    slot: 0,
    send: null, // la pone online.js: reparte un mensaje a los demás
    frame: 0, // siguiente frame de juego por simular
    sent: 0, // siguiente frame para el que mandaré mis teclas
    inputs: new Map(), // frame -> [teclas de cada jugador]
    current: [0, 0, 0], // teclas del frame que se simula
    edges: 0, // pulsaciones (saltar, disparar, reintentar) desde la última muestra
    hashes: new Map(), // anfitrión: frame -> resumen propio
    theirs: new Map(), // anfitrión: frame -> [{ slot, h }] de los invitados
    names: ["Chispa", "Gota", "Acidito"],
    notice: "", // aviso en la portada (por ejemplo, si alguien se desconecta)
    syncs: 0, // veces que se ha corregido una desincronización
    stall: 0, // pasos del reloj seguidos esperando las teclas de alguien
    waitingFor: [], // de quién faltan teclas (para decir a quién se espera)
  };
  const inLockstep = () => net.active && (state === "playing" || state === "dead" || state === "won" || state === "ending");

  // Las teclas de un jugador en este frame: en red, las que llegaron para él; si no, las del teclado.
  function inputOf(p) {
    if (net.active) {
      const b = net.current[players.indexOf(p)] || 0;
      return { left: !!(b & BIT.left), right: !!(b & BIT.right), jumpHeld: !!(b & BIT.jump), jumpPressed: !!(b & BIT.jumpPressed), firePressed: !!(b & BIT.firePressed) };
    }
    const k = p.controls;
    return { left: isHeld(k.left), right: isHeld(k.right), jumpHeld: isHeld(k.jump), jumpPressed: wasPressed(k.jump), firePressed: wasPressed(k.fire) };
  }
  const anyRetry = () => (net.active ? net.current.some((b) => b & BIT.retry) : pressed.has("KeyR"));

  // En red, cada uno juega con cualquiera de los tres juegos de teclas.
  function sampleLocalBits() {
    let b = net.edges;
    net.edges = 0;
    if (ALL_KEYS.left.some((c) => held.has(c))) b |= BIT.left;
    if (ALL_KEYS.right.some((c) => held.has(c))) b |= BIT.right;
    if (ALL_KEYS.jump.some((c) => held.has(c))) b |= BIT.jump;
    return b;
  }

  function netInput(slot, f, b) {
    if (f < net.frame - 240) return;
    let row = net.inputs.get(f);
    if (!row) net.inputs.set(f, (row = [undefined, undefined, undefined]));
    row[slot] = b;
  }

  // Un resumen del estado para comparar entre PCs (posiciones redondeadas, vidas, estado…).
  const STATE_CODE = { playing: 1, dead: 2, won: 3, ending: 4 };
  function netHash() {
    let h = 7;
    const add = (v) => (h = (Math.imul(h, 31) + Math.round((v || 0) * 100)) | 0);
    for (const p of players) [p.x, p.y, p.vx, p.vy, p.hearts, p.alive ? 1 : 0, CHARACTERS.indexOf(p.ch)].forEach(add);
    for (const b of boxes) [b.x, b.y].forEach(add);
    for (const e of enemies) [e.x, e.y, e.alive ? 1 : 0].forEach(add);
    for (const m of mechs) [m.ox, m.oy].forEach(add);
    for (const g of geysers) [g.h, g.plugged ? 1 : 0].forEach(add);
    if (gust) [gust.t, gust.dir, gust.blowing ? 1 : 0].forEach(add);
    if (rain) add(rain.t);
    if (thunder) add(thunder.t);
    [levelFrames, STATE_CODE[state] || 0, tide ? tide.y : 0, gems.filter((g) => g.taken).length].forEach(add);
    for (const b of [boss, golem, hydra, shade, crab, automaton, yeti, storm, nimbus, colossus]) if (b) [b.x || 0, b.y || 0, b.hits || b.hp || 0].forEach(add);
    add(roomIndex);
    if (battle) [battle.round, battle.roundEnd, battle.seed, battle.timeLeft, battle.gems.length, ...battle.scores].forEach(add);
    return h;
  }

  // Empieza (o reempieza) un nivel en red: todos a la vez, desde el frame 0.
  function netStartBattle(i, mode) {
    startBattle(i, mode || "battle");
    netResetClock();
  }

  function netStartLevel(si, li) {
    seasonIndex = si;
    levelIndex = li;
    testLevel = null;
    battle = null;
    restartLevel();
    netResetClock();
  }

  function netResetClock() {
    net.frame = 0;
    net.sent = NET_DELAY;
    net.inputs = new Map();
    net.hashes = new Map();
    net.theirs = new Map();
    for (let f = 0; f < NET_DELAY; f++) net.inputs.set(f, [0, 0, 0]);
  }

  // Un paso del reloj local (1/60 s): manda mis teclas y simula los frames que ya estén completos.
  function netTick() {
    // Se mandan las teclas siempre NET_DELAY frames por delante (ni más: si no, tras un parón de la
    // red el retraso de los controles crecería para siempre).
    if (net.sent < net.frame + NET_DELAY) {
      const b = sampleLocalBits();
      netInput(net.slot, net.sent, b);
      net.send?.({ t: "in", slot: net.slot, f: net.sent, b });
      net.sent++;
    }
    let advanced = false;
    for (let steps = 0; steps < NET_MAX_STEPS && inLockstep(); steps++) {
      const row = net.inputs.get(net.frame);
      if (!row || row.some((b) => b === undefined)) break;
      advanced = true;
      net.current = row;
      update();
      net.inputs.delete(net.frame - 240);
      net.frame++;
      if (net.frame % NET_HASH_EVERY === 0) {
        const h = netHash();
        if (net.host) {
          net.hashes.set(net.frame, h);
          net.hashes.delete(net.frame - NET_HASH_EVERY * 20);
          compareHashes(net.frame);
        } else net.send?.({ t: "hash", slot: net.slot, f: net.frame, h });
      }
    }
    net.stall = inLockstep() && !advanced ? net.stall + 1 : 0;
    if (net.stall) {
      const row = net.inputs.get(net.frame);
      net.waitingFor = net.names.filter((_, i) => i !== net.slot && row?.[i] === undefined);
    }
    if (!inLockstep()) update(); // menús (anfitrión) o espera (invitados)
    pressed.clear();
    pointerMoved = false;
    clicked = false;
  }

  function compareHashes(f) {
    const mine = net.hashes.get(f);
    const list = net.theirs.get(f);
    if (mine === undefined || !list) return;
    net.theirs.delete(f);
    if (list.some((x) => x.h !== mine)) {
      net.syncs++;
      net.send?.({ t: "sync", f: net.frame, s: fullState() });
    }
  }

  // Mensajes que llegan de los demás (online.js los entrega aquí).
  function netReceive(msg) {
    if (!net.active) return;
    if (msg.t === "in") netInput(msg.slot, msg.f, msg.b);
    else if (msg.t === "start" && msg.battle !== undefined) netStartBattle(msg.battle, msg.mode);
    else if (msg.t === "start") netStartLevel(msg.season, msg.level);
    else if (msg.t === "menu") state = "netwait";
    else if (msg.t === "hash" && net.host) {
      if (!net.theirs.has(msg.f)) net.theirs.set(msg.f, []);
      net.theirs.get(msg.f).push({ slot: msg.slot, h: msg.h });
      compareHashes(msg.f);
    } else if (msg.t === "sync" && !net.host) {
      applyFullState(msg.s);
      net.frame = msg.f;
      net.syncs++;
    }
  }

  // El estado completo, en un formato que viaja como JSON (sin Map ni referencias entre objetos).
  function packWorld(w) {
    const lock = (b) => ({ ...b, portalLock: b.portalLock ? w.portals.indexOf(b.portalLock) : -1 });
    return JSON.parse(JSON.stringify({
      ...w,
      dissolving: [...w.dissolving.entries()],
      fans: w.fans.map((f) => ({ ...f, mech: f.mech ? w.mechs.indexOf(f.mech) : -1 })),
      portals: w.portals.map((p) => ({ ...p, pair: p.pair ? w.portals.indexOf(p.pair) : -1 })),
      players: w.players.map(lock),
      boxes: w.boxes.map(lock),
    }));
  }

  function unpackWorld(o) {
    const portalList = o.portals.map((p) => ({ ...p }));
    portalList.forEach((p) => (p.pair = p.pair >= 0 ? portalList[p.pair] : null));
    const lock = (b) => ({ ...b, portalLock: b.portalLock >= 0 ? portalList[b.portalLock] : null });
    return {
      ...o,
      dissolving: new Map(o.dissolving),
      portals: portalList,
      fans: o.fans.map((f) => ({ ...f, mech: f.mech >= 0 ? o.mechs[f.mech] : null })),
      players: o.players.map(lock),
      boxes: o.boxes.map(lock),
    };
  }

  function fullState() {
    return {
      level: { season: seasonIndex, index: levelIndex, room: roomIndex },
      battle: battle ? structuredClone(battle) : null,
      world: packWorld(liveState()),
      checkpoint: checkpoint ? packWorld(checkpoint) : null,
      shots: shots.map((x) => ({ ...x, owner: players.indexOf(x.owner) })),
      darts: darts.map((d) => ({ ...d, target: d.target ? players.indexOf(d.target) : -1 })),
      rocks, waves, state, deadTimer, deathMessage, levelFrames, cleanRun, retries, shake, toast, lastResult,
    };
  }

  function applyFullState(s) {
    if (s.battle) {
      if (!battle || battle.arena !== s.battle.arena || !level?.battle) loadLevelData(ARENAS[s.battle.arena]);
      battle = structuredClone(s.battle);
    } else if (battle || level?.battle) {
      battle = null;
      level = null; // fuerza a cargar el nivel de la aventura
    }
    if (s.battle) {
      // (el nivel ya está: la arena)
    } else if (seasonIndex !== s.level.season || levelIndex !== s.level.index || roomIndex !== (s.level.room || 0) || !level) {
      seasonIndex = s.level.season;
      levelIndex = s.level.index;
      testLevel = null;
      loadLevel(levelIndex, s.level.room || 0);
    }
    const w = unpackWorld(s.world);
    ({ grid, liquids, breakables, dissolving, barriers, fans, doors, boxes, gems, mechs, portals } = w);
    ({ enemies, items, springs, crumbles, spikes, flags, obsidian, boss, bossDefeatedAt, golem, crab, automaton, yeti, storm, nimbus, colossus, dispensers, tide, hydra, torches, shade, geysers, gust, rain, thunder } = w);
    players = w.players.map((p) => Object.assign(p, { ch: CHARACTERS[p.ch], controls: CHARACTERS[p.controls].keys }));
    checkpoint = s.checkpoint ? unpackWorld(s.checkpoint) : null;
    shots = s.shots.map((x) => ({ ...x, owner: players[x.owner] }));
    darts = s.darts.map((d) => ({ ...d, target: d.target >= 0 ? players[d.target] : null }));
    ({ rocks, waves, state, deadTimer, deathMessage, levelFrames, cleanRun, retries, shake, toast, lastResult } = s);
  }

  // ---------------------------------------------------------------------------
  // Bucle principal
  // ---------------------------------------------------------------------------
  function update() {
    tick++;

    if (pressed.has("KeyM")) sound.toggleMute();

    if (state === "title") {
      updateTitle();
    } else if (state === "help") {
      if (menuKey("ok") || menuKey("back") || clicked) {
        sound.play("select");
        state = "title";
      }
    } else if (state === "levels") {
      updateLevelMenu();
    } else if (state === "battlemenu") {
      updateBattleMenu();
    } else if (state === "editor") {
      if (menuKey("back")) closeEditor();
    } else if (state === "paused") {
      updatePauseMenu();
    } else if (state === "netwait") {
      // Invitado en red: espera a que el anfitrión elija nivel.
    } else if (state === "playing") {
      if (anyRetry()) {
        retry();
      } else if (!net.active && (menuKey("back") || pressed.has("KeyP"))) {
        pauseGame();
      } else {
        levelFrames++;
        updateTriggers();
        updateMechs();
        updateFans();
        if (geysers.length) updateGeysers();
        if (gust && !gust.boss) updateGust();
        if (rain) updateRain();
        if (thunder) updateThunder();
        for (const p of players) updatePlayer(p);
        updateFlags();
        if (tide) updateTide();
        if (torches.length) updateTorches();
        if (shade && state === "playing") updateShade();
        updateBoxes();
        if (mechs.length) updateBelts();
        updateCrumbles();
        for (const s of springs) if (s.squash > 0) s.squash--;
        updatePortals();
        updateEnemies();
        updateShots();
        updateDarts();
        if (boss && state === "playing") updateBoss();
        if (golem && state === "playing") updateGolem();
        if (crab && state === "playing") updateCrab();
        if (automaton && state === "playing") updateAutomaton();
        if (yeti && state === "playing") updateYeti();
        if (storm && state === "playing") updateStorm();
        if (nimbus && state === "playing") updateNimbus();
        if (colossus && state === "playing") updateColossus();
        if (hydra && state === "playing") updateHydra();
        updateDispensers();
        updateBreakables();
        collectGems();
        collectItems();
        for (const p of players) {
          const type = state === "playing" && deadlyLiquidUnder(p);
          if (type) {
            drownPlayer(p, type);
            break;
          }
          const jet = state === "playing" && p.alive && deadlyGeyser(p);
          if (jet) {
            killPlayer(p, `A ${p.ch.name} le dio un géiser de ${ELEMENTS[jet].label}`, [ELEMENTS[jet].top, ELEMENTS[jet].body]);
            break;
          }
        }
        if (state === "playing") enemyContacts();
        if (state === "playing") spikeContacts();
        if (shake > 0) shake--;
        if (toast && --toast.frames <= 0) toast = null;
        if (battle && state === "playing") updateBattle();
        else if (state === "playing" && players.every((p) => p.inDoor)) {
          if (level.base && roomIndex < level.rooms - 1) nextRoom();
          else winLevel();
        }
      }
    } else if (state === "dead") {
      deadTimer++;
      if (anyRetry() || deadTimer > RESTART_DELAY) retry();
    } else if (state === "won" && battle && net.active) {
      // Batalla terminada en red: el anfitrión elige revancha (ENTER) u otra arena (ESC).
      if (net.host && (menuKey("ok") || clicked)) {
        sound.play("select");
        net.send?.({ t: "start", battle: battle.arena, mode: battle.mode });
        netStartBattle(battle.arena, battle.mode);
      } else if (net.host && menuKey("back")) {
        net.send?.({ t: "menu" });
        openBattleMenu();
      }
    } else if (state === "won" && battle) {
      if (menuKey("ok") || clicked) {
        sound.play("select");
        startBattle(battle.arena, battle.mode);
      } else if (menuKey("back")) openBattleMenu();
    } else if (state === "won" && net.active) {
      // En red, solo el anfitrión decide: siguiente nivel (para todos) o volver a elegir.
      if (net.host && (menuKey("ok") || clicked)) {
        sound.play("select");
        if (levelIndex + 1 < seasonLevels().length) {
          net.send?.({ t: "start", season: seasonIndex, level: levelIndex + 1 });
          netStartLevel(seasonIndex, levelIndex + 1);
        } else {
          state = "ending";
          endingPage = 0;
        }
      } else if (net.host && menuKey("back")) {
        net.send?.({ t: "menu" });
        openLevelMenu();
      }
    } else if (state === "ending" && net.active) {
      if (net.host && (menuKey("ok") || menuKey("back"))) {
        net.send?.({ t: "menu" });
        openLevelMenu();
      }
    } else if (state === "won") {
      if (testLevel) {
        if (menuKey("ok") || menuKey("back")) backToEditor();
      } else if (menuKey("ok") || clicked) {
        sound.play("select");
        if (levelIndex + 1 < seasonLevels().length) {
          levelIndex++;
          restartLevel();
        } else {
          state = "ending";
          endingPage = 0;
        }
      } else if (menuKey("back")) {
        openLevelMenu();
      }
    } else if (state === "ending") {
      if (menuKey("ok") || menuKey("back") || clicked) {
        // Si la temporada trae créditos, primero se ven los créditos.
        if (season().ending.credits && endingPage === 0 && !menuKey("back")) {
          endingPage = 1;
          creditsStart = tick;
          sound.play("select");
        } else openLevelMenu();
      }
    }

    updateParticles();
    pressed.clear();
    pointerMoved = false;
    clicked = false;
  }

  // ---------------------------------------------------------------------------
  // Editor de niveles: la interfaz está en editor.js; aquí, lo que necesita del juego
  // ---------------------------------------------------------------------------
  function openEditor() {
    if (!globalThis.Editor) return;
    testLevel = null;
    state = "editor";
    globalThis.Editor.open();
  }

  function closeEditor() {
    globalThis.Editor?.close();
    openLevelMenu();
  }

  function backToEditor() {
    testLevel = null;
    state = "editor";
    globalThis.Editor?.resume();
  }

  globalThis.Juego = {
    // Juego en red (online.js habla con esto)
    net: {
      begin({ host, slot, send }) {
        Object.assign(net, { active: true, host, slot, send, notice: "", syncs: 0, stall: 0, edges: 0 });
        startBackgroundTicker();
        testLevel = null;
        if (host) openTitle();
        else state = "netwait";
      },
      end(reason = "") {
        net.active = false;
        net.send = null;
        net.notice = reason;
        stopBackgroundTicker();
        openTitle();
      },
      receive: netReceive,
      tick: netTick,
      hash: netHash,
      get frame() {
        return net.frame;
      },
      get syncs() {
        return net.syncs;
      },
      get active() {
        return net.active;
      },
      names: net.names,
    },
    // Botones táctiles (tactil.js): aprietan y sueltan teclas como el teclado.
    input: {
      down: (code) => keyDown(code),
      up: (code) => held.delete(code),
    },
    // Dónde está el jugador, para acompañar una recomendación (recomendaciones.js).
    context() {
      const ctx = { pantalla: state, dispositivo: touchScreen() ? "táctil" : "teclado", online: net.active ? "sí" : "no" };
      if (battle) Object.assign(ctx, { modo: battle.mode === "gems" ? "Caza de gemas" : "Batalla", arena: ARENAS[battle.arena]?.name || "" });
      else if (level && !testLevel && state !== "title") {
        Object.assign(ctx, { temporada: season().name, nivel: `${levelNumber(levelIndex)} ${level.name}` });
        if (level.base) ctx.sala = `${roomIndex + 1} ${level.roomName}`;
      }
      return ctx;
    },
    // Código de progreso (progreso.js lo enseña y lo carga)
    progress: { code: progressCode, load: loadProgressCode, summary: progressSummary },
    T,
    characters: CHARACTERS,
    // Los niveles de todas las temporadas, para abrirlos en el editor.
    levels: SEASONS.flatMap((s, si) =>
      s.levels.map((lv, i) => ({
        label: `${si === 0 ? i + 1 : `T${si + 1} ${s.where[i].world + 1}-${s.where[i].num + 1}`}. ${lv.name}`,
        data: lv,
      })),
    ),
    // Muestra el nivel en el lienzo sin jugarlo y devuelve sus problemas.
    preview(data) {
      state = "editor";
      return loadLevelData(data, true);
    },
    // Lo juega si no tiene problemas; si los tiene, los devuelve sin jugar.
    test(data) {
      const problems = loadLevelData(data, true);
      if (problems.length) return problems;
      testLevel = data;
      restartLevel();
      return [];
    },
    cellAt(clientX, clientY) {
      const p = toCanvas({ clientX, clientY });
      const c = Math.floor(p.x / T);
      const r = Math.floor(p.y / T);
      return c >= 0 && r >= 0 && c < grid[0].length && r < grid.length ? { c, r } : null;
    },
    close: closeEditor,
    fit: () => fitCanvas(),
    get state() {
      return state;
    },
  };

  const STEP = 1000 / 60;
  let last = performance.now();
  let acc = 0;

  function advance(now) {
    acc += Math.min(now - last, 250);
    last = now;
    while (acc >= STEP) {
      if (net.active) netTick();
      else update();
      acc -= STEP;
    }
  }

  function frame(now) {
    advance(now);
    render();
    requestAnimationFrame(frame);
  }

  // En red, si esta pestaña queda en segundo plano (minimizada o detrás de otra), el navegador deja
  // de llamar a requestAnimationFrame y los otros dos se quedarían esperando sus teclas. Un reloj
  // en un Worker (que el navegador no frena) sigue simulando mientras tanto, sin dibujar.
  let bgTicker = null;
  function startBackgroundTicker() {
    if (bgTicker || typeof Worker === "undefined" || typeof Blob === "undefined") return;
    try {
      const src = `setInterval(() => postMessage(0), ${STEP});`;
      bgTicker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      bgTicker.onmessage = () => {
        if (net.active && document.hidden) advance(performance.now());
      };
    } catch {
      bgTicker = null;
    }
  }
  function stopBackgroundTicker() {
    bgTicker?.terminate();
    bgTicker = null;
  }

  // ---------------------------------------------------------------------------
  // Dibujo: utilidades
  // ---------------------------------------------------------------------------
  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // Gota con la punta en (tx, ty) y la parte redonda centrada en (cx, cy).
  function dropletPath(tx, ty, cx, cy, r) {
    const d = Math.hypot(tx - cx, ty - cy);
    const theta = Math.atan2(ty - cy, tx - cx);
    const alpha = Math.acos(Math.min(1, r / d));
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.arc(cx, cy, r, theta + alpha, theta - alpha + Math.PI * 2);
    ctx.closePath();
  }

  function flamePath(cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.bezierCurveTo(cx + s * 0.9, cy - s * 0.2, cx + s * 0.75, cy + s, cx, cy + s);
    ctx.bezierCurveTo(cx - s * 0.75, cy + s, cx - s * 0.9, cy - s * 0.2, cx, cy - s);
    ctx.closePath();
  }

  function drawIcon(type, cx, cy, s) {
    const el = ELEMENTS[type];
    ctx.save();
    if (type === "fire") {
      ctx.fillStyle = el.body;
      flamePath(cx, cy, s);
      ctx.fill();
      ctx.fillStyle = el.top;
      flamePath(cx, cy + s * 0.35, s * 0.55);
      ctx.fill();
    } else if (type === "water") {
      ctx.fillStyle = el.body;
      dropletPath(cx, cy - s, cx, cy + s * 0.3, s * 0.65);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.beginPath();
      ctx.arc(cx - s * 0.22, cy + s * 0.15, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const bubbles = [[-0.35, 0.35, 0.5], [0.4, 0.2, 0.42], [0.05, -0.5, 0.35]];
      for (const [bx, by, br] of bubbles) {
        ctx.fillStyle = el.body;
        ctx.beginPath();
        ctx.arc(cx + bx * s, cy + by * s, br * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = el.top;
        ctx.beginPath();
        ctx.arc(cx + bx * s - br * s * 0.3, cy + by * s - br * s * 0.3, br * s * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function gemPath(cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.85, cy - s * 0.25);
    ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - s * 0.85, cy - s * 0.25);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = "center", weight = "bold") {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function formatTime(frames) {
    const s = Math.floor(frames / 60);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  // ---------------------------------------------------------------------------
  // Dibujo: escenario
  // ---------------------------------------------------------------------------
  // Colores del escenario de cada temporada: el templo (1) y las cuevas de obsidiana (2).
  const THEMES = {
    temple: {
      sky: ["#2b2419", "#15110c"], bricks: "rgba(255,255,255,0.035)",
      stone: "#5a4a33", joints: "#47392650", edges: ["#8f7752", "#2e2519", "#6e5b3e", "#3a2f20"],
    },
    caves: {
      sky: ["#1f1c2b", "#0b0a12"], bricks: "rgba(190,170,255,0.03)",
      stone: "#3b3550", joints: "#26213a70", edges: ["#7a6fa0", "#1a1726", "#564c78", "#252036"],
    },
    // Temporada 3, Mundo 3: la tormenta. Cielo gris oscuro y roca mojada.
    storm: {
      sky: ["#3c4554", "#12161e"], bricks: "rgba(255,255,255,0.0)", clouds: true,
      stone: "#5c6370", joints: "#40465270", edges: ["#a9b3c2", "#262a31", "#7f8896", "#30353d"],
    },
    // Temporada 3, Mundo 2: islas de roca flotando en el cielo, con nubes al fondo.
    sky: {
      sky: ["#6f9fd2", "#2c5384"], bricks: "rgba(255,255,255,0.0)", clouds: true,
      stone: "#8a7864", joints: "#6a5a4870", edges: ["#d8c7a6", "#3e3326", "#b09a7c", "#4a3d2e"],
    },
    // Temporada 3, Mundo 1: roca y nieve de la montaña helada, con cielo azul de invierno.
    ice: {
      sky: ["#3d5f80", "#16243a"], bricks: "rgba(220,240,255,0.04)",
      stone: "#6f8597", joints: "#4f647570", edges: ["#e6f6ff", "#2e3e4c", "#a7c2d2", "#3a4c5a"],
    },
    // Mundo 5 de la temporada 2: hierro viejo de la forja.
    forge: {
      sky: ["#1d1b1f", "#09080a"], bricks: "rgba(200,200,220,0.03)",
      stone: "#47444c", joints: "#2c2a3070", edges: ["#8c8894", "#1b1a1f", "#68646f", "#26242a"],
    },
    // Mundo 4 de la temporada 2: roca caliente de las fuentes hirvientes.
    springs: {
      sky: ["#2a1915", "#0e0807"], bricks: "rgba(255,170,120,0.035)",
      stone: "#55372d", joints: "#3a231c70", edges: ["#a5674c", "#22130e", "#7d4b3a", "#2e1a13"],
    },
  };
  // El tema sale del mundo del nivel o, si no tiene, de su temporada (los del editor, el del templo).
  function themeOf(lv) {
    if (lv.theme && THEMES[lv.theme]) return THEMES[lv.theme]; // una sala del desafío lleva el de su mundo
    lv = lv.base || lv;
    const s = SEASONS.find((x) => x.levels.includes(lv));
    const w = s?.worlds.find((x) => x.levels.includes(lv));
    return THEMES[w?.theme] || THEMES[s?.theme] || THEMES.temple;
  }
  let levelTheme = THEMES.temple; // el del nivel cargado (lo fija buildBackground)

  // También la usan los bloques que se pueden romper (muro agrietado, sello), con el tema del nivel.
  function drawStone(g, x, y, row, theme = levelTheme) {
    g.fillStyle = theme.stone;
    g.fillRect(x, y, T, T);
    g.fillStyle = theme.joints;
    g.fillRect(x, y + T / 2 - 1, T, 2);
    const a = row % 2 ? 8 : 24;
    g.fillRect(x + a, y, 2, T / 2);
    g.fillRect(x + ((a + 16) % T), y + T / 2, 2, T / 2);
  }

  function buildBackground() {
    const bg = document.createElement("canvas");
    bg.width = W;
    bg.height = H;
    const g = bg.getContext("2d");

    const theme = (levelTheme = themeOf(level));
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, theme.sky[0]);
    grad.addColorStop(1, theme.sky[1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    // Nubes lejanas (temas con cielo abierto)
    if (theme.clouds) {
      // Nubes lejanas, tenues y azuladas, para que no se confundan con las nubes donde se para.
      g.fillStyle = "rgba(225,238,255,0.08)";
      for (let k = 0; k < 14; k++) {
        const cx = (k * 173) % W;
        const cy = 40 + ((k * 97) % Math.max(1, H - 160));
        for (const [dx, dy, rad] of [[0, 0, 26], [28, -10, 32], [58, 0, 24], [28, 8, 28]]) {
          g.beginPath();
          g.arc(cx + dx, cy + dy, rad, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    // Ladrillos tenues del fondo
    g.strokeStyle = theme.bricks;
    g.lineWidth = 1;
    for (let y = 0; y < H; y += T / 2) {
      g.beginPath();
      g.moveTo(0, y + 0.5);
      g.lineTo(W, y + 0.5);
      g.stroke();
      const off = (y / (T / 2)) % 2 ? T / 2 : 0;
      for (let x = off; x < W; x += T) {
        g.beginPath();
        g.moveTo(x + 0.5, y);
        g.lineTo(x + 0.5, y + T / 2);
        g.stroke();
      }
    }

    // Los bloques oxidados se dibujan aparte porque pueden desaparecer. Fuera del nivel (el relleno
    // de la vista) todo es pared: tileAt devuelve "#".
    const isWall = (t) => t === "#" || t === METAL_TILE || t === ICE_FLOOR_TILE || t === FROZEN_TILE || t in LIQUID_BY_TILE || t in GEYSER_BY_TILE;
    g.translate(OX, OY);
    const c0 = -Math.ceil(OX / T);
    const r0 = -Math.ceil(OY / T);
    for (let r = r0; r < grid.length + Math.ceil(OY / T); r++) {
      for (let c = c0; c < grid[0].length + Math.ceil(OX / T); c++) {
        if (!isWall(tileAt(c, r))) continue;
        const x = c * T;
        const y = r * T;
        drawStone(g, x, y, r, theme);
        if (tileAt(c, r) === METAL_TILE) {
          // Suelo de metal: plancha gris con remaches.
          const steel = g.createLinearGradient(0, y, 0, y + T);
          steel.addColorStop(0, "#c9d0d8");
          steel.addColorStop(0.4, "#8a939e");
          steel.addColorStop(1, "#5b636d");
          g.fillStyle = steel;
          g.fillRect(x, y, T, T);
          g.fillStyle = "#e9eef3";
          g.fillRect(x, y, T, 2);
          g.fillStyle = "#3e444c";
          g.fillRect(x + T - 1, y, 1, T);
          g.fillStyle = "#4a515a";
          for (const [rx, ry] of [[5, 7], [T - 7, 7], [5, T - 7], [T - 7, T - 7]]) g.fillRect(x + rx - 1, y + ry - 1, 3, 3);
          continue;
        }
        if (tileAt(c, r) === ICE_FLOOR_TILE) {
          // Suelo de hielo: capa azul clara con brillo encima de la roca.
          const ice = g.createLinearGradient(0, y, 0, y + T);
          ice.addColorStop(0, "#e6f8ff");
          ice.addColorStop(0.35, "#9fd8f0");
          ice.addColorStop(1, "#5f9fc0");
          g.fillStyle = ice;
          g.fillRect(x, y, T, T);
          g.fillStyle = "rgba(255,255,255,0.55)";
          g.fillRect(x + 4 + ((c * 7) % 12), y + 4, 8, 2);
          g.fillStyle = "#ffffff";
          g.fillRect(x, y, T, 2);
          continue;
        }
        const [top, bottom, left, right] = theme.edges;
        if (!isWall(tileAt(c, r - 1))) {
          g.fillStyle = top;
          g.fillRect(x, y, T, 3);
        }
        if (!isWall(tileAt(c, r + 1))) {
          g.fillStyle = bottom;
          g.fillRect(x, y + T - 3, T, 3);
        }
        if (!isWall(tileAt(c - 1, r))) {
          g.fillStyle = left;
          g.fillRect(x, y, 2, T);
        }
        if (!isWall(tileAt(c + 1, r))) {
          g.fillStyle = right;
          g.fillRect(x + T - 2, y, 2, T);
        }
      }
    }
    return bg;
  }

  function drawLiquids(t) {
    for (const { c, r, type } of liquids) {
      const el = ELEMENTS[type];
      const x = c * T;
      const y = r * T;

      // Resplandor sobre el charco
      const glow = ctx.createLinearGradient(0, y - 18, 0, y + 4);
      glow.addColorStop(0, `rgba(${el.glow},0)`);
      glow.addColorStop(1, `rgba(${el.glow},0.35)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x, y - 18, T, 22);

      // Superficie con olas (continuas entre casillas vecinas)
      ctx.beginPath();
      ctx.moveTo(x, y + 16);
      for (let i = 0; i <= T; i += 4) {
        const wx = x + i;
        ctx.lineTo(wx, y + 4 + Math.sin(wx * 0.12 + t * 3) * 2);
      }
      ctx.lineTo(x + T, y + 16);
      ctx.closePath();
      ctx.fillStyle = el.body;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i <= T; i += 4) {
        const wx = x + i;
        const wy = y + 4 + Math.sin(wx * 0.12 + t * 3) * 2;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = el.top;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Burbuja / chispa que sube
      const phase = (t * 0.8 + c * 0.37) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.fillStyle = el.top;
      ctx.beginPath();
      ctx.arc(x + ((c * 53) % 24) + 4, y + 2 - phase * 18, type === "fire" ? 1.5 : 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawRust(x, y, active, progress) {
    ctx.fillStyle = "#6b5a2e";
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = "#86763c";
    ctx.fillRect(x, y, T, 3);
    ctx.fillStyle = active ? "#b8ff6a" : "#8fae3a";
    for (const [sx, sy, sr] of [[7, 9, 3], [22, 6, 2], [16, 18, 4], [6, 25, 2], [26, 24, 3]]) {
      ctx.beginPath();
      ctx.arc(x + sx, y + sy, sr + progress * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#3e3418";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
  }

  function drawIce(x, y, active, progress) {
    ctx.fillStyle = "#7cc6e8";
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = "#d9f4ff";
    ctx.fillRect(x, y, T, 3);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 26);
    ctx.lineTo(x + 20, y + 5);
    ctx.lineTo(x + 25, y + 5);
    ctx.lineTo(x + 10, y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = active ? "#ffffff" : "rgba(40,90,130,0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 3);
    ctx.lineTo(x + 18, y + 12 + progress * 8);
    ctx.lineTo(x + 26, y + 17);
    ctx.moveTo(x + 18, y + 12);
    ctx.lineTo(x + 12, y + 20 + progress * 8);
    ctx.stroke();
    if (active) {
      // Gotas que caen mientras se derrite
      ctx.fillStyle = "#bfe9ff";
      for (const sx of [7, 16, 25]) {
        const dy = ((progress * 3 + sx * 0.07) % 1) * 8;
        ctx.beginPath();
        ctx.arc(x + sx, y + T + dy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "#4f94b8";
    ctx.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
  }

  function drawSalt(x, y, active, progress) {
    ctx.fillStyle = "#e6dfcc";
    ctx.fillRect(x, y, T, T);
    // Cristales cúbicos
    for (const [sx, sy, s] of [[3, 4, 9], [15, 3, 7], [23, 9, 6], [5, 16, 7], [14, 13, 10], [24, 21, 6], [6, 25, 5]]) {
      ctx.fillStyle = "#f8f5ec";
      ctx.fillRect(x + sx, y + sy, s, s);
      ctx.fillStyle = "#c9bea2";
      ctx.fillRect(x + sx + s - 2, y + sy + 1, 2, s - 1);
      ctx.fillRect(x + sx + 1, y + sy + s - 2, s - 1, 2);
    }
    if (active) {
      ctx.fillStyle = `rgba(80,160,255,${0.25 + progress * 0.4})`;
      ctx.fillRect(x, y + T * (1 - progress), T, T * progress);
    }
    ctx.strokeStyle = "#a99d80";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
  }

  function drawLock(x, y, active, progress) {
    ctx.fillStyle = "#5e4019";
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = "#7a5524";
    ctx.fillRect(x + 4, y + 2, T - 8, T - 4);
    ctx.strokeStyle = "#c99a3a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y + 1, T - 6, T - 2);
    // Ojo de la cerradura
    ctx.fillStyle = active ? "#fff3c4" : "#1c1208";
    ctx.beginPath();
    ctx.arc(x + T / 2, y + 12, 4 + progress * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + T / 2 - 2, y + 13, 4, 9);
  }

  function drawCracked(x, y, active, progress) {
    drawStone(ctx, x, y, Math.floor(y / T));
    ctx.strokeStyle = active ? "#ffb347" : "#2a2218";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 2);
    ctx.lineTo(x + 13, y + 12 + progress * 4);
    ctx.lineTo(x + 9, y + 20);
    ctx.lineTo(x + 16, y + 30);
    ctx.moveTo(x + 13, y + 12);
    ctx.lineTo(x + 26, y + 9);
    ctx.moveTo(x + 9, y + 20);
    ctx.lineTo(x + 2, y + 24);
    ctx.moveTo(x + 22, y + 20);
    ctx.lineTo(x + 29, y + 27);
    ctx.stroke();
  }

  function drawSeal(x, y, active, progress) {
    drawStone(ctx, x, y, Math.floor(y / T));
    ctx.save();
    ctx.shadowColor = "#c86bff";
    ctx.shadowBlur = active ? 16 : 8;
    ctx.strokeStyle = active ? "#ffe08a" : "#c86bff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + T / 2, y + T / 2, 9 + progress * 4, 0, Math.PI * 2);
    ctx.moveTo(x + T / 2, y + 6);
    ctx.lineTo(x + T / 2, y + T - 6);
    ctx.moveTo(x + 8, y + T / 2);
    ctx.lineTo(x + T - 8, y + T / 2);
    ctx.stroke();
    ctx.restore();
  }

  // Agua congelada: placa de hielo translúcida con el agua azul debajo; se agrieta al derretirse.
  function drawFrozen(x, y, active, progress) {
    ctx.fillStyle = "#1f7bff";
    ctx.fillRect(x, y + 6, T, T - 6);
    // Placa gruesa de hielo (se nota que se puede pisar) con el agua azul asomando por debajo.
    const ice = ctx.createLinearGradient(0, y, 0, y + 22);
    ice.addColorStop(0, `rgba(240,252,255,${0.95 - progress * 0.5})`);
    ice.addColorStop(1, `rgba(170,225,250,${0.75 - progress * 0.5})`);
    ctx.fillStyle = ice;
    ctx.fillRect(x, y, T, 22);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(x, y, T, 2);
    ctx.fillRect(x + 6 + ((x / T) % 3) * 6, y + 5, 9, 2);
    ctx.strokeStyle = "rgba(120,180,215,0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 14);
    ctx.lineTo(x + 11, y + 10);
    ctx.lineTo(x + 17, y + 16);
    ctx.stroke();
    if (active) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 2);
      ctx.lineTo(x + 12 + progress * 6, y + 8);
      ctx.lineTo(x + 22, y + 3);
      ctx.moveTo(x + 14, y + 6);
      ctx.lineTo(x + 18, y + 10);
      ctx.stroke();
    }
  }

  const BLOCK_DRAW = { "%": drawRust, "+": drawIce, "=": drawSalt, "|": drawLock, "[": drawCracked, "/": drawSeal, "◇": drawFrozen };

  function heartPath(cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.9);
    ctx.bezierCurveTo(cx - s * 1.3, cy, cx - s * 0.9, cy - s * 1.1, cx, cy - s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.9, cy - s * 1.1, cx + s * 1.3, cy, cx, cy + s * 0.9);
    ctx.closePath();
  }

  function drawKeyIcon(cx, cy, s) {
    ctx.strokeStyle = "#ffd76a";
    ctx.fillStyle = "#ffd76a";
    ctx.lineWidth = Math.max(2, s * 0.35);
    ctx.beginPath();
    ctx.arc(cx - s * 0.55, cy, s * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(cx - s * 0.1, cy - s * 0.12, s * 1.2, s * 0.28);
    ctx.fillRect(cx + s * 0.75, cy, s * 0.22, s * 0.45);
    ctx.fillRect(cx + s * 0.4, cy, s * 0.22, s * 0.35);
  }

  // Orbe de arma: en el mundo es de los tres colores; en el inventario, del elemento de su dueño.
  function drawOrb(cx, cy, s, t, type) {
    ctx.save();
    ctx.shadowColor = type ? ELEMENTS[type].body : "#e6d2ff";
    ctx.shadowBlur = s;
    ctx.fillStyle = type ? ELEMENTS[type].body : "#cdb6ff";
    ctx.beginPath();
    ctx.arc(cx, cy, s, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    if (!type) {
      ["fire", "water", "acid"].forEach((el, i) => {
        const a = t * 3 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = ELEMENTS[el].body;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.55, s * 0.32, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(cx - s * 0.35, cy - s * 0.35, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBootsIcon(cx, cy, s) {
    ctx.save();
    ctx.fillStyle = "#d9534f";
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.5, cy - s);
    ctx.lineTo(cx + s * 0.1, cy - s);
    ctx.lineTo(cx + s * 0.1, cy + s * 0.2);
    ctx.lineTo(cx + s, cy + s * 0.4);
    ctx.lineTo(cx + s, cy + s);
    ctx.lineTo(cx - s * 0.5, cy + s);
    ctx.closePath();
    ctx.fill();
    // Alita: el doble salto
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.5, cy - s * 0.4);
    ctx.lineTo(cx - s * 1.2, cy - s * 0.9);
    ctx.lineTo(cx - s * 1.0, cy - s * 0.2);
    ctx.lineTo(cx - s * 1.3, cy + s * 0.1);
    ctx.lineTo(cx - s * 0.5, cy + s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawShieldIcon(cx, cy, s) {
    ctx.save();
    ctx.fillStyle = "#4fb3ff";
    ctx.strokeStyle = "#d8f0ff";
    ctx.lineWidth = Math.max(1.5, s * 0.18);
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.85, cy - s * 0.65);
    ctx.quadraticCurveTo(cx + s * 0.8, cy + s * 0.5, cx, cy + s);
    ctx.quadraticCurveTo(cx - s * 0.8, cy + s * 0.5, cx - s * 0.85, cy - s * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBombIcon(cx, cy, s, t) {
    ctx.save();
    ctx.fillStyle = "#2b2b33";
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.2, s * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.beginPath();
    ctx.arc(cx - s * 0.3, cy - s * 0.1, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c9a36a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.4, cy - s * 0.45);
    ctx.quadraticCurveTo(cx + s * 0.6, cy - s, cx + s, cy - s);
    ctx.stroke();
    ctx.fillStyle = Math.sin(t * 20) > 0 ? "#ffd76a" : "#ff6b3d";
    ctx.beginPath();
    ctx.arc(cx + s, cy - s, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSprings() {
    for (const s of springs) {
      const x = s.c * T;
      const bottom = (s.r + 1) * T;
      const h = 14 - s.squash * 0.6; // se encoge un momento al lanzar
      ctx.fillStyle = "#3b3022";
      ctx.fillRect(x + 4, bottom - 3, T - 8, 3);
      ctx.strokeStyle = "#c9c2b0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 4; i++) {
        const yy = bottom - 3 - (h * i) / 4;
        ctx.lineTo(x + (i % 2 ? T - 9 : 9), yy);
      }
      ctx.stroke();
      ctx.fillStyle = "#f2c14e";
      roundRectPath(ctx, x + 3, bottom - 6 - h, T - 6, 5, 2);
      ctx.fill();
    }
  }

  function drawCrumbles(t) {
    for (const cr of crumbles) {
      const x = cr.c * T;
      const y = cr.r * T;
      if (cr.gone > 0) {
        // Silueta del tablón que volverá
        ctx.strokeStyle = "rgba(197,139,76,0.25)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
        ctx.setLineDash([]);
        continue;
      }
      const shake = cr.t > 0 ? Math.sin(t * 70 + cr.c) * 1.5 : 0;
      ctx.save();
      ctx.globalAlpha = cr.t > 0 ? 0.5 + (cr.t / CRUMBLE_FRAMES) * 0.5 : 1;
      ctx.fillStyle = "#8a5a2b";
      ctx.fillRect(x + shake, y, T, T);
      ctx.fillStyle = "#a8743d";
      ctx.fillRect(x + shake, y, T, 4);
      ctx.strokeStyle = "#5e3d1a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + shake, y + 11);
      ctx.lineTo(x + T + shake, y + 11);
      ctx.moveTo(x + shake, y + 22);
      ctx.lineTo(x + T + shake, y + 22);
      // Grietas: avisan de que no aguanta
      ctx.moveTo(x + 9 + shake, y + 4);
      ctx.lineTo(x + 13 + shake, y + 15);
      ctx.lineTo(x + 8 + shake, y + 26);
      ctx.moveTo(x + 22 + shake, y + 11);
      ctx.lineTo(x + 25 + shake, y + 20);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Obsidiana: cristal negro violáceo con vetas; recién formada aún brilla del calor.
  function drawObsidian() {
    for (const o of obsidian) {
      const x = o.c * T;
      const y = o.r * T;
      ctx.fillStyle = "#1b1726";
      ctx.fillRect(x, y, T, T);
      ctx.fillStyle = "#2c2640";
      ctx.beginPath();
      ctx.moveTo(x, y + T);
      ctx.lineTo(x + 10 + ((o.c * 7) % 12), y + 3);
      ctx.lineTo(x + T, y + 12);
      ctx.lineTo(x + T, y + T);
      ctx.fill();
      ctx.strokeStyle = "#6f63a0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 10 + ((o.c * 5) % 8));
      ctx.lineTo(x + 14, y + 6);
      ctx.moveTo(x + 18, y + 20);
      ctx.lineTo(x + 27, y + 15 + ((o.c * 3) % 6));
      ctx.stroke();
      ctx.fillStyle = "#8a7fb8";
      ctx.fillRect(x, y, T, 2);
      if (o.age < 90) {
        ctx.fillStyle = `rgba(255,120,40,${0.6 * (1 - o.age / 90)})`;
        ctx.fillRect(x, y, T, T);
      }
    }
  }

  // Bandera de control: gris hasta que se enciende; encima, quién está ya junto a ella.
  function drawFlags(t) {
    for (const f of flags) {
      const x = f.c * T + 9;
      const base = (f.r + 1) * T;
      const top = f.r * T - 14;
      ctx.fillStyle = "#cfc6b0";
      ctx.fillRect(x, top, 3, base - top);
      ctx.fillStyle = "#8a7a62";
      ctx.fillRect(x - 3, base - 3, 9, 3);
      const wave = Math.sin(t * 6 + f.c) * 2;
      ctx.save();
      if (f.on) {
        ctx.shadowColor = "#ffb347";
        ctx.shadowBlur = 14;
      }
      ctx.fillStyle = f.on ? "#ffe08a" : "#6e6555";
      ctx.beginPath();
      ctx.moveTo(x + 3, top);
      ctx.quadraticCurveTo(x + 10, top + 2 + wave, x + 19, top + 6 + wave);
      ctx.lineTo(x + 3, top + 13);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      if (f.on || state !== "playing") continue;
      players.forEach((p, i) => {
        ctx.fillStyle = nearFlag(f, p) ? p.ch.color : "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.arc(x + 1 + (i - 1) * 10, top - 10, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function drawSpikes() {
    for (const s of spikes) {
      const x = s.c * T;
      const bottom = (s.r + 1) * T;
      ctx.fillStyle = "#c9c2b0";
      ctx.strokeStyle = "#6d6658";
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 8, bottom);
        ctx.lineTo(x + i * 8 + 4, bottom - 12);
        ctx.lineTo(x + i * 8 + 8, bottom);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  function drawDarts() {
    for (const d of darts) {
      const dir = Math.sign(d.vx);
      const tip = dir > 0 ? d.x + d.w : d.x;
      ctx.fillStyle = "#e6dfcc";
      ctx.fillRect(d.x, d.y + 2, d.w, 2);
      ctx.fillStyle = d.color || "#ff6b3d";
      ctx.beginPath();
      ctx.moveTo(tip + dir * 4, d.y + 3);
      ctx.lineTo(tip, d.y);
      ctx.lineTo(tip, d.y + 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Amuleto del cambio: un medallón con los tres colores que giran en ronda.
  function drawSwapIcon(cx, cy, s, t) {
    ctx.save();
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#2b2419";
    ctx.beginPath();
    ctx.arc(cx, cy, s, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = s * 0.35;
    CHARACTERS.forEach((ch, i) => {
      const a = t * 2.5 + (i * Math.PI * 2) / 3;
      ctx.strokeStyle = ch.color;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.65, a, a + Math.PI * 0.55);
      ctx.stroke();
      // Punta de flecha: el sentido del cambio
      const ex = cx + Math.cos(a + Math.PI * 0.55) * s * 0.65;
      const ey = cy + Math.sin(a + Math.PI * 0.55) * s * 0.65;
      ctx.fillStyle = ch.color;
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawItems(t) {
    for (const it of items) {
      if (it.taken) continue;
      const cx = it.c * T + T / 2;
      const cy = it.r * T + T / 2 + Math.sin(t * 3 + it.c) * 2;
      if (it.type === "key") drawKeyIcon(cx, cy, 9);
      else if (it.type === "weapon") drawOrb(cx, cy, 8, t, null);
      else if (it.type === "boots") drawBootsIcon(cx, cy, 9);
      else if (it.type === "shield") drawShieldIcon(cx, cy, 9);
      else if (it.type === "bomb") drawBombIcon(cx, cy, 9, t);
      else if (it.type === "swap") drawSwapIcon(cx, cy, 10, t);
      else if (it.type === "lantern") drawLanternIcon(cx, cy, 10, t);
      else {
        ctx.save();
        ctx.shadowColor = "#ff4d6d";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#ff4d6d";
        heartPath(cx, cy, 8);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawPortals(t) {
    for (const p of portals) {
      const cx = p.c * T + T / 2;
      const cy = p.r * T + 10;
      const color = PORTAL_COLORS[p.id];
      ctx.save();
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      grad.addColorStop(0, "rgba(255,255,255,0.55)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 12, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 12, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Remolino que gira
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 0;
      for (let i = 0; i < 3; i++) {
        const a = t * 4 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 7, 15, 0, a, a + 1.6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawEnemies(t) {
    for (const e of enemies) {
      if (!e.alive) continue;
      const dir = Math.sign(e.vx) || 1;
      const cx = e.x + e.w / 2;
      ctx.save();
      // Brillo rojizo para que se distingan del fondo como peligro.
      ctx.shadowColor = "rgba(255,70,90,0.8)";
      ctx.shadowBlur = 10;
      if (e.type === "beetle") {
        const step = Math.sin(e.anim * 0.4) * 2;
        ctx.strokeStyle = "#e0c8f5";
        ctx.lineWidth = 2;
        for (const lx of [-7, 0, 7]) {
          ctx.beginPath();
          ctx.moveTo(cx + lx, e.y + e.h - 6);
          ctx.lineTo(cx + lx + (lx === 0 ? -step : step), e.y + e.h);
          ctx.stroke();
        }
        ctx.fillStyle = "#9b4dca";
        ctx.beginPath();
        ctx.ellipse(cx, e.y + e.h - 6, e.w / 2, e.h - 5, 0, Math.PI, 0);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#4a1f66";
        ctx.beginPath();
        ctx.moveTo(cx, e.y + 2);
        ctx.lineTo(cx, e.y + e.h - 6);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.beginPath();
        ctx.ellipse(cx - 4, e.y + 7, 4, 2, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff4d4d";
        ctx.beginPath();
        ctx.arc(cx + dir * (e.w / 2 - 3), e.y + e.h - 8, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.type === "turret") {
        // Bloque de piedra con un cañón que apunta hacia donde dispara
        const charging = e.cooldown < 20;
        ctx.fillStyle = "#4a4f5c";
        roundRectPath(ctx, e.x, e.y + 4, e.w, e.h - 4, 4);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#2b2e36";
        ctx.fillRect(e.facing > 0 ? e.x + e.w - 2 : e.x - 6, e.y + 9, 8, 7);
        ctx.fillStyle = charging ? "#ff6b3d" : "#ff4d4d";
        ctx.beginPath();
        ctx.arc(cx, e.y + 14, charging ? 4 : 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#6d7688";
        ctx.fillRect(e.x + 2, e.y + 4, e.w - 4, 3);
      } else if (e.type === "hedgehog") {
        const bodyY = e.y + e.h - 8;
        ctx.fillStyle = "#c9c2b0";
        for (let i = 0; i < 7; i++) {
          const a = Math.PI + (i / 6) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a - 0.2) * 9, bodyY + Math.sin(a - 0.2) * 9);
          ctx.lineTo(cx + Math.cos(a) * 15, bodyY + Math.sin(a) * 15);
          ctx.lineTo(cx + Math.cos(a + 0.2) * 9, bodyY + Math.sin(a + 0.2) * 9);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#8a5a2b";
        ctx.beginPath();
        ctx.ellipse(cx, bodyY, 11, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#e6c39a";
        ctx.beginPath();
        ctx.arc(cx + dir * 9, bodyY + 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1a150f";
        ctx.fillRect(cx + dir * 10 - 1, bodyY, 2, 2);
      } else if (e.type === "ghost") {
        // Sábana translúcida con el borde de abajo ondulado
        const by = e.y + Math.sin(t * 3 + e.x * 0.03) * 2;
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = "#e8f0ff";
        ctx.beginPath();
        ctx.arc(cx, by + 10, 11, Math.PI, 0);
        ctx.lineTo(cx + 11, by + e.h);
        for (let i = 0; i <= 4; i++) ctx.lineTo(cx + 11 - (i * 22) / 4, by + e.h - (i % 2 ? 4 : 0) + Math.sin(t * 8 + i) * 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#3a2a4a";
        ctx.beginPath();
        ctx.ellipse(cx - 4 + dir * 2, by + 10, 2.5, 3.5, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 4 + dir * 2, by + 10, 2.5, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const by = e.y + Math.sin(t * 5 + e.x * 0.05) * 3;
        const flap = Math.sin(e.anim * 0.35) * 7;
        ctx.fillStyle = "#8a63c4";
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + s * 4, by + 8);
          ctx.lineTo(cx + s * 14, by + 2 - flap);
          ctx.lineTo(cx + s * 11, by + 10);
          ctx.lineTo(cx + s * 15, by + 13 + flap * 0.3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#b48ae6";
        ctx.beginPath();
        ctx.arc(cx, by + 9, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff4d4d";
        ctx.fillRect(cx - 3 + dir, by + 7, 2, 2);
        ctx.fillRect(cx + 1 + dir, by + 7, 2, 2);
      }
      ctx.restore();
    }
  }

  function drawShots() {
    for (const s of shots) {
      const el = ELEMENTS[s.type];
      const cx = s.x + s.w / 2;
      const cy = s.y + s.h / 2;
      ctx.save();
      ctx.shadowColor = el.body;
      ctx.shadowBlur = 10;
      for (let i = 2; i >= 0; i--) {
        ctx.globalAlpha = i === 0 ? 1 : 0.35;
        ctx.fillStyle = i === 0 ? el.top : el.body;
        ctx.beginPath();
        ctx.arc(cx - Math.sign(s.vx) * i * 6, cy, 5 - i, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBreakables(t) {
    for (const { c, r, type } of breakables) {
      if (grid[r][c] !== type) continue;
      const d = dissolving.get(key(c, r));
      const progress = d ? 1 - d.t / d.max : 0;
      const shake = d ? Math.sin(t * 60 + c) * 1.5 * progress : 0;
      ctx.save();
      ctx.globalAlpha = 1 - progress * 0.6;
      BLOCK_DRAW[type](c * T + shake, r * T, !!d, progress);
      ctx.restore();
    }
  }

  function drawBarriers(t) {
    for (const { c, r, type } of barriers) {
      const el = ELEMENTS[type];
      const x = c * T;
      const y = r * T;
      ctx.save();
      ctx.fillStyle = `rgba(${el.glow},${0.2 + Math.sin(t * 3 + r) * 0.06})`;
      ctx.fillRect(x + 3, y, T - 6, T);

      // Hilos de energía (continuos entre casillas de la misma columna)
      ctx.strokeStyle = el.top;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        for (let yy = y; yy <= y + T; yy += 4) {
          const lx = x + 9 + i * 7 + Math.sin(yy * 0.15 + t * 5 + i * 2) * 2.5;
          if (yy === y) ctx.moveTo(lx, yy);
          else ctx.lineTo(lx, yy);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.75;
      drawIcon(type, x + T / 2, y + T / 2, 6);
      ctx.restore();

      // Emisores en los extremos de la barrera
      for (const [nr, ey] of [[r - 1, y], [r + 1, y + T - 4]]) {
        if (BARRIER_BY_TILE[tileAt(c, nr)] === type) continue;
        ctx.fillStyle = "#3b3022";
        ctx.fillRect(x + 1, ey, T - 2, 4);
        ctx.fillStyle = el.body;
        ctx.fillRect(x + 6, ey + 1, T - 12, 2);
      }
    }
  }

  // Respiradero de un géiser: rejilla en el suelo con el color de su líquido; burbujea antes del chorro.
  function drawGeyserVents(t) {
    for (const g of geysers) {
      if (g.plugged) continue;
      const el = ELEMENTS[g.type];
      const x = g.c * T;
      const y = g.r * T;
      const glow = ctx.createLinearGradient(0, y - 14, 0, y + 6);
      glow.addColorStop(0, `rgba(${el.glow},0)`);
      glow.addColorStop(1, `rgba(${el.glow},${g.warn ? 0.55 + Math.sin(t * 20) * 0.2 : 0.25})`);
      ctx.fillStyle = glow;
      ctx.fillRect(x, y - 14, T, 20);
      ctx.fillStyle = "#2a2522";
      roundRectPath(ctx, x + 2, y, T - 4, 9, 3);
      ctx.fill();
      ctx.fillStyle = el.body;
      ctx.fillRect(x + 6, y + 2, T - 12, 5);
      ctx.fillStyle = "#2a2522";
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 8 + k * 5, y + 1, 2, 7);
      if (g.warn) {
        // Burbujas cada vez más altas: avisa de que va a salir.
        for (let k = 0; k < 4; k++) {
          const phase = (t * 2.2 + k / 4 + g.c * 0.31) % 1;
          ctx.globalAlpha = 1 - phase;
          ctx.fillStyle = el.top;
          ctx.beginPath();
          ctx.arc(x + 8 + ((k * 7 + g.c * 5) % 16), y - phase * 22, 2 + (k % 2), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // El chorro: columna del líquido con bordes que tiemblan y espuma arriba.
  function drawGeyserJets(t) {
    for (const g of geysers) {
      const z = geyserRect(g);
      if (!z) continue;
      const el = ELEMENTS[g.type];
      const glow = ctx.createLinearGradient(z.x - 10, 0, z.x + z.w + 10, 0);
      glow.addColorStop(0, `rgba(${el.glow},0)`);
      glow.addColorStop(0.5, `rgba(${el.glow},0.3)`);
      glow.addColorStop(1, `rgba(${el.glow},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(z.x - 10, z.y, z.w + 20, z.h);
      ctx.beginPath();
      ctx.moveTo(z.x + 5, z.y + z.h);
      for (let yy = z.y + z.h; yy > z.y; yy -= 6) ctx.lineTo(z.x + 5 + Math.sin(yy * 0.15 + t * 14) * 2, yy);
      for (let yy = z.y; yy <= z.y + z.h; yy += 6) ctx.lineTo(z.x + z.w - 5 + Math.sin(yy * 0.13 - t * 12) * 2, yy);
      ctx.closePath();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = el.body;
      ctx.fill();
      ctx.globalAlpha = 1;
      // Vetas que suben
      ctx.strokeStyle = el.top;
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const phase = (t * 2.5 + k / 4) % 1;
        const sy = z.y + z.h - phase * z.h;
        ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.moveTo(z.x + 10 + k * 4, sy);
        ctx.lineTo(z.x + 10 + k * 4, Math.max(z.y, sy - 12));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // Espuma arriba
      ctx.fillStyle = el.top;
      for (let k = 0; k < 5; k++) {
        const a = t * 8 + k * 1.3;
        ctx.beginPath();
        ctx.arc(z.x + 4 + k * 6, z.y + 2 + Math.sin(a) * 3, 4 + Math.sin(a * 1.7) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Nube: bolas blancas esponjosas que se mecen un poco.
  function drawClouds(t) {
    for (const { c, r } of clouds) {
      const x = c * T;
      const y = r * T;
      const bob = Math.sin(t * 1.5 + c * 0.7) * 1.2;
      ctx.fillStyle = "rgba(30,60,110,0.22)";
      ctx.beginPath();
      ctx.ellipse(x + 16, y + 21 + bob, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.96)";
      for (const [dx, dy, rad] of [[6, 10, 8], [16, 6, 10], [26, 10, 8], [16, 13, 9]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy + bob, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(200,220,240,0.7)";
      ctx.fillRect(x + 2, y + 16 + bob, T - 4, 3);
    }
  }

  // Nubarrones: nubes oscuras; cuando van a llover gotean y, lloviendo, la cortina de agua cae
  // hasta la primera casilla sólida.
  function drawStormClouds(t) {
    for (const { c, r } of stormClouds) {
      const x = c * T;
      const y = r * T;
      if (rain?.pouring) {
        const bottom = rainBottom(c, r) * T;
        ctx.fillStyle = "rgba(120,170,230,0.18)";
        ctx.fillRect(x + 4, y + T, T - 8, bottom - y - T);
        ctx.strokeStyle = "rgba(170,210,255,0.75)";
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) {
          const dx = 6 + k * 7;
          const off = ((t * 520 + k * 37 + c * 13) % 40);
          for (let yy = y + T + off - 40; yy < bottom; yy += 40) {
            const y0 = Math.max(y + T, yy);
            const y1 = Math.min(bottom, yy + 14);
            if (y1 <= y0) continue;
            ctx.beginPath();
            ctx.moveTo(x + dx, y0);
            ctx.lineTo(x + dx - 2, y1);
            ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(200,225,255,0.6)";
        ctx.fillRect(x + 4, bottom - 2, T - 8, 2);
      } else if (rain?.warn) {
        ctx.fillStyle = "rgba(170,210,255,0.8)";
        for (let k = 0; k < 2; k++) {
          const drop = ((t * 90 + k * 23 + c * 11) % 30);
          ctx.fillRect(x + 9 + k * 12, y + T + drop, 2, 5);
        }
      }
      const bob = Math.sin(t * 1.2 + c * 0.9) * 1;
      ctx.fillStyle = "#4b5161";
      for (const [dx, dy, rad] of [[6, 14, 9], [16, 9, 12], [26, 14, 9], [16, 18, 10]]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy + bob, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.beginPath();
      ctx.arc(x + 14, y + 7 + bob, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Trueno: chispas en el metal mientras avisa; al caer, el metal brilla y salta la corriente.
  function drawThunder(t) {
    if (!thunder || !(thunder.warn || thunder.zapping)) return;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] !== METAL_TILE) continue;
        const x = c * T;
        const y = r * T;
        if (thunder.zapping) {
          ctx.fillStyle = `rgba(150,220,255,${0.45 + 0.25 * Math.sin(t * 40 + c)})`;
          ctx.fillRect(x, y, T, T);
          ctx.strokeStyle = "#f2fbff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y + 2);
          for (let k = 1; k <= 4; k++) ctx.lineTo(x + k * 8, y + 2 - (((k + c + Math.floor(t * 20)) % 2) ? 6 : 0));
          ctx.stroke();
        } else if ((Math.floor(t * 12) + c * 3 + r) % 7 === 0) {
          ctx.fillStyle = "#bfeaff";
          ctx.fillRect(x + ((c * 11 + Math.floor(t * 30)) % 26), y - 3, 3, 3);
        }
      }
    }
    // Destello del cielo al caer el trueno.
    const since = thunder.t % (thunder.cfg.calm + thunder.cfg.zap) - thunder.cfg.calm;
    if (thunder.zapping && since < 8) {
      ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - since / 8)})`;
      ctx.fillRect(0, 0, LW, LH);
    }
    if (thunder.warn) text("⚡ Viene un trueno: ¡fuera del metal! ⚡", LW / 2, T * 3, 18, "rgba(255,255,255,0.85)");
  }

  // Ráfaga: rayas blancas que cruzan el nivel (tenues mientras avisa) y una flecha arriba.
  function drawGust(t) {
    if (!gust || !(gust.warn || gust.blowing)) return;
    const a = gust.blowing ? 0.55 : 0.15 + 0.1 * Math.sin(t * 12);
    ctx.strokeStyle = `rgba(255,255,255,${a})`;
    ctx.lineWidth = gust.blowing ? 3 : 2;
    for (let k = 0; k < 18; k++) {
      const y = ((k * 97) % (LH - 64)) + 40;
      const len = 40 + ((k * 37) % 50);
      const speed = gust.blowing ? 14 : 4;
      const x = ((((t * 60 * speed + k * 211) % (LW + 200)) + LW + 200) % (LW + 200)) - 100;
      const xx = gust.dir > 0 ? x : LW - x;
      ctx.beginPath();
      ctx.moveTo(xx, y);
      ctx.lineTo(xx - gust.dir * len, y);
      ctx.stroke();
    }
    const label = `${gust.dir > 0 ? "≫" : "≪"} ${gust.blowing ? "¡Ráfaga!" : "Viene una ráfaga"} ${gust.dir > 0 ? "≫" : "≪"}`;
    text(label, LW / 2, storm ? T * 6 : T * 3, 18, gust.blowing ? "#ffffff" : "rgba(255,255,255,0.85)");
  }

  function drawFans(t) {
    for (const f of fans) {
      const x = f.c * T;
      const bottom = (f.r + 1) * T;

      // Corriente de aire
      if (f.on && f.top !== null) {
        const top = f.top * T;
        const height = bottom - 8 - top;
        const grad = ctx.createLinearGradient(0, top, 0, bottom);
        grad.addColorStop(0, "rgba(220,240,255,0)");
        grad.addColorStop(1, "rgba(220,240,255,0.14)");
        ctx.fillStyle = grad;
        ctx.fillRect(x + 4, top, T - 8, height);
        ctx.strokeStyle = "#e8f6ff";
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 7; k++) {
          const phase = (t * 1.4 + k / 7 + f.c * 0.13) % 1;
          const sy = bottom - 8 - phase * height;
          const sx = x + 7 + ((k * 37 + f.c * 11) % 18);
          ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy - 10);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Carcasa y aspas (vistas de lado: se estrechan al girar)
      ctx.fillStyle = "#2f3440";
      roundRectPath(ctx, x + 2, bottom - 9, T - 4, 9, 3);
      ctx.fill();
      const spin = f.on ? t * 18 : 0.6;
      ctx.fillStyle = "#aab3c4";
      for (let i = 0; i < 3; i++) {
        const a = spin + (i * Math.PI * 2) / 3;
        const bx = x + T / 2 + Math.cos(a) * 9;
        const bw = Math.abs(Math.sin(a)) * 5 + 1;
        ctx.fillRect(bx - bw / 2, bottom - 8, bw, 3);
      }
      ctx.fillStyle = f.mech ? f.mech.color : "#6d7688";
      ctx.fillRect(x + 5, bottom - 4, T - 10, 2);
    }
  }

  function drawMechs(t) {
    for (const m of mechs) {
      // Botones y palancas
      for (const tr of m.triggers) {
        const cx = tr.c * T + T / 2;
        const bottom = (tr.r + 1) * T;
        if (m.def.trigger === "lever") {
          ctx.fillStyle = "#3b3022";
          ctx.beginPath();
          ctx.arc(cx, bottom, 10, Math.PI, 0);
          ctx.fill();
          const ex = cx + Math.sin(tr.angle) * 20;
          const ey = bottom - 4 - Math.cos(tr.angle) * 20;
          ctx.strokeStyle = "#d8ccb0";
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx, bottom - 4);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.save();
          if (m.active) {
            ctx.shadowColor = m.color;
            ctx.shadowBlur = 12;
          }
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(ex, ey, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = "#2a2218";
          ctx.fillRect(tr.c * T + 3, bottom - 4, T - 6, 4);
          const h = tr.pressed ? 2 : 5;
          ctx.save();
          if (tr.pressed) {
            ctx.shadowColor = m.color;
            ctx.shadowBlur = 14;
          }
          ctx.fillStyle = m.color;
          roundRectPath(ctx, tr.c * T + 6, bottom - 4 - h, T - 12, h + 1, 2);
          ctx.fill();
          ctx.restore();
          if (m.need > 1) {
            text(`${m.pressedCount}/${m.need}`, cx, bottom - 18, 11, m.active ? "#ffffff" : m.color);
          }
        }
      }

      if (m.def.kind === "belt") {
        drawBelt(m, t);
        continue;
      }
      if (m.def.kind === "crusher") {
        drawCrusher(m, t);
        continue;
      }
      // Plataformas / compuertas
      for (const cell of m.cells) {
        const x = cell.c * T + m.ox;
        const y = cell.r * T + m.oy;
        ctx.fillStyle = "#3c4150";
        ctx.fillRect(x, y, T, T);
        ctx.fillStyle = "#565d70";
        ctx.fillRect(x, y, T, 3);
        ctx.fillStyle = "#2a2e38";
        ctx.fillRect(x, y + T - 3, T, 3);
        ctx.fillStyle = m.color;
        ctx.fillRect(x + 3, y + 5, T - 6, 3);
        ctx.save();
        ctx.globalAlpha = m.active ? 1 : 0.45;
        if (m.active) {
          ctx.shadowColor = m.color;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(x + T / 2, y + T / 2 + 3, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Cinta: banda de goma con flechas que avanzan en su sentido y rodillos en los extremos.
  function drawBelt(m, t) {
    const dir = beltDir(m);
    const cells = new Set(m.cells.map((c) => `${c.c},${c.r}`));
    for (const cell of m.cells) {
      const x = cell.c * T;
      const y = cell.r * T;
      ctx.fillStyle = "#2b2a30";
      ctx.fillRect(x, y, T, T);
      ctx.fillStyle = "#1a191e";
      ctx.fillRect(x, y + 3, T, 10);
      // Flechas que se mueven
      ctx.strokeStyle = m.triggers.length ? m.color : "#d8c27a";
      ctx.lineWidth = 2.5;
      const shift = (((t * BELT_SPEED * 60) % 16) + 16) % 16;
      for (let k = -1; k < 3; k++) {
        const ax = x + k * 16 + (dir > 0 ? shift : 16 - shift);
        if (ax < x - 2 || ax > x + T - 4) continue;
        ctx.beginPath();
        ctx.moveTo(ax - dir * 3, y + 4);
        ctx.lineTo(ax + dir * 3, y + 8);
        ctx.lineTo(ax - dir * 3, y + 12);
        ctx.stroke();
      }
      ctx.fillStyle = "#4a4852";
      ctx.fillRect(x, y, T, 3);
      // Rodillos
      ctx.fillStyle = "#56545e";
      for (const rx of [x + 8, x + 24]) {
        ctx.beginPath();
        ctx.arc(rx, y + 22, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#2b2a30";
      for (const rx of [x + 8, x + 24]) ctx.fillRect(rx - 1 + Math.cos(t * 6 * dir) * 2, y + 21 + Math.sin(t * 6 * dir) * 2, 2, 2);
      if (!cells.has(`${cell.c - 1},${cell.r}`)) {
        ctx.fillStyle = "#111014";
        ctx.fillRect(x, y, 2, T);
      }
      if (!cells.has(`${cell.c + 1},${cell.r}`)) {
        ctx.fillStyle = "#111014";
        ctx.fillRect(x + T - 2, y, 2, T);
      }
    }
  }

  // Prensa: bloque de hierro con franjas de peligro abajo, colgado de un vástago. Tiembla antes de caer.
  function drawCrusher(m, t) {
    const jitter = m.phase === "warn" ? Math.sin(t * 70) * 1.5 : 0;
    const top = Math.min(...m.cells.map((c) => c.r)) * T;
    const cols = [...new Set(m.cells.map((c) => c.c))];
    // Vástagos desde donde descansa
    for (const c of cols) {
      if (m.oy <= 0) break;
      ctx.fillStyle = "#6b6b76";
      ctx.fillRect(c * T + T / 2 - 4 + jitter, top, 8, m.oy);
      ctx.fillStyle = "#9a9aa6";
      ctx.fillRect(c * T + T / 2 - 4 + jitter, top, 2, m.oy);
    }
    for (const cell of m.cells) {
      const x = cell.c * T + m.ox + jitter;
      const y = cell.r * T + m.oy;
      ctx.fillStyle = "#4a4a55";
      ctx.fillRect(x, y, T, T);
      ctx.fillStyle = "#6b6b76";
      ctx.fillRect(x, y, T, 4);
      // Franjas de peligro
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y + T - 9, T, 9);
      ctx.clip();
      ctx.fillStyle = "#1a150f";
      ctx.fillRect(x, y + T - 9, T, 9);
      ctx.fillStyle = m.phase === "warn" && m.t % 10 < 5 ? "#ff6b4d" : "#ffd166";
      for (let k = -2; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(x + k * 12, y + T);
        ctx.lineTo(x + k * 12 + 6, y + T);
        ctx.lineTo(x + k * 12 + 15, y + T - 9);
        ctx.lineTo(x + k * 12 + 9, y + T - 9);
        ctx.fill();
      }
      ctx.restore();
      // Remaches
      ctx.fillStyle = "#8a8a96";
      for (const [bx, by] of [[5, 8], [T - 7, 8], [5, T - 14], [T - 7, T - 14]]) ctx.fillRect(x + bx, y + by, 3, 3);
      if (m.broken) {
        // Rota: grietas y sin color.
        ctx.fillStyle = "rgba(20,18,24,0.55)";
        ctx.fillRect(x, y, T, T);
        ctx.strokeStyle = "#1a191e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 4);
        ctx.lineTo(x + 14, y + 14);
        ctx.lineTo(x + 10, y + 24);
        ctx.moveTo(x + 22, y + 6);
        ctx.lineTo(x + 18, y + 16);
        ctx.stroke();
      }
      if (m.triggers.length) {
        ctx.fillStyle = m.color;
        ctx.fillRect(x + T / 2 - 3, y + 8, 6, 6);
      }
    }
  }

  function drawDoor(door, p) {
    const ch = p.ch;
    const x = door.c * T + 2;
    const w = T - 4;
    const floorY = (door.r + 1) * T;
    const top = floorY - 48;

    ctx.save();
    ctx.fillStyle = "#3b3022";
    ctx.beginPath();
    ctx.moveTo(x, floorY);
    ctx.lineTo(x, top + w / 2);
    ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, floorY);
    ctx.closePath();
    ctx.fill();

    const ix = x + 4;
    const iw = w - 8;
    ctx.beginPath();
    ctx.moveTo(ix, floorY);
    ctx.lineTo(ix, top + w / 2);
    ctx.arc(ix + iw / 2, top + w / 2, iw / 2, Math.PI, 0);
    ctx.lineTo(ix + iw, floorY);
    ctx.closePath();
    if (p.inDoor) {
      ctx.shadowColor = ch.color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = ch.color;
    } else {
      ctx.fillStyle = ch.dark;
    }
    ctx.fill();
    ctx.restore();

    drawIcon(ch.immune, x + w / 2, top + 16, 6);
  }

  function drawGems(t) {
    for (const g of gems) {
      if (g.taken) continue;
      const color = ELEMENTS[g.type].gem;
      const cx = g.c * T + T / 2;
      const cy = g.r * T + T / 2 + Math.sin(t * 3 + g.c) * 2;
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;
      gemPath(cx, cy, 8);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 3, cy - 2);
      ctx.lineTo(cx - 3, cy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Barril: duelas de madera con aros y una franja del color de lo que lleva dentro.
  function drawBarrel(b, t) {
    const { x, y, w, h } = b;
    const el = ELEMENTS[b.fill];
    ctx.fillStyle = "#8a5a2b";
    roundRectPath(ctx, x + 1, y, w - 2, h, 7);
    ctx.fill();
    ctx.fillStyle = el.body;
    ctx.fillRect(x + 3, y + h / 2 - 5, w - 6, 10);
    ctx.fillStyle = el.top;
    ctx.globalAlpha = 0.5 + Math.sin(t * 4 + x) * 0.3;
    ctx.fillRect(x + 6, y + h / 2 - 3, w - 12, 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#3d3d46";
    ctx.fillRect(x + 1, y + 4, w - 2, 3);
    ctx.fillRect(x + 1, y + h - 7, w - 2, 3);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(x + 6, y + 2, 2, h - 4);
  }

  function drawBoxes(t) {
    for (const b of boxes) {
      if (b.fill) {
        drawBarrel(b, t);
        continue;
      }
      const { x, y, w, h } = b;
      ctx.fillStyle = "#9a6a35";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#5e3d1a";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 3);
      ctx.lineTo(x + w - 3, y + h - 3);
      ctx.moveTo(x + w - 3, y + 3);
      ctx.lineTo(x + 3, y + h - 3);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(x + 3, y + 3, w - 6, 2);
    }
  }

  // ---------------------------------------------------------------------------
  // Dibujo: personajes
  // ---------------------------------------------------------------------------
  function drawPlayer(p, t) {
    const { x, y, w, h, ch } = p;
    const cx = x + w / 2;
    const moving = p.onGround && Math.abs(p.vx) > 0.4;
    const bob = moving ? Math.abs(Math.sin(p.anim)) * 1.5 : 0;
    const look = p.facing * 2;

    ctx.save();
    // Parpadea mientras es invencible tras un golpe.
    if (p.hurt && Math.floor(p.hurt / 5) % 2) ctx.globalAlpha = 0.3;

    // Pies
    const stride = moving ? Math.sin(p.anim) * 3 : 0;
    ctx.fillStyle = ch.dark;
    ctx.fillRect(x + 3 + stride, y + h - 5, 7, 5);
    ctx.fillRect(x + w - 10 - stride, y + h - 5, 7, 5);

    ctx.translate(0, -bob);

    // Encima de la cabeza (detrás del cuerpo): la llamita de Chispa o la ola de Gota.
    if (ch.immune === "fire") {
      // Dos lenguas de fuego que bailan sobre la brasa
      for (const [dx, k] of [[-3, 0], [4, 1.7]]) {
        const fh = 8 + Math.sin(t * 16 + k) * 2.5 - k;
        ctx.fillStyle = "#ff8a1a";
        ctx.beginPath();
        ctx.moveTo(cx + dx - 5, y + 8);
        ctx.quadraticCurveTo(cx + dx - 4, y + 3 - fh * 0.3, cx + dx - look * 0.8 + Math.sin(t * 9 + k) * 1.5, y + 4 - fh);
        ctx.quadraticCurveTo(cx + dx + 4, y + 3 - fh * 0.3, cx + dx + 5, y + 8);
        ctx.fill();
      }
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.moveTo(cx - 3, y + 8);
      ctx.quadraticCurveTo(cx - look * 0.5, y - 2 + Math.sin(t * 22), cx + 3, y + 8);
      ctx.fill();
    } else if (ch.immune === "water") {
      // Una ola que se riza hacia donde mira
      ctx.fillStyle = "#7cc8ff";
      ctx.beginPath();
      ctx.moveTo(cx - 9, y + 9);
      ctx.quadraticCurveTo(cx - 6 * p.facing, y - 6, cx + 7 * p.facing, y - 3 + Math.sin(t * 4) * 1.5);
      ctx.quadraticCurveTo(cx + 2 * p.facing, y + 1, cx + 9, y + 9);
      ctx.fill();
      ctx.fillStyle = "#e8f8ff";
      ctx.beginPath();
      ctx.arc(cx + 6 * p.facing, y - 2 + Math.sin(t * 4) * 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#b8ff6a";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx + 1, y + 2, 4, Math.PI * 0.8, Math.PI * 2.5);
      ctx.stroke();
      // Burbujas que salen de la cabeza
      const phase = (t * 0.9) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.strokeStyle = "#d9ff7a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx + 8 - phase * 2, y - 2 - phase * 14, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Cuerpo
    ctx.shadowColor = ch.color;
    ctx.shadowBlur = 14;
    if (ch.immune === "fire") {
      // Chispa: una brasa redonda de carbón con grietas incandescentes
      ctx.fillStyle = "#4a2618";
      roundRectPath(ctx, x, y + 5, w, h - 9, 11);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(255,${120 + Math.sin(t * 5) * 40},30,0.95)`;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath(); // grietas en los bordes, lejos de los ojos
      ctx.moveTo(x + 1.5, y + 19);
      ctx.lineTo(x + 4, y + 21);
      ctx.lineTo(x + 3, y + 24);
      ctx.moveTo(x + w - 1.5, y + 9);
      ctx.lineTo(x + w - 4, y + 11);
      ctx.moveTo(x + w / 2 + 4, y + h - 5);
      ctx.lineTo(x + w / 2 + 7, y + h - 8);
      ctx.stroke();
      ctx.lineCap = "butt";
    } else if (ch.immune === "water") {
      // Gota: cuerpo de agua, más ancho abajo, con burbujas dentro
      ctx.fillStyle = ch.color;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 7);
      ctx.quadraticCurveTo(x + w / 2, y + 2, x + w - 4, y + 7);
      ctx.quadraticCurveTo(x + w + 1, y + h - 8, x + w - 3, y + h - 4);
      ctx.lineTo(x + 3, y + h - 4);
      ctx.quadraticCurveTo(x - 1, y + h - 8, x + 4, y + 7);
      ctx.fill();
      ctx.shadowBlur = 0;
      const phase = (t * 0.7) % 1;
      ctx.fillStyle = "rgba(232,248,255,0.55)";
      ctx.beginPath();
      ctx.arc(x + 6, y + h - 7 - phase * 12, 1.6, 0, Math.PI * 2);
      ctx.arc(x + w - 6, y + h - 5 - ((phase + 0.5) % 1) * 12, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = ch.color;
      roundRectPath(ctx, x, y + 6, w, h - 10, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    roundRectPath(ctx, x + 4, y + 8, w - 8, 5, 2.5);
    ctx.fill();

    // Ojos
    const eyeY = y + 15;
    for (const side of [-1, 1]) {
      const ex = cx + side * 5 + look;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 3.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1410";
      ctx.beginPath();
      ctx.arc(ex + look * 0.6, eyeY + 0.5, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boca (Acidito lleva chupete)
    if (ch.immune === "acid") {
      ctx.fillStyle = "#ff8fc7";
      ctx.beginPath();
      ctx.ellipse(cx + look, y + 22, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffd1e8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx + look, y + 23.5, 2.2, 0, Math.PI);
      ctx.stroke();
    } else {
      ctx.strokeStyle = ch.immune === "fire" ? "#ffb347" : ch.dark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx + look, y + 19.5, 3, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawParticles() {
    for (const q of particles) {
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------------------
  // Dibujo: interfaz
  // ---------------------------------------------------------------------------
  function gemCount() {
    return { taken: gems.filter((g) => g.taken).length, total: gems.length };
  }

  function drawHud() {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, W, T);
    if (battle) {
      drawBattleHud();
      return;
    }
    const roomLabel = level.base ? ` · Sala ${roomIndex + 1}/${level.rooms}` : "";
    text(testLevel ? `Prueba · ${level.name}` : `Nivel ${levelNumber(levelIndex)} · ${level.name}${roomLabel}`, 12, T / 2, 15, "#f3e6c8", "left");
    text(formatTime(levelFrames), W / 2 - 40, T / 2, 16, "#f3e6c8");
    const best = testLevel ? null : recordOf(levelIndex);
    if (best?.done) text(`récord ${formatTime(best.bestFrames)}`, W / 2 - 66, T / 2, 13, "#9c8d70", "right", "normal");
    if (gems.length) {
      const { taken, total } = gemCount();
      ctx.fillStyle = "#ffe08a";
      gemPath(W / 2 + 18, T / 2, 7);
      ctx.fill();
      text(`${taken}/${total}`, W / 2 + 30, T / 2, 15, "#f3e6c8", "left");
    }

    // Por personaje, de derecha a izquierda: inventario, corazones e icono (✓ si ya está en su puerta).
    let x = W - 14;
    for (const p of [...players].reverse()) {
      // Un objeto del inventario con su cantidad si hay más de uno.
      const slot = (count, draw, w) => {
        if (!count) return;
        if (count > 1) {
          text(`×${count}`, x, T / 2, 12, "#ffd76a", "right");
          x -= 16;
        }
        draw(x - w / 2);
        x -= w + 4;
      };
      slot(p.inv.weapon ? 1 : 0, (cx) => drawOrb(cx, T / 2, 6, 0, p.ch.immune), 14);
      slot(p.inv.boots ? 1 : 0, (cx) => drawBootsIcon(cx + 2, T / 2, 6), 16);
      slot(p.inv.shield, (cx) => drawShieldIcon(cx, T / 2, 7), 14);
      slot(p.inv.bombs, (cx) => drawBombIcon(cx, T / 2, 6, tick / 60), 14);
      slot(p.inv.keys, (cx) => drawKeyIcon(cx, T / 2, 7), 16);
      slot(p.inv.lantern ? 1 : 0, (cx) => drawLanternIcon(cx, T / 2, 7, tick / 60), 14);
      for (let i = MAX_HEARTS - 1; i >= 0; i--) {
        ctx.fillStyle = i < p.hearts ? "#ff4d6d" : "rgba(255,255,255,0.15)";
        heartPath(x - 6, T / 2, 6);
        ctx.fill();
        x -= 15;
      }
      drawIcon(p.ch.immune, x - 8, T / 2, 7);
      if (p.inDoor) text("✓", x - 20, T / 2, 14, "#9dff8a", "right");
      x -= p.inDoor ? 40 : 28;
    }
    if (save.muted) text("🔇", x - 4, T / 2, 14, "#f3e6c8", "right");
  }

  // Cartel bajo el marcador (la pista del nivel o un aviso).
  function banner(str, alpha, y, color) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `bold 16px ${FONT}`;
    const w = ctx.measureText(str).width + 32;
    ctx.fillStyle = "rgba(10,8,5,0.8)";
    roundRectPath(ctx, W / 2 - w / 2, y, w, 34, 10);
    ctx.fill();
    text(str, W / 2, y + 17, 16, color);
    ctx.restore();
  }

  function drawHint() {
    if (!level.hint || levelFrames > HINT_FRAMES || state !== "playing") return false;
    banner(level.hint, Math.min(1, (HINT_FRAMES - levelFrames) / 60, levelFrames / 20), T + 10, "#ffe9b8");
    return true;
  }

  function drawToast(below) {
    if (!toast || state !== "playing") return;
    banner(toast.text, Math.min(1, toast.frames / 40, (TOAST_FRAMES - toast.frames) / 10), T + (below ? 52 : 10), "#ffe08a");
  }

  // Cartel de novedades: una cinta dorada que late suavemente, centrada en y.
  function drawNews(t, y, items = NEWS) {
    if (!items.length) return;
    const msg = `★ ${items.join("   ·   ")}`;
    ctx.font = `bold 15px ${FONT}`;
    const w = Math.min(W - 24, ctx.measureText(msg).width + 36);
    ctx.save();
    ctx.shadowColor = "#ffb347";
    ctx.shadowBlur = 10 + Math.sin(t * 3) * 6;
    ctx.fillStyle = "#3b2a10";
    roundRectPath(ctx, W / 2 - w / 2, y - 15, w, 30, 15);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = 2;
    roundRectPath(ctx, W / 2 - w / 2, y - 15, w, 30, 15);
    ctx.stroke();
    text(msg, W / 2, y, 15, "#ffe08a");
  }

  function dim(alpha) {
    ctx.fillStyle = `rgba(10,8,5,${alpha})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Menú principal: temporada arriba, opciones en el centro, los tres a un lado y, al otro, los
  // mundos de la temporada marcada con lo que lleva cada uno.
  function drawTitle(t) {
    dim(0.82);
    // En red, el anfitrión ve en el letrero que le toca elegir (si no, parece que no pasa nada).
    drawNews(t, 24, net.active && net.host ? ["¡Están los tres! Tú eliges: temporada con ← → y ENTER para jugar"] : NEWS);
    text(GAME_TITLE, W / 2, 70, 44, "#ffe9b8");
    text("Lleven a Chispa, Gota y Acidito a su puerta. Cada uno solo sobrevive a su elemento.", W / 2, 108, 17, "#d9c9a6", "center", "normal");

    // Temporadas: la marcada parpadea; las cerradas dicen cómo abrirlas.
    const pulse = 0.6 + Math.sin(t * 4) * 0.4;
    SEASONS.forEach((s, i) => {
      const r = seasonButtonRect(i);
      const selected = i === titleIndex;
      const open = isSeasonUnlocked(i);
      ctx.fillStyle = selected ? "rgba(255,233,184,0.16)" : "rgba(255,255,255,0.05)";
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = selected ? `rgba(255,224,138,${pulse})` : "#3b3022";
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
      if (selected && SEASONS.length > 1) {
        text("◀", r.x - 16, r.y + r.h / 2, 16, "#ffe08a");
        text("▶", r.x + r.w + 16, r.y + r.h / 2, 16, "#ffe08a");
      }
      const color = open ? (selected ? "#ffe9b8" : "#d9c9a6") : "#7a6d55";
      text(`${s.name} · ${s.subtitle}`, r.x + r.w / 2, r.y + 20, 17, color);
      if (open) {
        const done = s.levels.filter((lv, k) => recordIn(s, k)?.done).length;
        const total = s.levels.length;
        // "3 / 5 niveles · ★ 7 / 15", con la estrella dibujada.
        const left = `${done} / ${total} ${total === 1 ? "nivel" : "niveles"} · `;
        const right = `${starCount(s)} / ${total * 3}`;
        ctx.font = `normal 13px ${FONT}`;
        const lw = ctx.measureText(left).width;
        const x0 = r.x + r.w / 2 - (lw + 19 + ctx.measureText(right).width) / 2;
        text(left, x0, r.y + 42, 13, "#9c8d70", "left", "normal");
        drawStar(x0 + lw + 9, r.y + 41, 6, true);
        text(right, x0 + lw + 19, r.y + 42, 13, "#9c8d70", "left", "normal");
      } else {
        const prev = SEASONS[i - 1];
        const why = `Termina «${prev.levels[prev.levels.length - 1].name}» para abrirla`;
        ctx.save();
        ctx.translate(r.x + r.w / 2 - 118, r.y + 43);
        ctx.scale(0.55, 0.55);
        drawPadlock(0, 0, "#7a6d55");
        ctx.restore();
        text(why, r.x + r.w / 2 + 8, r.y + 42, 13, "#7a6d55", "center", "normal");
      }
    });

    // Opciones
    const items = mainItems();
    items.forEach((item, i) => {
      const r = mainItemRect(i);
      const selected = i === mainIndex;
      const main = item[0] === "play";
      ctx.fillStyle = selected ? (main ? "rgba(255,224,138,0.3)" : "rgba(255,233,184,0.16)") : main ? "rgba(255,224,138,0.1)" : "rgba(255,255,255,0.05)";
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = "#ffe08a";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      const locked = main && !isSeasonUnlocked(titleIndex);
      text(locked ? `${mainLabel(item)} (temporada cerrada)` : mainLabel(item), W / 2, r.y + r.h / 2, main ? 19 : 17, locked ? "#7a6d55" : selected ? "#ffe9b8" : "#d9c9a6", "center", main ? "bold" : "normal");
    });
    const last = mainItemRect(items.length - 1);

    // A la izquierda, los tres; a la derecha, los mundos de la temporada marcada.
    const menuLeft = mainItemRect(0).x;
    const menuRight = menuLeft + mainItemRect(0).w;
    const midY = (mainItemRect(0).y + last.y + last.h) / 2;
    const side = Math.min(160, (menuLeft - 40) / 2);
    if (side > 90) {
      CHARACTERS.forEach((ch, i) => {
        ctx.save();
        ctx.translate(menuLeft - side - 30 + (i - 1) * 58, midY + 10 + Math.sin(t * 2 + i * 1.7) * 3);
        ctx.scale(1.9, 1.9);
        drawPlayer({ ch, x: -PW / 2, y: -PH / 2, w: PW, h: PH, vx: 0, onGround: true, anim: 0, facing: i === 0 ? 1 : i === 2 ? -1 : 1 }, t);
        ctx.restore();
        text(ch.name, menuLeft - side - 30 + (i - 1) * 58, midY + 50, 13, ch.color);
      });
      const s = SEASONS[titleIndex];
      const x = menuRight + 30;
      if (isSeasonUnlocked(titleIndex) && s.worlds.length > 1) {
        text("Mundos", x, mainItemRect(0).y + 10, 14, "#9c8d70", "left");
        s.worlds.forEach((w, wi) => {
          const idx = s.where.map((wh, k) => (wh.world === wi ? k : -1)).filter((k) => k >= 0);
          const done = idx.filter((k) => recordIn(s, k)?.done).length;
          const y = mainItemRect(0).y + 36 + wi * 26;
          const color = done === idx.length ? "#bfe8a8" : done ? "#ffe9b8" : "#9c8d70";
          text(`${wi + 1}. ${w.name}`, x, y, 14, color, "left", "normal");
          text(`${done}/${idx.length}`, x + Math.min(side * 2 + 40, 300), y, 13, color, "right", "normal");
        });
      }
    }

    const hint = SEASONS.length > 1 ? "← →: temporada · ↑ ↓: elegir · ENTER: aceptar" : "↑ ↓: elegir · ENTER: aceptar";
    text(`${hint} · M: sonido`, W / 2, Math.min(H - 16, last.y + last.h + 26), 14, "#9c8d70", "center", "normal");
    if (net.notice) text(net.notice, W / 2, Math.min(H - 36, last.y + last.h + 6) - 2, 15, "#f0a58f", "center", "normal");
  }

  // «Cómo se juega»: una tarjeta por personaje y las teclas de siempre.
  function drawHelp(t) {
    dim(0.88);
    text("Cómo se juega", W / 2, 46, 34, "#ffe9b8");
    text("Lleven a cada uno a su puerta. Cada uno solo sobrevive a su elemento: los charcos de los otros dos lo matan.", W / 2, 84, 16, "#d9c9a6", "center", "normal");
    const cardW = Math.min(260, (W - 120) / 3);
    const cardH = 292;
    const gap = 30;
    const startX = W / 2 - (cardW * 3 + gap * 2) / 2;
    CHARACTERS.forEach((ch, i) => {
      const x = startX + i * (cardW + gap);
      const y = 108;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      roundRectPath(ctx, x, y, cardW, cardH, 14);
      ctx.fill();
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.translate(x + cardW / 2, y + 70);
      ctx.scale(2.4, 2.4);
      drawPlayer({ ch, x: -PW / 2, y: -PH / 2, w: PW, h: PH, vx: 0, onGround: true, anim: 0, facing: 1 }, t);
      ctx.restore();
      const others = CHARACTERS.filter((o) => o !== ch).map((o) => ELEMENTS[o.immune].label);
      text(ch.name, x + cardW / 2, y + 140, 24, ch.color);
      text(ch.keyLabel, x + cardW / 2, y + 180, 22, "#ffffff");
      text(`Sobrevive a: ${ELEMENTS[ch.immune].label}`, x + cardW / 2, y + 218, 15, "#bfe8a8", "center", "normal");
      text(`Muere con: ${others.join(" y ")}`, x + cardW / 2, y + 242, 15, "#f0a58f", "center", "normal");
      text(`Poder: ${ch.power.toLowerCase()}`, x + cardW / 2, y + 266, 15, "#ffe08a", "center", "normal");
    });
    const lines = [
      "Estrellas de cada nivel: terminarlo, agarrar todas sus gemas y no perder ningún corazón.",
      "R: reintentar · ESC o P: pausa · S ↓ K: disparar (con el orbe) · M: sonido",
      "Online, cada uno juega desde su PC con el juego de teclas que quiera.",
    ];
    lines.forEach((l, i) => text(l, W / 2, 432 + i * 26, 15, i === 1 ? "#ffffff" : "#d9c9a6", "center", "normal"));
    text("ENTER o ESC: volver", W / 2, Math.min(H - 20, 520), 14, "#9c8d70", "center", "normal");
  }

  // Total de gemas de un nivel sin tener que cargarlo.
  function levelGemTotal(i, s = season()) {
    return s.levels[i].map.join("").split("").filter((ch) => ch in GEM_BY_TILE).length;
  }

  function starPath(cx, cy, r) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 ? r * 0.45 : r;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  function drawStar(cx, cy, r, on) {
    starPath(cx, cy, r);
    ctx.fillStyle = on ? "#ffd84d" : "rgba(255,255,255,0.12)";
    ctx.fill();
    if (on) {
      ctx.strokeStyle = "#b8860b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function drawPadlock(cx, cy, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = color;
    roundRectPath(ctx, cx - 11, cy - 6, 22, 17, 3);
    ctx.fill();
  }

  // Parte un texto en dos líneas si no cabe en el ancho dado.
  function fitLines(str, maxW, size) {
    ctx.font = `bold ${size}px ${FONT}`;
    if (ctx.measureText(str).width <= maxW) return [str];
    const words = str.split(" ");
    let best = [str];
    let bestW = Infinity;
    for (let k = 1; k < words.length; k++) {
      const lines = [words.slice(0, k).join(" "), words.slice(k).join(" ")];
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width));
      if (w < bestW) {
        bestW = w;
        best = lines;
      }
    }
    return best;
  }

  function drawLevelMenu(t) {
    dim(0.78);
    const { world, start, n } = worldRange();
    const worlds = season().worlds.length;
    drawNews(tick / 60, 20);
    text(season().name, W / 2, 56, 34, "#ffe9b8");
    const sub = worlds > 1 ? `Mundo ${world + 1} de ${worlds} · ${season().worlds[world].name}` : season().subtitle;
    text(sub, W / 2, 90, 16, "#d9c9a6", "center", "normal");
    const eb = editorButtonRect();
    const hover = pointerIn(eb);
    ctx.fillStyle = hover ? "rgba(255,233,184,0.16)" : "rgba(255,255,255,0.06)";
    roundRectPath(ctx, eb.x, eb.y, eb.w, eb.h, 10);
    ctx.fill();
    ctx.strokeStyle = hover ? "#ffe08a" : "#6e5b3e";
    ctx.lineWidth = 2;
    ctx.stroke();
    text("✎ Editor de niveles (E)", eb.x + eb.w / 2, eb.y + eb.h / 2, 15, "#ffe9b8");

    let gemsTaken = 0;
    let gemsTotal = 0;
    seasonLevels().forEach((lv, i) => {
      gemsTaken += recordOf(i)?.bestGems || 0;
      gemsTotal += levelGemTotal(i);
    });
    seasonLevels().forEach((lv, i) => {
      if (i < start || i >= start + n) return; // solo el mundo marcado
      const rec = recordOf(i);
      const open = isUnlocked(i);
      const total = levelGemTotal(i);

      const selected = i === levelIndex;
      const r = levelCardRect(i - start);
      const y = r.y - (selected ? 6 : 0);
      const cx = r.x + r.w / 2;

      ctx.save();
      ctx.fillStyle = "#1a150f";
      if (selected) {
        ctx.shadowColor = "#ffe08a";
        ctx.shadowBlur = 18;
      }
      roundRectPath(ctx, r.x, y, r.w, r.h, 14);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = selected ? "rgba(255,233,184,0.13)" : "rgba(255,255,255,0.05)";
      ctx.fill();
      ctx.strokeStyle = selected ? "#ffe08a" : open ? "#6e5b3e" : "#3b3022";
      ctx.lineWidth = selected ? 3 : 2;
      roundRectPath(ctx, r.x, y, r.w, r.h, 14);
      ctx.stroke();

      const f = r.h / CARD_H; // las tarjetas bajas (muchos niveles) escalan su contenido
      const at = (dy) => y + Math.round(dy * f);
      text(levelNumber(i), cx, at(36), Math.round(38 * Math.max(f, 0.75)), open ? "#ffe9b8" : "#5a4f3e");
      const nameSize = f < 1 ? 13 : 15;
      const lines = fitLines(lv.name, r.w - 16, nameSize);
      lines.forEach((line, k) => text(line, cx, at(74) + k * (nameSize + 3) - ((lines.length - 1) * (nameSize + 3)) / 2, nameSize, open ? "#f3e6c8" : "#5a4f3e"));

      if (!open) {
        drawPadlock(cx, at(124), "#5a4f3e");
        text("Bloqueado", cx, at(152), 13, "#5a4f3e", "center", "normal");
        return;
      }
      if (rec?.done) {
        starsOf(season(), i).forEach((on, k) => drawStar(r.x + r.w - 40 + k * 13, y + 16, 6, on));
        ctx.fillStyle = rec.bestGems === total ? "#ffe08a" : "#bfae88";
        gemPath(cx - 24, at(116), 7);
        ctx.fill();
        text(`${rec.bestGems}/${total}`, cx - 12, at(116), 15, "#f3e6c8", "left");
        text(`Récord ${formatTime(rec.bestFrames)}`, cx, at(144), 14, "#d9c9a6", "center", "normal");
      } else {
        ctx.globalAlpha = selected ? 0.6 + Math.sin(t * 4) * 0.4 : 1;
        text("¡Nuevo!", cx, at(128), 16, "#ffe08a");
        ctx.globalAlpha = 1;
      }
    });

    const last = levelCardRect(n - 1);
    const footer = Math.min(H - 30, last.y + last.h + 50);
    ctx.fillStyle = "#ffe08a";
    gemPath(W / 2 - 112, footer - 30, 7);
    ctx.fill();
    text(`${gemsTaken} / ${gemsTotal} gemas`, W / 2 - 100, footer - 30, 16, "#f3e6c8", "left");
    drawStar(W / 2 + 92, footer - 30, 8, true);
    text(`${starCount(season())} / ${seasonLevels().length * 3}`, W / 2 + 104, footer - 30, 16, "#f3e6c8", "left");
    const keys = worlds > 1 ? "← →: elegir · ↑ ↓: mundo" : "← →: elegir";
    text(`${keys} · ENTER o clic: jugar · G: guardar progreso · ESC: volver`, W / 2, footer, 15, "#9c8d70", "center", "normal");
  }

  function drawPause() {
    dim(0.6);
    const bottom = pauseItemRect(pauseItems().length).y + 48;
    ctx.fillStyle = "#1a150f";
    roundRectPath(ctx, W / 2 - 190, H / 2 - 165, 380, bottom - (H / 2 - 165), 18);
    ctx.fill();
    ctx.strokeStyle = "#6e5b3e";
    ctx.lineWidth = 2;
    ctx.stroke();
    text("Pausa", W / 2, H / 2 - 120, 40, "#ffe9b8");
    drawNews(tick / 60, H / 2 - 200);
    pauseItems().forEach((item, i) => {
      const r = pauseItemRect(i);
      const selected = i === menuIndex;
      ctx.fillStyle = selected ? "rgba(255,233,184,0.16)" : "rgba(255,255,255,0.05)";
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = "#ffe08a";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      const label = item === "Sonido" ? `Sonido: ${save.muted ? "no" : "sí"}` : item;
      text(label, W / 2, r.y + r.h / 2, 18, selected ? "#ffe9b8" : "#d9c9a6");
    });
    text("↑ ↓: elegir · ENTER: aceptar · ESC: seguir jugando", W / 2, pauseItemRect(pauseItems().length).y + 24, 14, "#9c8d70", "center", "normal");
  }

  function drawDead() {
    dim(0.45);
    text(`💀 ${deathMessage}`, W / 2, H / 2 - 20, 34, "#ffffff");
    const where = checkpoint ? "Volviendo a la bandera" : "Reiniciando";
    text(`${where}... (R para reintentar ya)`, W / 2, H / 2 + 24, 17, "#d9c9a6", "center", "normal");
  }

  function drawWon(t) {
    if (battle?.over) {
      drawBattleWon(t);
      return;
    }
    dim(0.55);
    text("¡Nivel completado!", W / 2, H / 2 - 70, 44, "#ffe9b8");
    text(`Tiempo: ${formatTime(levelFrames)}`, W / 2, H / 2 - 20, 22, "#d9c9a6", "center", "normal");
    if (gems.length) {
      const { taken, total } = gemCount();
      text(`Gemas: ${taken} / ${total}`, W / 2, H / 2 + 10, 22, taken === total ? "#ffe08a" : "#d9c9a6", "center", "normal");
    }

    if (testLevel) {
      ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.4;
      text("ENTER: volver al editor", W / 2, H / 2 + 76, 22, "#ffffff");
      ctx.globalAlpha = 1;
      return;
    }
    // Las tres estrellas, con las nuevas latiendo.
    const stars = lastResult?.stars || [true, false, false];
    stars.forEach((on, k) => {
      const cx = W / 2 + (k - 1) * 150;
      const fresh = lastResult?.newStars?.[k];
      drawStar(cx, H / 2 + 50, fresh ? 18 + Math.sin(t * 6) * 3 : 16, on);
      const color = lastResult?.run?.[k] ? "#ffe9b8" : "#7a6d55";
      text(STAR_NAMES[k], cx, H / 2 + 78, 13, color, "center", fresh ? "bold" : "normal");
    });
    const isLast = levelIndex + 1 >= seasonLevels().length;
    const news = [];
    if (lastResult?.newStars?.some(Boolean)) news.push("¡Estrella nueva!");
    if (retries) news.push(`Vueltas a la bandera: ${retries}`);
    if (lastResult?.first && !isLast) news.push(`Desbloqueado: ${seasonLevels()[levelIndex + 1].name}`);
    if (lastResult?.newSeason) news.push(`¡Desbloqueada la ${lastResult.newSeason.name}!`);
    if (lastResult?.time) news.push("¡Nuevo récord de tiempo!");
    if (lastResult?.gems) news.push("¡Más gemas que nunca!");
    news.forEach((msg, i) => text(msg, W / 2, H / 2 + 110 + i * 24, 17, "#9dff8a"));

    const y = H / 2 + 120 + news.length * 24;
    if (net.active && !net.host) {
      text(`Esperando a ${net.names[0]} (anfitrión)…`, W / 2, y + 16, 20, "#d9c9a6", "center", "normal");
      return;
    }
    ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.4;
    text(`ENTER: ${isLast ? "final" : "siguiente nivel"}`, W / 2, y + 16, 22, "#ffffff");
    ctx.globalAlpha = 1;
    text("ESC: elegir nivel", W / 2, y + 46, 15, "#9c8d70", "center", "normal");
  }

  // ---------------------------------------------------------------------------
  // Dibujo del modo batalla
  // ---------------------------------------------------------------------------
  // Arriba: arena y ronda; en el medio, los puntos de cada uno; a la derecha, sus vidas.
  function drawBattleHud() {
    const gemsMode = battle.mode === "gems";
    text(gemsMode ? `Caza de gemas · ${level.name}` : `Batalla · ${level.name} · Ronda ${battle.round}`, 12, T / 2, 15, "#f3e6c8", "left");
    if (gemsMode) {
      const urgent = battle.timeLeft < 15 * 60;
      text(`⏱ ${formatTime(battle.timeLeft)}`, W / 2 - 250, T / 2, 17, urgent && Math.floor(tick / 15) % 2 ? "#ff6b6b" : "#ffe9b8");
    }
    let x = W / 2 - (gemsMode ? 110 : 150);
    CHARACTERS.forEach((ch, i) => {
      const p = players.find((q) => q.ch === ch);
      ctx.globalAlpha = p?.alive === false ? 0.45 : 1;
      text(`${ch.name} ${gemsMode ? "◆ " : ""}${battle.scores[i]}`, x + i * 100, T / 2, 16, ch.color);
      ctx.globalAlpha = 1;
    });
    x = W - 14;
    for (const p of gemsMode ? [] : [...players].reverse()) {
      for (let k = MAX_HEARTS - 1; k >= 0; k--) {
        ctx.globalAlpha = p.alive ? 1 : 0.3;
        text(k < p.hearts && p.alive ? "♥" : "♡", x - 8, T / 2, 15, p.ch.color);
        x -= 15;
      }
      ctx.globalAlpha = 1;
      x -= 14;
    }
  }

  // Al acabar una ronda: quién la ganó (o si cayeron todos).
  function drawRoundEnd() {
    if (!battle?.roundEnd || state !== "playing") return;
    const a = Math.min(1, battle.roundEnd / 15);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(10,8,5,0.7)";
    ctx.fillRect(0, H / 2 - 50, W, 100);
    const w = battle.roundWinner >= 0 ? players[battle.roundWinner] : null;
    text(w ? `¡${w.ch.name} gana la ronda!` : "¡Cayeron todos! Nadie gana la ronda", W / 2, H / 2 - 12, 34, w ? w.ch.color : "#ffe9b8");
    text(battle.scores.map((n, i) => `${CHARACTERS[i].name} ${n}`).join("   ·   "), W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
    ctx.restore();
  }

  // Caza de gemas: las gemas doradas que hay en la arena.
  function drawHuntGems(t) {
    if (!battle?.gems?.length) return;
    for (const g of battle.gems) {
      const cx = g.c * T + T / 2;
      const cy = g.r * T + T / 2 + Math.sin(t * 4 + g.c) * 3;
      ctx.save();
      ctx.shadowColor = "#ffe08a";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffd23f";
      gemPath(cx, cy, 9);
      ctx.fill();
      ctx.fillStyle = "#fff3c4";
      gemPath(cx - 2, cy - 2, 3.5);
      ctx.fill();
      ctx.restore();
    }
  }

  // Fin de la batalla: el campeón y los puntos.
  function drawBattleWon(t) {
    dim(0.6);
    const gemsMode = battle.mode === "gems";
    const best = Math.max(...battle.scores);
    const winners = CHARACTERS.filter((_, k) => battle.scores[k] === best);
    const ch = winners[0];
    ctx.globalAlpha = 0.85 + Math.sin(t * 3) * 0.15;
    if (winners.length > 1) text(`¡Empate entre ${winners.map((w) => w.name).join(" y ")}!`, W / 2, H / 2 - 70, 40, "#ffe9b8");
    else text(gemsMode ? `¡${ch.name} gana la Caza de gemas!` : `¡${ch.name} gana la batalla!`, W / 2, H / 2 - 70, gemsMode ? 40 : 46, ch.color);
    ctx.globalAlpha = 1;
    text(battle.scores.map((n, k) => `${CHARACTERS[k].name} ${gemsMode ? "◆ " : ""}${n}`).join("   ·   "), W / 2, H / 2 - 18, 22, "#d9c9a6", "center", "normal");
    text(gemsMode ? `Dos minutos en «${ARENAS[battle.arena].name}»` : `${battle.round} rondas en «${ARENAS[battle.arena].name}»`, W / 2, H / 2 + 14, 16, "#9c8d70", "center", "normal");
    if (net.active && !net.host) {
      text(`Esperando a ${net.names[0]} (anfitrión)…`, W / 2, H / 2 + 70, 20, "#d9c9a6", "center", "normal");
      return;
    }
    ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.4;
    text("ENTER: revancha", W / 2, H / 2 + 70, 22, "#ffffff");
    ctx.globalAlpha = 1;
    text("ESC: elegir otra arena", W / 2, H / 2 + 100, 15, "#9c8d70", "center", "normal");
  }

  // Menú de batalla: las reglas y las arenas para elegir.
  function drawBattleMenu(t) {
    dim(0.6);
    text("Todos contra todos", W / 2, 80, 36, "#ffe9b8");
    BATTLE_MODES.forEach((m, i) => {
      const r = modeTabRect(i);
      const sel = i === modeIndex;
      ctx.fillStyle = sel ? "rgba(255,224,138,0.25)" : "rgba(0,0,0,0.5)";
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = sel ? "#ffe08a" : "rgba(255,255,255,0.15)";
      ctx.lineWidth = sel ? 2 : 1;
      ctx.stroke();
      text(m.name, r.x + r.w / 2, r.y + r.h / 2, 18, sel ? "#ffe9b8" : "#9c8d70");
    });
    BATTLE_MODES[modeIndex].rules.forEach((r, i) => text(r, W / 2, 190 + i * 24, 15, "#d9c9a6", "center", "normal"));
    ARENAS.forEach((a, i) => {
      const r = arenaButtonRect(i);
      const sel = i === arenaIndex;
      ctx.fillStyle = sel ? "rgba(255,224,138,0.22)" : "rgba(0,0,0,0.55)";
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = sel ? "#ffe08a" : "rgba(255,255,255,0.18)";
      ctx.lineWidth = sel ? 3 : 1;
      ctx.stroke();
      text(a.name, r.x + r.w / 2, r.y + 32, 20, sel ? "#ffe9b8" : "#d9c9a6");
      text(`Arena ${i + 1}`, r.x + r.w / 2, r.y + 62, 14, "#9c8d70", "center", "normal");
    });
    ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.4;
    text(net.active ? "ENTER: empezar para los tres" : "ENTER: empezar", W / 2, H - 70, 20, "#ffffff");
    ctx.globalAlpha = 1;
    text("↑ ↓: modo · ← →: arena · ESC: volver", W / 2, H - 42, 14, "#9c8d70", "center", "normal");
  }

  // Invitado en red, esperando a que el anfitrión elija nivel.
  function drawNetWait(t) {
    dim(0.8);
    const me = CHARACTERS[net.slot];
    text("En línea", W / 2, H / 2 - 70, 36, "#ffe9b8");
    text(`Juegas con ${me.name}`, W / 2, H / 2 - 24, 24, me.color);
    ctx.globalAlpha = 0.6 + Math.sin(t * 3) * 0.4;
    text(`Esperando a que ${net.names[0]} (anfitrión) elija nivel…`, W / 2, H / 2 + 20, 18, "#d9c9a6", "center", "normal");
    ctx.globalAlpha = 1;
    text("Puedes usar W A S D, las flechas o I J K L", W / 2, H / 2 + 56, 15, "#9c8d70", "center", "normal");
  }

  // En red: quién eres y, si hace falta, que se está esperando a los demás.
  function drawNetBadge() {
    if (!net.active || !inLockstep()) return;
    const me = CHARACTERS[net.slot];
    text(`En línea · eres ${me.name}`, 12, H - 14, 13, me.color, "left");
    if (net.stall > 20) {
      const who = net.waitingFor.length ? net.waitingFor.join(" y ") : "los demás";
      ctx.fillStyle = "rgba(10,8,5,0.75)";
      roundRectPath(ctx, W / 2 - 220, H / 2 - 30, 440, net.stall > 300 ? 74 : 50, 10);
      ctx.fill();
      text(`Esperando a ${who}…`, W / 2, H / 2 - 6, 18, "#ffe9b8");
      // Si tarda mucho, lo más probable es que se haya ido o tenga problemas de conexión.
      if (net.stall > 300) text("Puede que tenga problemas de conexión. Si no vuelve, salgan con O.", W / 2, H / 2 + 22, 14, "#9c8d70", "center", "normal");
    }
  }

  // Créditos del final del juego: suben despacio por la pantalla.
  function drawCredits(t) {
    dim(0.92);
    const { ending } = season();
    const lines = [...ending.credits];
    const i = seasonLevels().findIndex((lv) => lv.rooms);
    const rec = i >= 0 ? recordOf(i) : null;
    if (rec?.done) lines.push("", `Su mejor tiempo en el desafío final: ${formatTime(rec.bestFrames)}`);
    lines.push("", "¡Gracias por jugar!");
    const rowH = 34;
    const scroll = Math.min((tick - creditsStart) * 0.7, Math.max(0, lines.length * rowH + 60 - H / 2));
    lines.forEach((line, k) => {
      const y = H - 40 + k * rowH - scroll;
      if (y < 30 || y > H - 20) return;
      const title = k === 0 || /^[A-ZÁÉÍÓÚÑ¡, ]{4,}$/.test(line);
      text(line, W / 2, y, title ? 30 : 18, title ? "#ffe9b8" : "#d9c9a6", "center", title ? "bold" : "normal");
    });
    ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.4;
    text("ENTER: volver a los niveles", W / 2, H - 20, 16, "#ffffff");
    ctx.globalAlpha = 1;
  }

  function drawEnding(t) {
    if (endingPage === 1 && season().ending.credits) {
      drawCredits(t);
      return;
    }
    dim(0.85);
    ctx.globalAlpha = 0.8 + Math.sin(t * 3) * 0.2;
    const { ending } = season();
    const LV = seasonLevels();
    text(ending.title, W / 2, 80, 40, "#ffe9b8");
    ctx.globalAlpha = 1;
    text(ending.text, W / 2, 122, 17, "#d9c9a6", "center", "normal");

    // Con muchos niveles, la tabla va en dos columnas.
    const columns = LV.length > 12 ? 2 : 1;
    const perCol = Math.ceil(LV.length / columns);
    const colW = columns === 2 ? 460 : 540;
    const lefts = columns === 2 ? [W / 2 - 480, W / 2 + 20] : [W / 2 - 270];
    const top = 160;
    const rowH = Math.min(32, (H - 315) / perCol);
    const size = Math.min(17, Math.floor(rowH - 3));
    const timeX = (left) => left + colW - 130;
    const gemsX = (left) => left + colW - 40;
    for (const left of lefts) {
      text("Nivel", left, top, 14, "#9c8d70", "left");
      text("Récord", timeX(left), top, 14, "#9c8d70");
      text("Gemas", gemsX(left), top, 14, "#9c8d70");
    }
    let frames = 0;
    let taken = 0;
    let total = 0;
    LV.forEach((lv, i) => {
      const rec = recordOf(i);
      const left = lefts[Math.floor(i / perCol)];
      const y = top + ((i % perCol) + 1) * rowH;
      const all = levelGemTotal(i);
      frames += rec?.bestFrames || 0;
      taken += rec?.bestGems || 0;
      total += all;
      text(`${levelNumber(i)}. ${lv.name}`, left, y, size, "#f3e6c8", "left", "normal");
      text(rec?.done ? formatTime(rec.bestFrames) : "—", timeX(left), y, size, "#f3e6c8", "center", "normal");
      text(`${rec?.bestGems || 0}/${all}`, gemsX(left), y, size, rec?.bestGems === all ? "#ffe08a" : "#f3e6c8", "center", "normal");
    });
    const y = top + (perCol + 1) * rowH + 12;
    const left = lefts[0];
    const right = lefts[lefts.length - 1] + colW;
    ctx.fillStyle = "rgba(255,233,184,0.25)";
    ctx.fillRect(left, y - 18, right - left, 1);
    text("Total", left, y, 18, "#ffe9b8", "left");
    const stars = starCount(season());
    text(`${formatTime(frames)}   ·   ${taken}/${total} gemas   ·   ★ ${stars}/${LV.length * 3}`, right, y, 18, taken === total ? "#ffe08a" : "#ffe9b8", "right");
    if (taken < total) text("Aún quedan gemas por encontrar…", W / 2, y + 32, 16, "#bfae88", "center", "normal");
    const next = SEASONS[seasonIndex + 1];
    if (next && isSeasonUnlocked(seasonIndex + 1)) {
      text(`La ${next.name} (${next.subtitle}) los espera en la portada.`, W / 2, y + (taken < total ? 60 : 32), 17, "#9dff8a");
    }

    ctx.globalAlpha = 0.6 + Math.sin(t * 4) * 0.4;
    text(season().ending.credits && !net.active ? "ENTER: ver los créditos" : "ENTER: volver a los niveles", W / 2, H - 40, 20, "#ffffff");
    ctx.globalAlpha = 1;
  }


  function drawBoss(t) {
    const b = boss;
    if (!b || b.state === "dead") return;
    const el = ELEMENTS[BOSS_PHASES[b.phase]];
    const shakeX = b.state === "dying" ? Math.sin(t * 60) * 3 : 0;
    const x = b.x + shakeX;
    const y = b.y + (b.state === "hover" || b.state === "intro" ? Math.sin(t * 2) * 2 : 0);
    ctx.save();
    if (b.state === "dying") ctx.globalAlpha = 0.5 + (b.timer % 10) / 20;
    // Cuernos
    ctx.fillStyle = "#3a3127";
    for (const s of [-1, 1]) {
      const hx = x + BOSS_W / 2 + s * 34;
      ctx.beginPath();
      ctx.moveTo(hx - 8, y + 12);
      ctx.lineTo(hx + s * 16, y - 18);
      ctx.lineTo(hx + 8, y + 10);
      ctx.closePath();
      ctx.fill();
    }
    // Máscara de piedra
    ctx.fillStyle = b.flash > 0 ? "#fff3c4" : "#5a4a33";
    roundRectPath(ctx, x, y, BOSS_W, BOSS_H, 16);
    ctx.fill();
    ctx.strokeStyle = "#8f7752";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(x + 10, y + 14, BOSS_W - 20, 6);
    // Ojo: franja del color del elemento que le hace daño
    const vy = y + BOSS_VISOR[0];
    const vh = BOSS_VISOR[1] - BOSS_VISOR[0];
    ctx.fillStyle = "#1a150f";
    ctx.fillRect(x + 6, vy, BOSS_W - 12, vh);
    ctx.shadowColor = el.body;
    ctx.shadowBlur = 18;
    ctx.fillStyle = el.body;
    const look = boss.state === "intro" ? 0 : Math.sin(t * 1.5) * 18;
    ctx.fillRect(x + 10, vy + 6, BOSS_W - 20, vh - 12);
    ctx.fillStyle = el.top;
    ctx.beginPath();
    ctx.ellipse(x + BOSS_W / 2 + look, vy + vh / 2, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // Boca con dientes
    ctx.fillStyle = "#1a150f";
    ctx.fillRect(x + 28, y + BOSS_H - 6, BOSS_W - 56, 4);
    ctx.restore();
  }

  function drawRocksAndWaves(t) {
    for (const r of rocks) {
      if (r.ember || r.element) {
        // Brasa del Gólem (o escupitajo de la Hidra): bola de su elemento con estela
        const el = r.element ? ELEMENTS[r.element] : null;
        ctx.save();
        ctx.shadowColor = el ? el.body : "#ff6a1f";
        ctx.shadowBlur = 12;
        ctx.fillStyle = el ? el.body : "#ff8a3d";
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = el ? el.top : "#ffd166";
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2 - 2, r.y + r.h / 2 - 2, r.w / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      ctx.fillStyle = "#8a7a62";
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5a4a33";
      ctx.fillRect(r.x + 4, r.y + 5, 4, 3);
    }
    for (const w of waves) {
      ctx.save();
      ctx.shadowColor = "#ffb347";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffcf7a";
      ctx.beginPath();
      ctx.moveTo(w.x, w.y + w.h);
      ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 6 + Math.sin(t * 30) * 2, w.x + w.w, w.y + w.h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Mezcla dos colores #rrggbb (k = 0 → a, k = 1 → b).
  function mix(a, b, k) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(",")})`;
  }

  // Gólem de magma: roca oscura con grietas de lava que se van enfriando con cada golpe.
  function drawGolem(t) {
    const g = golem;
    if (!g) return;
    const ground = g.y + GOLEM_H;
    if (g.state === "dead") {
      // Queda un montón de obsidiana
      ctx.fillStyle = "#1b1726";
      ctx.beginPath();
      ctx.moveTo(g.x - 6, ground);
      ctx.lineTo(g.x + 14, ground - 22);
      ctx.lineTo(g.x + 30, ground - 30);
      ctx.lineTo(g.x + 48, ground - 20);
      ctx.lineTo(g.x + 62, ground - 26);
      ctx.lineTo(g.x + GOLEM_W + 6, ground);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#6f63a0";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      return;
    }
    const cool = g.hits / GOLEM_HP;
    const lava = mix("#ffb347", "#6f63a0", cool);
    const rock = mix("#4a2f24", "#2c2640", cool);
    const shakeX = g.state === "dying" ? Math.sin(t * 60) * 3 : g.state === "stomp" ? Math.sin(t * 40) * 1.5 : 0;
    const lift = g.state === "stomp" ? Math.min(14, (40 - g.timer) * 0.6) : 0; // pie levantado
    const step = g.state === "walk" ? Math.sin(g.anim * 0.12) * 3 : 0;
    const x = g.x + shakeX;
    const y = g.y - Math.abs(step) * 0.5;
    const face = g.dir;

    ctx.save();
    if (g.state === "hurt" && g.timer % 10 < 5) ctx.globalAlpha = 0.75;
    ctx.shadowColor = lava;
    ctx.shadowBlur = 18 * (1 - cool) + 4;
    // Piernas
    ctx.fillStyle = rock;
    ctx.fillRect(x + 12, ground - 22 - lift * (face > 0 ? 0 : 1) + step, 18, 22 + lift * (face > 0 ? 0 : 1) - step);
    ctx.fillRect(x + GOLEM_W - 30, ground - 22 - lift * (face > 0 ? 1 : 0) - step, 18, 22 + lift * (face > 0 ? 1 : 0) + step);
    // Cuerpo
    roundRectPath(ctx, x + 4, y + 18, GOLEM_W - 8, GOLEM_H - 38, 14);
    ctx.fill();
    // Brazos
    roundRectPath(ctx, x - 6, y + 28 - step, 14, 36, 6);
    ctx.fill();
    roundRectPath(ctx, x + GOLEM_W - 8, y + 28 + step, 14, 36, 6);
    ctx.fill();
    // Cabeza
    roundRectPath(ctx, x + 18, y, GOLEM_W - 36, 26, 8);
    ctx.fill();
    ctx.restore();

    // Grietas de lava
    ctx.strokeStyle = lava;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 26);
    ctx.lineTo(x + 28, y + 40);
    ctx.lineTo(x + 22, y + 52);
    ctx.moveTo(x + GOLEM_W - 16, y + 30);
    ctx.lineTo(x + GOLEM_W - 30, y + 44);
    ctx.lineTo(x + GOLEM_W - 24, y + 58);
    ctx.moveTo(x + GOLEM_W / 2 - 4, y + 22);
    ctx.lineTo(x + GOLEM_W / 2 + 4, y + 34);
    ctx.stroke();
    ctx.lineCap = "butt";
    // Núcleo que late
    ctx.fillStyle = lava;
    ctx.globalAlpha = 0.6 + Math.sin(t * 5) * 0.3;
    ctx.beginPath();
    ctx.arc(x + GOLEM_W / 2, y + 44, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Ojos (miran hacia donde anda)
    ctx.fillStyle = g.state === "hurt" ? "#e8e8f0" : "#ffe08a";
    ctx.fillRect(x + GOLEM_W / 2 - 12 + face * 3, y + 9, 7, 5);
    ctx.fillRect(x + GOLEM_W / 2 + 5 + face * 3, y + 9, 7, 5);
    // Destello al recibir un golpe
    if (g.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${g.flash / 40})`;
      roundRectPath(ctx, x - 6, y, GOLEM_W + 12, GOLEM_H, 14);
      ctx.fill();
    }
  }

  // Cangrejo hirviente: caparazón de roca caliente con manchas del color de lo que le duele ahora,
  // patas que se mueven al andar, ojos con antenas y tenazas que se abren antes del pellizco.
  function drawCrab(t) {
    const k = crab;
    if (!k) return;
    const ground = k.y + CRAB_H;
    if (k.state === "dead") {
      // Queda el caparazón vacío, humeando.
      ctx.fillStyle = "#3a2620";
      ctx.beginPath();
      ctx.ellipse(k.x + CRAB_W / 2, ground - 8, CRAB_W / 2 - 6, 12, 0, Math.PI, 0);
      ctx.fill();
      const phase = (t * 0.6) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.fillStyle = "#e8e8f0";
      ctx.beginPath();
      ctx.arc(k.x + CRAB_W / 2, ground - 20 - phase * 30, 4 + phase * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    const weak = ELEMENTS[crabWeak(k)];
    const x = k.x + (k.state === "dying" ? Math.sin(t * 60) * 3 : 0);
    const y = k.y;
    const cx = x + CRAB_W / 2;
    const walking = k.state === "walk" || k.state === "hurt";
    const open = k.state === "windup" ? Math.min(1, (CRAB_WINDUP - k.timer) / 20) : 0;
    ctx.save();
    if (k.state === "hurt" && k.timer % 10 < 5) ctx.globalAlpha = 0.7;
    // Patas (tres por lado)
    ctx.strokeStyle = "#5a3a30";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const sw = walking ? Math.sin(k.anim * 0.3 + i * 2) * 4 : 0;
      for (const side of [-1, 1]) {
        const hx = cx + side * (14 + i * 9);
        ctx.beginPath();
        ctx.moveTo(hx, y + 30);
        ctx.lineTo(hx + side * 12, y + 34 + sw * side);
        ctx.lineTo(hx + side * 16 + sw, ground);
        ctx.stroke();
      }
    }
    // Tenazas: se levantan y se abren antes del pellizco (la de delante, más).
    for (const side of [-1, 1]) {
      const front = side === k.dir;
      const lift = front ? open * 14 : open * 6;
      const ax = cx + side * (CRAB_W / 2 - 4);
      const ay = y + 22 - lift;
      ctx.beginPath();
      ctx.moveTo(cx + side * 22, y + 24);
      ctx.lineTo(ax, ay + 4);
      ctx.stroke();
      ctx.fillStyle = k.state === "windup" && k.timer % 12 < 6 ? "#ff6b4d" : "#7a4636";
      const gap = (front ? 0.5 : 0.25) * open + 0.12;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.arc(ax, ay, 13, side > 0 ? -gap * 3 : Math.PI + gap * 3, side > 0 ? Math.PI * 0.5 : Math.PI * 0.5, side < 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.arc(ax, ay, 11, side > 0 ? -Math.PI * 0.5 : Math.PI * 1.5, side > 0 ? -gap * 3 - 0.3 : Math.PI + gap * 3 + 0.3, side < 0);
      ctx.fill();
    }
    ctx.lineCap = "butt";
    // Caparazón
    ctx.shadowColor = `rgb(${weak.glow})`;
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#7a4636";
    ctx.beginPath();
    ctx.ellipse(cx, y + 28, CRAB_W / 2 - 14, 20, 0, Math.PI, 0);
    ctx.lineTo(cx + CRAB_W / 2 - 14, y + 34);
    ctx.lineTo(cx - CRAB_W / 2 + 14, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // Manchas del color de lo que le duele
    ctx.fillStyle = weak.body;
    for (const [dx, dy, r] of [[-14, 18, 5], [2, 13, 6], [17, 19, 4], [-2, 26, 3]]) {
      ctx.globalAlpha = 0.75 + Math.sin(t * 4 + dx) * 0.2;
      ctx.beginPath();
      ctx.arc(cx + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Ojos con antenas
    for (const side of [-1, 1]) {
      const ex = cx + side * 9 + k.dir * 3;
      ctx.strokeStyle = "#5a3a30";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + side * 7, y + 12);
      ctx.lineTo(ex, y + 2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex, y + 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = k.state === "hurt" ? "#9a9a9a" : "#1a150f";
      ctx.beginPath();
      ctx.arc(ex + k.dir * 1.5, y + 1, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Vapor que sale del caparazón
    const phase = (t * 1.2) % 1;
    ctx.globalAlpha = (1 - phase) * 0.6;
    ctx.fillStyle = "#e8e8f0";
    ctx.beginPath();
    ctx.arc(cx - 10 + Math.sin(t * 3) * 4, y + 6 - phase * 26, 3 + phase * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (k.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${k.flash / 45})`;
      roundRectPath(ctx, x, y, CRAB_W, CRAB_H, 16);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCrabBar() {
    const k = crab;
    if (k.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${k.name} se fue a pique!`, W / 2, H / 2 - 12, 34, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const y = T + 12;
    const weak = crabWeak(k);
    text(`${k.name} · le duele ${ELEMENTS[weak].name}`, W / 2, y, 15, "#ffe9b8");
    const seg = w / CRAB_HP;
    for (let i = 0; i < CRAB_HP; i++) {
      const sx = x + i * seg;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      if (i >= k.hits) {
        ctx.fillStyle = ELEMENTS[CRAB_PHASES[Math.floor(i / CRAB_HITS_PER_PHASE)]].body;
        ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      }
    }
  }

  // Autómata: cuerpo de hierro remachado con un horno en el pecho, piernas cortas y dos martillos
  // que levanta antes de golpear. Aturdido, echa chispas y los ojos se le apagan.
  function drawAutomaton(t) {
    const a = automaton;
    if (!a) return;
    const ground = a.y + AUTO_H;
    if (a.state === "dead") {
      // Queda la chatarra, con el horno apagado.
      ctx.fillStyle = "#3b3a42";
      roundRectPath(ctx, a.x + 4, ground - 26, AUTO_W - 8, 26, 6);
      ctx.fill();
      ctx.fillStyle = "#1b1a1f";
      ctx.fillRect(a.x + AUTO_W / 2 - 10, ground - 20, 20, 12);
      return;
    }
    const x = a.x + (a.state === "dying" ? Math.sin(t * 60) * 3 : 0);
    const y = a.y;
    const cx = x + AUTO_W / 2;
    const step = a.state === "walk" ? Math.sin(a.anim * 0.2) * 3 : 0;
    const lift = a.state === "windup" ? Math.min(1, (AUTO_WINDUP - a.timer) / 25) : 0;
    ctx.save();
    if (a.state === "stunned" && a.timer % 10 < 5) ctx.globalAlpha = 0.8;
    // Piernas
    ctx.fillStyle = "#3b3a42";
    ctx.fillRect(x + 14, ground - 16 + Math.max(0, step), 18, 16 - Math.max(0, step));
    ctx.fillRect(x + AUTO_W - 32, ground - 16 + Math.max(0, -step), 18, 16 - Math.max(0, -step));
    // Brazos con martillos (arriba durante el aviso)
    for (const side of [-1, 1]) {
      const sx = cx + side * (AUTO_W / 2 - 2);
      const sy = y + 26;
      const angle = side * (0.4 + lift * 2.2);
      const hx = sx + Math.sin(angle) * 26;
      const hy = sy + Math.cos(angle) * 26;
      ctx.strokeStyle = "#5a5862";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.fillStyle = a.state === "windup" && a.timer % 12 < 6 ? "#ff6b4d" : "#6b6b76";
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-angle);
      ctx.fillRect(-13, -6, 26, 14);
      ctx.restore();
    }
    ctx.lineCap = "butt";
    // Cuerpo
    ctx.fillStyle = "#4a4a55";
    roundRectPath(ctx, x + 8, y + 12, AUTO_W - 16, AUTO_H - 28, 10);
    ctx.fill();
    ctx.fillStyle = "#6b6b76";
    ctx.fillRect(x + 8, y + 12, AUTO_W - 16, 5);
    // Remaches
    ctx.fillStyle = "#9a9aa6";
    for (const [rx, ry] of [[14, 22], [AUTO_W - 18, 22], [14, AUTO_H - 24], [AUTO_W - 18, AUTO_H - 24]]) ctx.fillRect(x + rx, y + ry, 4, 4);
    // Horno del pecho
    const glow = a.state === "stunned" ? 0.3 : 0.75 + Math.sin(t * 6) * 0.2;
    ctx.fillStyle = "#1b1a1f";
    roundRectPath(ctx, cx - 14, y + 30, 28, 20, 4);
    ctx.fill();
    ctx.fillStyle = `rgba(255,${120 + Math.round(60 * glow)},40,${glow})`;
    ctx.fillRect(cx - 10, y + 34, 20, 12);
    // Cabeza con ojos
    ctx.fillStyle = "#3b3a42";
    roundRectPath(ctx, cx - 18, y, 36, 16, 5);
    ctx.fill();
    ctx.fillStyle = a.state === "stunned" ? "#5a5862" : "#ffd166";
    ctx.fillRect(cx - 11 + a.dir * 2, y + 5, 7, 5);
    ctx.fillRect(cx + 4 + a.dir * 2, y + 5, 7, 5);
    ctx.restore();
    if (a.state === "stunned" && a.timer % 8 === 0) burst(cx, y, ["#ffd166", "#ffffff"], 3); // chispas
    if (a.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${a.flash / 45})`;
      roundRectPath(ctx, x, y, AUTO_W, AUTO_H, 12);
      ctx.fill();
    }
  }

  function drawAutomatonBar() {
    const a = automaton;
    if (a.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${a.name} quedó hecho chatarra!`, W / 2, H / 2 - 12, 34, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const y = T + 12;
    text(a.name, W / 2, y, 15, "#ffe9b8");
    const seg = w / AUTO_HP;
    for (let i = 0; i < AUTO_HP; i++) {
      const sx = x + i * seg;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      if (i >= a.hits) {
        ctx.fillStyle = mix("#ffd166", "#ff8a3d", i / AUTO_HP);
        ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      }
    }
  }

  // Yeti: pelaje blanco, cara azulada con cuernos pequeños; levanta los brazos antes del zarpazo
  // y se hunde en el agua al recibir un golpe.
  function drawYeti(t) {
    const y = yeti;
    if (!y || y.state === "dead") return;
    const sink = y.state === "dunk" ? Math.min(34, (YETI_DUNK - y.timer) * 1.2) : 0;
    const x = y.x + (y.state === "dying" ? Math.sin(t * 60) * 3 : 0);
    const top = y.y + sink;
    const cx = x + YETI_W / 2;
    const arm = y.state === "windup" ? Math.min(1, (YETI_WINDUP - y.timer) / 20) : 0;
    const step = y.state === "walk" ? Math.sin(y.anim * 0.18) * 3 : 0;
    ctx.save();
    if (y.state === "dunk" && y.timer % 10 < 5) ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.rect(x - 40, top - 40, YETI_W + 80, y.floorY + YETI_H - top + 40 - (sink ? 2 : 0)); // lo hundido no se ve
    ctx.clip();
    // Piernas
    ctx.fillStyle = "#dfe9f2";
    ctx.fillRect(x + 12, top + YETI_H - 18 + Math.max(0, step), 18, 18);
    ctx.fillRect(x + YETI_W - 30, top + YETI_H - 18 + Math.max(0, -step), 18, 18);
    // Brazos (arriba antes del zarpazo)
    for (const side of [-1, 1]) {
      const sx = cx + side * (YETI_W / 2 - 6);
      const angle = side * (0.3 + arm * 2.4);
      ctx.strokeStyle = "#e8f0f6";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, top + 30);
      ctx.lineTo(sx + Math.sin(angle) * 26, top + 30 + Math.cos(angle) * 26);
      ctx.stroke();
      ctx.fillStyle = y.state === "windup" && y.timer % 12 < 6 ? "#ff8a8a" : "#9fb8cc";
      ctx.beginPath();
      ctx.arc(sx + Math.sin(angle) * 30, top + 30 + Math.cos(angle) * 30, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = "butt";
    // Cuerpo peludo
    ctx.fillStyle = "#f4f8fb";
    roundRectPath(ctx, x + 6, top + 14, YETI_W - 12, YETI_H - 26, 22);
    ctx.fill();
    ctx.fillStyle = "#dfe9f2";
    for (let k = 0; k < 6; k++) ctx.fillRect(x + 12 + k * 9, top + 18 + ((k * 7) % 10), 3, 8);
    // Cara
    ctx.fillStyle = "#7c9cb8";
    roundRectPath(ctx, cx - 18, top + 6, 36, 28, 10);
    ctx.fill();
    ctx.fillStyle = "#c9d6e0";
    ctx.beginPath();
    ctx.moveTo(cx - 16, top + 8);
    ctx.lineTo(cx - 22, top - 4);
    ctx.lineTo(cx - 10, top + 6);
    ctx.moveTo(cx + 16, top + 8);
    ctx.lineTo(cx + 22, top - 4);
    ctx.lineTo(cx + 10, top + 6);
    ctx.fill();
    ctx.fillStyle = y.state === "dunk" ? "#ffffff" : "#1a2a3a";
    ctx.fillRect(cx - 10 + y.dir * 2, top + 14, 6, 5);
    ctx.fillRect(cx + 4 + y.dir * 2, top + 14, 6, 5);
    ctx.fillStyle = "#3a4c5a";
    ctx.fillRect(cx - 6, top + 25, 12, 3);
    ctx.restore();
    if (y.state === "breath") {
      // Aliento helado hacia el lago
      ctx.fillStyle = "rgba(220,245,255,0.5)";
      ctx.beginPath();
      ctx.moveTo(cx + y.dir * 18, top + 24);
      ctx.lineTo(cx + y.dir * 110, top + 4 + Math.sin(t * 8) * 6);
      ctx.lineTo(cx + y.dir * 110, top + 54 + Math.sin(t * 7) * 6);
      ctx.fill();
    }
    if (y.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${y.flash / 45})`;
      roundRectPath(ctx, x, top, YETI_W, YETI_H - sink, 16);
      ctx.fill();
    }
  }

  function drawYetiBar() {
    const y = yeti;
    if (y.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${y.name} se fue montaña abajo!`, W / 2, H / 2 - 12, 34, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const yy = T + 12;
    text(y.name, W / 2, yy, 15, "#ffe9b8");
    const seg = w / YETI_HP;
    for (let i = 0; i < YETI_HP; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      if (i >= y.hits) {
        ctx.fillStyle = mix("#bfe9ff", "#1f7bff", i / YETI_HP);
        ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      }
    }
  }

  // Ave de la tormenta: plumaje azul pizarra, cresta amarilla en zigzag, pico naranja. Bate las
  // alas (rápido cuando sopla), chilla con los ojos rojos antes de la picada y, mareada, ve estrellas.
  function drawStorm(t) {
    const s = storm;
    if (!s) return;
    drawBolts(s.bolts, t);
    if (s.state === "dead") return;
    const shakeX = s.state === "divewarn" ? Math.sin(t * 60) * 2 : 0;
    const x = s.x + shakeX;
    const y = s.y;
    const cx = x + STORM_W / 2;
    const stunned = s.state === "stunned";
    const speed = s.state === "flap" || s.state === "flapwarn" ? 0.6 : stunned ? 0 : 0.2;
    const flap = stunned ? 0.9 : Math.sin(s.anim * speed);
    ctx.save();
    if (s.state === "dying") ctx.globalAlpha = Math.max(0.2, s.timer / 100);
    // Alas
    ctx.fillStyle = "#4a5d86";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 10, y + 18);
      ctx.lineTo(cx + side * 44, y + 8 - flap * 18);
      ctx.lineTo(cx + side * 38, y + 26 - flap * 8);
      ctx.lineTo(cx + side * 26, y + 30);
      ctx.closePath();
      ctx.fill();
    }
    // Cuerpo
    ctx.fillStyle = s.flash > 0 && s.flash % 6 < 3 ? "#ffffff" : "#3b4a6b";
    ctx.beginPath();
    ctx.ellipse(cx, y + 24, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9d6ee";
    ctx.beginPath();
    ctx.ellipse(cx, y + 30, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cresta en zigzag
    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.moveTo(cx - 8, y + 8);
    ctx.lineTo(cx - 2, y - 6);
    ctx.lineTo(cx + 1, y + 2);
    ctx.lineTo(cx + 7, y - 9);
    ctx.lineTo(cx + 6, y + 8);
    ctx.closePath();
    ctx.fill();
    // Pico
    const d = s.dir || 1;
    ctx.fillStyle = "#ff9f2e";
    ctx.beginPath();
    ctx.moveTo(cx + d * 14, y + 18);
    ctx.lineTo(cx + d * 28, y + 23);
    ctx.lineTo(cx + d * 14, y + 27);
    ctx.closePath();
    ctx.fill();
    // Ojo
    const ex = cx + d * 8;
    if (stunned) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 4, y + 13);
      ctx.lineTo(ex + 4, y + 21);
      ctx.moveTo(ex + 4, y + 13);
      ctx.lineTo(ex - 4, y + 21);
      ctx.stroke();
      // Estrellitas dando vueltas
      for (let k = 0; k < 3; k++) {
        const a = t * 4 + (k * Math.PI * 2) / 3;
        text("★", cx + Math.cos(a) * 26, y - 8 + Math.sin(a) * 6, 12, "#ffe066");
      }
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex, y + 17, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.state === "divewarn" ? "#ff3b3b" : "#1b1b2b";
      ctx.beginPath();
      ctx.arc(ex + d * 1.5, y + 17, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Patas
    ctx.strokeStyle = "#ff9f2e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 7, y + 38);
    ctx.lineTo(cx - 9, y + STORM_H);
    ctx.moveTo(cx + 7, y + 38);
    ctx.lineTo(cx + 9, y + STORM_H);
    ctx.stroke();
    ctx.restore();
    if (s.state === "divewarn") text("!", cx, y - 18, 22, "#ff3b3b");
  }

  // Rayos: primero la columna que avisa; luego el relámpago hasta el primer techo.
  function drawBolts(bolts, t) {
    for (const b of bolts) {
      const x = b.c * T;
      if (!b.strike) {
        ctx.fillStyle = `rgba(255,236,120,${0.12 + 0.1 * Math.sin(t * 14)})`;
        ctx.fillRect(x + 4, 0, T - 8, LH);
        ctx.fillStyle = "rgba(60,70,95,0.85)";
        for (const [dx, rad] of [[6, 9], [16, 12], [26, 9]]) {
          ctx.beginPath();
          ctx.arc(x + dx, T + 6, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.save();
        ctx.strokeStyle = "rgba(255,240,150,0.45)";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(x + T / 2, 0);
        ctx.lineTo(x + T / 2, b.bottom);
        ctx.stroke();
        ctx.strokeStyle = "#fffbe0";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + T / 2, 0);
        for (let y = 24; y < b.bottom; y += 24) ctx.lineTo(x + T / 2 + ((y / 24 + b.t) % 2 ? 7 : -7), y);
        ctx.lineTo(x + T / 2, b.bottom);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawStormBar() {
    const s = storm;
    if (s.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${s.name} se fue con la tormenta!`, W / 2, H / 2 - 12, 34, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const yy = T + 12;
    text(s.name, W / 2, yy, 15, "#ffe9b8");
    const seg = w / STORM_HP;
    for (let i = 0; i < STORM_HP; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      if (i >= s.hits) {
        ctx.fillStyle = mix("#ffe066", "#4a5d86", i / STORM_HP);
        ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      }
    }
  }

  // Nube negra: un nubarrón enorme con cara de enojo, relámpagos por dentro y una cortina de lluvia
  // debajo; al hervir, se pone blanca y suelta vapor.
  function drawNimbus(t) {
    const n = nimbus;
    if (!n || n.state === "dead") return;
    const raining = n.state === "chase";
    if (raining) {
      const r = Math.floor((n.y + NIMBUS_H - 1) / T);
      for (const c of nimbusColumns(n)) {
        const x = c * T;
        const top = n.y + NIMBUS_H - 8;
        const bottom = rainBottom(c, r) * T;
        ctx.fillStyle = "rgba(120,170,230,0.2)";
        ctx.fillRect(x + 2, top, T - 4, bottom - top);
        ctx.strokeStyle = "rgba(170,210,255,0.8)";
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) {
          const off = (t * 560 + k * 37 + c * 13) % 40;
          for (let yy = top + off - 40; yy < bottom; yy += 40) {
            const y0 = Math.max(top, yy);
            const y1 = Math.min(bottom, yy + 14);
            if (y1 <= y0) continue;
            ctx.beginPath();
            ctx.moveTo(x + 6 + k * 7, y0);
            ctx.lineTo(x + 4 + k * 7, y1);
            ctx.stroke();
          }
        }
      }
    }
    ctx.save();
    if (n.state === "dying") ctx.globalAlpha = Math.max(0.15, n.timer / 110);
    const x = n.x;
    const y = n.y;
    const white = n.flash > 0 && n.flash % 6 < 3;
    const hurt = n.state === "hurt";
    ctx.fillStyle = white ? "#ffffff" : hurt ? "#8d93a3" : "#2f3440";
    for (const [dx, dy, rad] of [[24, 40, 24], [56, 26, 32], [96, 22, 36], [132, 38, 26], [80, 46, 28], [40, 50, 20], [118, 52, 20]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Relámpago que se asoma por dentro
    if (!hurt && Math.floor(t * 3 + n.hits) % 4 === 0) {
      ctx.strokeStyle = "#ffe066";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 110, y + 18);
      ctx.lineTo(x + 102, y + 32);
      ctx.lineTo(x + 112, y + 34);
      ctx.lineTo(x + 104, y + 50);
      ctx.stroke();
    }
    // Cara: cejas enojadas y ojos amarillos (cerrados mientras hierve)
    const cx = x + NIMBUS_W / 2;
    if (hurt) {
      ctx.strokeStyle = "#2f3440";
      ctx.lineWidth = 3;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 22 - 7, y + 34);
        ctx.lineTo(cx + side * 22 + 7, y + 34);
        ctx.stroke();
      }
    } else {
      for (const side of [-1, 1]) {
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.ellipse(cx + side * 22, y + 36, 7, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1b1b24";
        ctx.beginPath();
        ctx.arc(cx + side * 22, y + 37, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#151820";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + side * 32, y + 24);
        ctx.lineTo(cx + side * 13, y + 30);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawNimbusBar() {
    const n = nimbus;
    if (n.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${n.name} se hizo vapor!`, W / 2, H / 2 - 12, 34, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const yy = T + 12;
    text(n.name, W / 2, yy, 15, "#ffe9b8");
    const seg = w / NIMBUS_HP;
    for (let i = 0; i < NIMBUS_HP; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      if (i >= n.hits) {
        ctx.fillStyle = mix("#9fb4d6", "#3a4458", i / NIMBUS_HP);
        ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      }
    }
  }

  // El Coloso: un gigante de roca y hielo con un núcleo que brilla del color de su elemento;
  // al hervir parpadea en blanco.
  function drawColossus(t) {
    const k = colossus;
    if (!k) return;
    drawBolts(k.bolts, t);
    if (k.state === "dead") return;
    const el = ELEMENTS[colossusPhase(k)];
    const x = k.x;
    const y = k.y;
    const cx = x + COLOSSUS_W / 2;
    ctx.save();
    if (k.state === "dying") ctx.globalAlpha = Math.max(0.15, k.timer / 140);
    const white = k.flash > 0 && k.flash % 6 < 3;
    // Brazos de roca que flotan a los lados
    const sway = Math.sin(k.anim * 0.06) * 4;
    ctx.fillStyle = white ? "#ffffff" : "#6f7d8f";
    roundRectPath(ctx, x - 18, y + 44 + sway, 22, 46, 8);
    ctx.fill();
    roundRectPath(ctx, x + COLOSSUS_W - 4, y + 44 - sway, 22, 46, 8);
    ctx.fill();
    // Cuerpo
    ctx.fillStyle = white ? "#ffffff" : "#8a98ab";
    roundRectPath(ctx, x + 8, y + 18, COLOSSUS_W - 16, COLOSSUS_H - 24, 18);
    ctx.fill();
    ctx.fillStyle = white ? "#ffffff" : "#5d6a7b";
    roundRectPath(ctx, x + 8, y + COLOSSUS_H - 30, COLOSSUS_W - 16, 24, 10);
    ctx.fill();
    // Corona de hielo
    ctx.fillStyle = "#cfefff";
    for (let i = 0; i < 4; i++) {
      const px = x + 20 + i * 18;
      ctx.beginPath();
      ctx.moveTo(px, y + 20);
      ctx.lineTo(px + 8, y - 4 - (i % 2) * 6);
      ctx.lineTo(px + 16, y + 20);
      ctx.closePath();
      ctx.fill();
    }
    // Ojos
    ctx.fillStyle = "#1b1f2a";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 18, y + 34, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = el.top;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * 18, y + 34, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Núcleo del elemento de la fase
    const pulse = 1 + Math.sin(t * 6) * 0.08;
    ctx.save();
    ctx.shadowColor = el.top;
    ctx.shadowBlur = 20;
    ctx.fillStyle = el.body;
    ctx.beginPath();
    ctx.arc(cx, y + COLOSSUS_CORE_Y, 15 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = el.top;
    ctx.beginPath();
    ctx.arc(cx - 4, y + COLOSSUS_CORE_Y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Lluvia en la fase del agua
    if (colossusPhase(k) === "water" && k.state === "fight") {
      const r = Math.floor((y + COLOSSUS_H - 1) / T);
      const cc = Math.floor(cx / T);
      ctx.strokeStyle = "rgba(170,210,255,0.8)";
      ctx.lineWidth = 1.5;
      for (const c of [cc - 1, cc, cc + 1]) {
        const top = y + COLOSSUS_H - 6;
        const bottom = rainBottom(c, r) * T;
        ctx.fillStyle = "rgba(120,170,230,0.18)";
        ctx.fillRect(c * T + 2, top, T - 4, bottom - top);
        for (let q = 0; q < 4; q++) {
          const off = (t * 560 + q * 37 + c * 13) % 40;
          for (let yy = top + off - 40; yy < bottom; yy += 40) {
            const y0 = Math.max(top, yy);
            const y1 = Math.min(bottom, yy + 14);
            if (y1 <= y0) continue;
            ctx.beginPath();
            ctx.moveTo(c * T + 6 + q * 7, y0);
            ctx.lineTo(c * T + 4 + q * 7, y1);
            ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }

  function drawColossusBar() {
    const k = colossus;
    if (k.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 260) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (260 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.8)";
        ctx.fillRect(0, H / 2 - 56, W, 112);
        text(`¡${k.name} se desmoronó!`, W / 2, H / 2 - 16, 34, "#ffe08a");
        text("Chispa, Gota y Acidito son los dueños de la cumbre…", W / 2, H / 2 + 24, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(460, W - 120);
    const x = W / 2 - w / 2;
    const yy = T + 12;
    text(`${k.name} · núcleo de ${ELEMENTS[colossusPhase(k)].label}`, W / 2, yy, 15, "#ffe9b8");
    const seg = w / COLOSSUS_HP;
    for (let i = 0; i < COLOSSUS_HP; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      if (i >= k.hits) {
        ctx.fillStyle = ELEMENTS[COLOSSUS_PHASES[Math.floor(i / COLOSSUS_HITS_PER_PHASE)]].body;
        ctx.fillRect(x + i * seg + 2, yy + 12, seg - 4, 10);
      }
    }
  }

  // Marea: una capa translúcida del líquido que lo cubre todo por debajo de la superficie.
  function drawTide(t) {
    if (!tide || tide.y >= tide.bottom) return;
    const el = ELEMENTS[tide.type];
    const surface = (x) => tide.y + Math.sin(x * 0.045 + t * 2.2) * 3 + Math.sin(x * 0.11 - t * 3.1) * 1.5;
    ctx.save();
    const glow = ctx.createLinearGradient(0, tide.y - 26, 0, tide.y + 4);
    glow.addColorStop(0, `rgba(${el.glow},0)`);
    glow.addColorStop(1, `rgba(${el.glow},0.3)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, tide.y - 26, LW, 30);
    ctx.beginPath();
    ctx.moveTo(0, LH);
    for (let x = 0; x <= LW; x += 8) ctx.lineTo(x, surface(x));
    ctx.lineTo(LW, LH);
    ctx.closePath();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = el.body;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let x = 0; x <= LW; x += 8) (x ? ctx.lineTo : ctx.moveTo).call(ctx, x, surface(x));
    ctx.strokeStyle = el.top;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Burbujas que suben (o remolinos si un desagüe la está bajando)
    for (let i = 0; i < 14; i++) {
      const bx = ((i * 97.3) % 1) * LW + ((i * 211) % LW);
      const phase = (t * (tide.draining ? -0.6 : 0.4) + i * 0.17) % 1;
      const by = H - (H - tide.y) * ((phase + 1) % 1);
      if (by < tide.y + 4) continue;
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = el.top;
      ctx.beginPath();
      ctx.arc(bx % LW, by, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Hidra del aljibe: cuerpo en el fondo y tres cuellos, uno por elemento. La cabeza de la fase en
  // curso se yergue y brilla; las vencidas cuelgan, apagadas.
  function drawHydra(t) {
    const h = hydra;
    if (!h) return;
    const ground = h.y + HYDRA_H;
    if (h.state === "dead") {
      ctx.fillStyle = "#2c2640";
      ctx.beginPath();
      ctx.ellipse(h.x + HYDRA_W / 2, ground - 8, HYDRA_W / 2, 12, 0, Math.PI, 0);
      ctx.fill();
      return;
    }
    const shakeX = h.state === "dying" ? Math.sin(t * 60) * 3 : 0;
    const cx = h.x + HYDRA_W / 2 + shakeX;
    const phase = Math.min(h.hits, HYDRA_PHASES.length - 1);
    // Cuellos y cabezas
    HYDRA_PHASES.forEach((elName, i) => {
      const el = ELEMENTS[elName];
      const beaten = i < h.hits;
      const active = i === phase && h.state !== "dying";
      const baseX = cx + (i - 1) * 26;
      const sway = Math.sin(t * 2 + i * 2) * (active ? 10 : 5);
      const headX = baseX + (i - 1) * 14 + sway;
      const headY = beaten ? ground - 34 : h.y - (active ? 26 : 6) + Math.cos(t * 2.4 + i) * 4;
      const color = beaten ? "#4a4458" : el.body;
      ctx.strokeStyle = color;
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(baseX, h.y + 44);
      ctx.quadraticCurveTo(baseX + sway * 0.5, (h.y + 44 + headY) / 2, headX, headY);
      ctx.stroke();
      ctx.lineCap = "butt";
      ctx.save();
      if (active) {
        ctx.shadowColor = el.body;
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(headX, headY, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = beaten ? "#2c2640" : active ? "#ffffff" : el.top;
      ctx.fillRect(headX - 7, headY - 4, 4, beaten ? 1 : 4);
      ctx.fillRect(headX + 3, headY - 4, 4, beaten ? 1 : 4);
      if (active) {
        // Boca abierta
        ctx.fillStyle = "#1a0f14";
        ctx.fillRect(headX - 5, headY + 3, 10, 3);
      }
    });
    // Cuerpo (escamas)
    ctx.fillStyle = "#3b5a52";
    ctx.beginPath();
    ctx.ellipse(cx, ground - 26, HYDRA_W / 2, 34, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#4f7a6e";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cx - 36 + i * 14, ground - 30 - (i % 2) * 8, 6, Math.PI, 0);
      ctx.fill();
    }
    if (h.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${h.flash / 45})`;
      ctx.beginPath();
      ctx.ellipse(cx, ground - 26, HYDRA_W / 2 + 4, 38, 0, Math.PI, 0);
      ctx.fill();
    }
  }

  function drawHydraBar() {
    const h = hydra;
    if (h.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${h.name} se ha quedado en seco!`, W / 2, H / 2 - 12, 32, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const y = T + 12;
    text(h.name, W / 2, y, 15, "#ffe9b8");
    const seg = w / HYDRA_PHASES.length;
    HYDRA_PHASES.forEach((elName, i) => {
      const sx = x + i * seg;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      if (i >= h.hits) {
        ctx.fillStyle = ELEMENTS[elName].body;
        ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      }
      if (i === h.hits && h.state !== "dying") {
        ctx.strokeStyle = ELEMENTS[elName].top;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 1, y + 11, seg - 2, 12);
      }
    });
  }

  // Farol: una caja de metal con un cristal y una llama dentro.
  function drawLanternIcon(cx, cy, s, t) {
    ctx.strokeStyle = "#b9b4cc";
    ctx.lineWidth = Math.max(1, s / 6);
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.75, s * 0.35, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#4a4458";
    ctx.fillRect(cx - s * 0.55, cy - s * 0.75, s * 1.1, s * 0.25);
    ctx.fillRect(cx - s * 0.55, cy + s * 0.55, s * 1.1, s * 0.25);
    ctx.save();
    ctx.shadowColor = "#ffd166";
    ctx.shadowBlur = s;
    ctx.fillStyle = "rgba(255,209,102,0.85)";
    ctx.fillRect(cx - s * 0.45, cy - s * 0.5, s * 0.9, s * 1.05);
    ctx.restore();
    ctx.fillStyle = "#ff8a1a";
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.05 + Math.sin(t * 12) * s * 0.05, s * 0.18, s * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Antorcha: un palo con un cuenco; encendida, una llama que baila.
  function drawTorches(t) {
    for (const tc of torches) {
      const x = tc.c * T + T / 2;
      const top = tc.r * T + 8;
      ctx.fillStyle = "#6b4a2b";
      ctx.fillRect(x - 2, top + 4, 4, T - 12);
      ctx.fillStyle = "#3d3d46";
      ctx.beginPath();
      ctx.moveTo(x - 7, top);
      ctx.lineTo(x + 7, top);
      ctx.lineTo(x + 4, top + 6);
      ctx.lineTo(x - 4, top + 6);
      ctx.closePath();
      ctx.fill();
      if (!tc.lit && tc.wet > 0) {
        // Empapada: gotea.
        ctx.fillStyle = "rgba(170,210,255,0.85)";
        ctx.fillRect(x - 4, top + 7 + ((t * 40 + tc.c * 7) % 14), 2, 4);
        ctx.fillRect(x + 3, top + 7 + ((t * 40 + tc.c * 7 + 7) % 14), 2, 4);
      }
      if (!tc.lit) continue;
      ctx.save();
      ctx.shadowColor = "#ff8a1a";
      ctx.shadowBlur = 16;
      for (const [dx, k] of [[-2, 0], [2, 1.3]]) {
        const fh = 11 + Math.sin(t * 14 + k + tc.c) * 3;
        ctx.fillStyle = k ? "#ffd166" : "#ff8a1a";
        ctx.beginPath();
        ctx.moveTo(x + dx - 5, top + 1);
        ctx.quadraticCurveTo(x + dx - 3, top - fh * 0.4, x + dx + Math.sin(t * 8 + k) * 2, top - fh);
        ctx.quadraticCurveTo(x + dx + 3, top - fh * 0.4, x + dx + 5, top + 1);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // La Sombra: humo oscuro con tentáculos (lo tapa la oscuridad; los ojos se dibujan aparte, encima).
  function drawShade(t) {
    const sh = shade;
    if (!sh || sh.state === "dead") return;
    const c = shadeCenter(sh);
    const r = SHADOW_SIZE / 2;
    const flicker = sh.burn > 0 ? Math.sin(t * 40) * (sh.burn / SHADOW_BURN) * 4 : 0;
    ctx.save();
    ctx.globalAlpha = sh.state === "hurt" ? 0.5 + Math.sin(t * 20) * 0.2 : sh.state === "dying" ? sh.timer / 90 : 0.92;
    ctx.fillStyle = "#1a1224";
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.8;
      const len = r * (0.9 + Math.sin(t * 3 + i) * 0.25);
      ctx.beginPath();
      ctx.ellipse(c.x + Math.cos(a) * len * 0.55 + flicker, c.y + Math.sin(a) * len * 0.55 + r * 0.25, r * 0.35, r * 0.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#2c1f3d";
    ctx.beginPath();
    ctx.arc(c.x + flicker, c.y, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    if (sh.burn > 0) {
      ctx.fillStyle = `rgba(255,209,102,${(sh.burn / SHADOW_BURN) * 0.45})`;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawShadeEyes(t) {
    const sh = shade;
    if (!sh || sh.state === "dead") return;
    const c = shadeCenter(sh);
    const blink = Math.floor(t * 2 + sh.anim * 0.003) % 7 === 0 ? 0.2 : 1;
    ctx.save();
    ctx.globalAlpha = sh.state === "dying" ? sh.timer / 90 : 1;
    ctx.shadowColor = "#c86bff";
    ctx.shadowBlur = 12;
    ctx.fillStyle = sh.burn > SHADOW_BURN / 2 ? "#ffe08a" : "#e0b3ff";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(c.x + side * 9, c.y - 4, 4, 3 * blink, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawShadeBar() {
    const sh = shade;
    if (sh.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${sh.name} se ha deshecho con la luz!`, W / 2, H / 2 - 12, 30, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const y = T + 12;
    text(sh.name, W / 2, y, 15, "#ffe9b8");
    const seg = w / SHADOW_HP;
    for (let i = 0; i < SHADOW_HP; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(x + i * seg + 2, y + 12, seg - 4, 10);
      if (i >= sh.hits) {
        ctx.fillStyle = "#8a63c4";
        ctx.fillRect(x + i * seg + 2, y + 12, seg - 4, 10);
      }
    }
  }

  // Oscuridad: una capa negra con agujeros de luz donde hay algo que alumbra.
  let darkCanvas = null;
  function drawDarkness(t) {
    if (!level?.dark || state === "editor") return;
    if (!darkCanvas || darkCanvas.width !== W || darkCanvas.height !== H) {
      darkCanvas = document.createElement("canvas");
      darkCanvas.width = W;
      darkCanvas.height = H;
    }
    const g = darkCanvas.getContext("2d");
    g.globalCompositeOperation = "source-over";
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.fillStyle = DARKNESS;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "destination-out";
    g.translate(OX, OY); // las luces van en coordenadas del nivel
    for (const L of lightSources(t)) {
      const grad = g.createRadialGradient(L.x, L.y, L.r * 0.3, L.x, L.y, L.r);
      grad.addColorStop(0, "rgba(0,0,0,1)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(L.x, L.y, L.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    ctx.drawImage(darkCanvas, -OX, -OY); // (el lienzo del juego ya está desplazado al nivel)
  }

  // Dispensador: un caño en el techo de la casilla que gotea agua.
  function drawDispensers(t) {
    for (const d of dispensers) {
      const x = d.c * T;
      const y = d.r * T;
      ctx.fillStyle = "#4a4f5c";
      ctx.fillRect(x + 4, y, T - 8, 8);
      ctx.fillStyle = "#6d7688";
      ctx.fillRect(x + 9, y + 8, T - 18, 5);
      ctx.fillStyle = "#1f7bff";
      ctx.fillRect(x + 8, y + 3, T - 16, 2);
      const phase = (t * 1.5 + d.c * 0.3) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.fillStyle = "#a8e6ff";
      ctx.beginPath();
      ctx.arc(x + T / 2, y + 14 + phase * 14, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawGolemBar() {
    const g = golem;
    if (g.state === "dead") {
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text(`¡${g.name} se ha enfriado!`, W / 2, H / 2 - 12, 34, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const y = T + 12;
    text(g.name, W / 2, y, 15, "#ffe9b8");
    const seg = w / GOLEM_HP;
    for (let i = 0; i < GOLEM_HP; i++) {
      const sx = x + i * seg;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      if (i >= g.hits) {
        ctx.fillStyle = mix("#ffb347", "#ff4d1f", i / GOLEM_HP);
        ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      }
    }
  }

  function drawBossBar(t) {
    const b = boss;
    if (!b) return;
    if (b.state === "dead") {
      // Cartel de victoria unos segundos
      const since = levelFrames - bossDefeatedAt;
      if (since < 240) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, since / 20, (240 - since) / 40);
        ctx.fillStyle = "rgba(10,8,5,0.75)";
        ctx.fillRect(0, H / 2 - 50, W, 100);
        text("¡El Guardián ha caído!", W / 2, H / 2 - 12, 38, "#ffe08a");
        text("El sello de las puertas se rompe…", W / 2, H / 2 + 26, 18, "#d9c9a6", "center", "normal");
        ctx.restore();
      }
      return;
    }
    const w = Math.min(420, W - 120);
    const x = W / 2 - w / 2;
    const y = T + 12;
    text(b.name, W / 2, y, 15, "#ffe9b8");
    const seg = w / BOSS_PHASES.length;
    BOSS_PHASES.forEach((elName, i) => {
      const sx = x + i * seg;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(sx + 2, y + 12, seg - 4, 10);
      const fill = i < b.phase ? 0 : i > b.phase ? 1 : b.state === "dying" ? 0 : b.hp / BOSS_HP;
      ctx.fillStyle = ELEMENTS[elName].body;
      ctx.fillRect(sx + 2, y + 12, (seg - 4) * fill, 10);
      if (i === b.phase && b.state !== "dying") {
        ctx.strokeStyle = ELEMENTS[elName].top;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 1, y + 11, seg - 2, 12);
      }
    });
  }

  function render() {
    const t = tick / 60;
    // Sacudida de pantalla (golpes del jefe): mueve el mundo, no el HUD
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 0.8, (Math.random() - 0.5) * shake * 0.8);
    ctx.drawImage(background, 0, 0);
    ctx.translate(OX, OY); // el mundo se dibuja en coordenadas del nivel, centrado en la vista
    drawBreakables(t);
    drawCrumbles(t);
    drawLiquids(t);
    drawGeyserVents(t);
    drawObsidian();
    drawTorches(t);
    drawDispensers(t);
    drawSpikes();
    drawSprings();
    drawFlags(t);
    for (const ch of CHARACTERS) {
      if (doors[ch.door]) drawDoor(doors[ch.door], players.find((p) => p.ch === ch) || { ch, inDoor: false });
    }
    drawClouds(t);
    drawStormClouds(t);
    drawFans(t);
    drawMechs(t);
    drawPortals(t);
    drawGems(t);
    drawItems(t);
    drawHuntGems(t);
    drawBoxes(t);
    drawEnemies(t);
    drawBoss(t);
    drawGolem(t);
    drawCrab(t);
    drawAutomaton(t);
    drawYeti(t);
    drawStorm(t);
    drawNimbus(t);
    drawColossus(t);
    drawHydra(t);
    drawShade(t);
    drawGeyserJets(t);
    for (const p of players) if (p.alive) drawPlayer(p, t);
    drawTide(t);
    drawShots();
    drawDarts();
    drawRocksAndWaves(t);
    drawBarriers(t);
    drawParticles();
    drawGust(t);
    drawThunder(t);
    drawDarkness(t);
    drawShadeEyes(t);
    // Tras un cambio de personaje, las teclas de cada jugador encima de su cabeza (por encima de todo).
    for (const p of players) {
      if (!p.alive || p.swapFlash <= 0) continue;
      ctx.globalAlpha = Math.min(1, p.swapFlash / 30);
      ctx.fillStyle = "rgba(10,8,5,0.75)";
      roundRectPath(ctx, p.x + p.w / 2 - 34, p.y - 26, 68, 18, 6);
      ctx.fill();
      text(p.controlLabel, p.x + p.w / 2, p.y - 17, 12, p.ch.color);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    if (state === "title") drawTitle(t);
    else if (state === "help") drawHelp(t);
    else if (state === "netwait") drawNetWait(t);
    else if (state === "levels") drawLevelMenu(t);
    else if (state === "battlemenu") drawBattleMenu(t);
    else if (state === "ending") drawEnding(t);
    else if (state === "editor") globalThis.Editor?.drawOverlay(ctx);
    else {
      drawHud();
      drawRoundEnd();
      if (boss && levelFrames > HINT_FRAMES / 2) drawBossBar(t);
      else if (golem && levelFrames > HINT_FRAMES / 2) drawGolemBar();
      else if (crab && levelFrames > HINT_FRAMES / 2) {
        drawCrabBar();
        drawToast(true);
      } else if (automaton && levelFrames > HINT_FRAMES / 2) {
        drawAutomatonBar();
        drawToast(true);
      } else if (yeti && levelFrames > HINT_FRAMES / 2) {
        drawYetiBar();
        drawToast(true);
      } else if (storm && levelFrames > HINT_FRAMES / 2) {
        drawStormBar();
        drawToast(true);
      } else if (nimbus && levelFrames > HINT_FRAMES / 2) {
        drawNimbusBar();
        drawToast(true);
      } else if (colossus && levelFrames > HINT_FRAMES / 2) {
        drawColossusBar();
        drawToast(true);
      }
      else if (shade && levelFrames > HINT_FRAMES / 2) {
        drawShadeBar();
        drawToast(true);
      } else if (hydra && levelFrames > HINT_FRAMES / 2) {
        drawHydraBar();
        drawToast(true);
      } else drawToast(drawHint());
      if (state === "paused") drawPause();
      else if (state === "dead") drawDead();
      else if (state === "won") drawWon(t);
      drawNetBadge();
    }
  }

  function fitCanvas() {
    // En el editor, el panel lateral ocupa parte del ancho.
    const panel = globalThis.document?.getElementById?.("editor-panel");
    const reserved = panel && !panel.hidden ? panel.offsetWidth + 24 : 0;
    const s = Math.min(((innerWidth - reserved) * 0.98) / canvas.width, (innerHeight * 0.98) / canvas.height);
    canvas.style.width = `${canvas.width * s}px`;
    canvas.style.height = `${canvas.height * s}px`;
  }

  addEventListener("resize", fitCanvas);

  // index.html?nivel=3 empieza directamente en ese nivel y desbloquea todos (útil para diseñar niveles);
  // index.html?editor abre el editor de niveles.
  // index.html?temporada=2&nivel=1, lo mismo en otra temporada.
  const params = new URLSearchParams(globalThis.location?.search);
  const requested = Number(params.get("nivel"));
  const requestedSeason = Number(params.get("temporada") || 1) - 1;
  if (params.has("editor") && globalThis.Editor) {
    loadLevel(levelIndex);
    openEditor();
  } else if (SEASONS[requestedSeason] && requested >= 1 && requested <= SEASONS[requestedSeason].levels.length) {
    seasonIndex = requestedSeason;
    levelIndex = requested - 1;
    unlockAll = true;
    restartLevel();
  } else {
    // En la portada queda marcada la última temporada jugada (si sigue abierta).
    const last = Math.min(Number(save.season) || 0, SEASONS.length - 1);
    seasonIndex = titleIndex = isSeasonUnlocked(last) ? last : 0;
    loadLevel(levelIndex);
  }
  requestAnimationFrame(frame);
})();
