import { Game, CONFIG } from "./game.js";
import { sound } from "./sound.js";

const canvas = document.getElementById("juego");
const game = new Game(canvas);

// Referencias HUD (solo UI)
const puntos = document.getElementById("puntos");
const vidaEl = document.getElementById("vida");
const vidasEl = document.getElementById("vidas");
const tiempo = document.getElementById("tiempo");
const cicloEl = document.getElementById("ciclo");
const subjefesEl = document.getElementById("subjefes");
const tiempoSubjefeEl = document.getElementById("tiempo-subjefe");
const subjefeVidaEl = document.getElementById("subjefe-vida");
const rellenoVida = vidaEl.querySelector(".relleno-vida");
const rellenoSubjefe = subjefeVidaEl.querySelector(".relleno-vida");

const pantallaInicio = document.getElementById("pantalla-inicio");
const pantallaHistoria = document.getElementById("pantalla-historia");
const pantallaGameOver = document.getElementById("pantalla-gameover");
const pantallaPausa = document.getElementById("pantalla-pausa");
const pantallaVictoria = document.getElementById("pantalla-victoria");
const btnJugar = document.getElementById("btn-jugar");
const btnEmpezarViaje = document.getElementById("btn-empezar-viaje");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnReanudar = document.getElementById("btn-reanudar");
const btnPausa = document.getElementById("btn-pausa");
const btnSaltarIntro = document.getElementById("btn-saltar-intro");
const scoreFinal = document.getElementById("score-final");
const tiempoFinal = document.getElementById("tiempo-final");
const recordInicio = document.getElementById("record-inicio");
const recordFinal = document.getElementById("record-final");
const recordVictoria = document.getElementById("record-victoria");
const enemigosFinales = document.getElementById("enemigos-finales");
const meteoritosFinales = document.getElementById("meteoritos-finales");
const powerupsFinales = document.getElementById("powerups-finales");
const cicloFinal = document.getElementById("ciclo-final");
const cicloVictoria = document.getElementById("ciclo-victoria");
const btnContinuarCiclo = document.getElementById("btn-continuar-ciclo");
const btnReiniciarPausa = document.getElementById("btn-reiniciar-pausa");

// Elemento de aviso flotante
const avisoEl = document.getElementById("aviso-pantalla");
let avisoTimer = null;    // timer único que controla el ocultado del aviso
let avisoMostrado = "";   // último texto mostrado (para no re-disparar cada frame)

// Elemento de aviso de vida restaurada
const avisoCuracionEl = document.getElementById("aviso-curacion");
let avisoCuracionTimer = null; // timer único que reinicia la animación de curación

let estado = "menu"; // "menu" | "historia" | "jugando" | "pausado" | "gameover"
let inicioPausa = 0;

const keys = {};
const TECLAS_JUEGO = [" ", "ArrowLeft", "ArrowRight", "a", "d", "A", "D"];

const CLAVE_RECORD = "odiseaEspacialRecord";

function leerRecord() {
  try {
    const valor = Number.parseInt(localStorage.getItem(CLAVE_RECORD) || "0", 10);
    return Number.isFinite(valor) ? Math.max(0, valor) : 0;
  } catch {
    return 0;
  }
}

function guardarRecord(puntos) {
  const record = leerRecord();
  if (puntos > record) {
    try {
      localStorage.setItem(CLAVE_RECORD, String(puntos));
    } catch {
      return puntos;
    }
    return puntos;
  }
  return record;
}

if (recordInicio) recordInicio.textContent = `Récord: ${leerRecord()} puntos`;

/* No bloquear Espacio/flechas cuando el usuario está escribiendo o usando
   un control del navegador (formularios, botones, enlaces). */
function esElementoInteractivo(target) {
  if (!(target instanceof HTMLElement)) return false;
  const elemento = target.closest("input, textarea, select, button, a, [contenteditable='true']");
  // Si el control está oculto (por ejemplo, el botón Jugar tras cerrar el
  // overlay), no debe impedir que Espacio dispare ni que se evite el scroll.
  return Boolean(elemento && elemento.getClientRects().length > 0);
}

window.addEventListener("keydown", (e) => {
  // Evitar que el navegador haga scroll con las teclas de control del juego
  if (TECLAS_JUEGO.includes(e.key) && !esElementoInteractivo(e.target)) {
    e.preventDefault();
  }
  keys[e.key] = true;
}, { passive: false });
window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

const btnMovilIzquierda = document.getElementById("btn-movil-izquierda");
const btnMovilDerecha = document.getElementById("btn-movil-derecha");
const btnMovilDisparo = document.getElementById("btn-movil-disparo");
const controlesTactiles = document.getElementById("controles-tactiles");

function mostrarControlesTactiles(mostrar) {
  controlesTactiles?.classList.toggle("visible", Boolean(mostrar));
  if (!mostrar) {
    keys.ArrowLeft = false;
    keys.ArrowRight = false;
    keys[" "] = false;
  }
}

function configurarControlTactil(boton, tecla) {
  if (!boton) return;
  boton.addEventListener("pointerdown", (evento) => {
    evento.preventDefault();
    boton.setPointerCapture?.(evento.pointerId);
    keys[tecla] = true;
  });
  const liberar = (evento) => {
    evento.preventDefault();
    keys[tecla] = false;
  };
  boton.addEventListener("pointerup", liberar);
  boton.addEventListener("pointercancel", liberar);
  boton.addEventListener("lostpointercapture", liberar);
}

configurarControlTactil(btnMovilIzquierda, "ArrowLeft");
configurarControlTactil(btnMovilDerecha, "ArrowRight");
configurarControlTactil(btnMovilDisparo, " ");

/* ---------- UI: rastreo de valores previos para animaciones de feedback ---------- */
let puntosPrevios = 0;
let vidaPrevia = 120;
let vidasPrevias = 3;
let subjefesPrevios = 0;

/* ---------- Referencias elementos del crawl ---------- */
const crawlFrase = document.getElementById("crawl-frase");
const crawlTitulo = document.getElementById("crawl-titulo");
const crawlTexto = document.getElementById("crawl-texto");
const crawlBotones = document.querySelector(".crawl-botones");
const prefiereMovimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
let crawlTimeout = null;

/* Lee una duración CSS (p. ej. "40s" o "40000ms") y la devuelve en ms */
function leerDuracionCss(variable, respaldoMs) {
  const valor = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();
  if (!valor) return respaldoMs;
  const numero = parseFloat(valor);
  if (Number.isNaN(numero)) return respaldoMs;
  return valor.endsWith("ms") ? numero : numero * 1000;
}

/* Arranca (o reinicia) el crawl usando las duraciones definidas en :root.
   Con prefers-reduced-motion muestra el texto estático y habilita el botón. */
function iniciarCrawl() {
  if (crawlTimeout) {
    clearTimeout(crawlTimeout);
    crawlTimeout = null;
  }

  btnEmpezarViaje.disabled = true;

  // Resetear estado inline antes de reproducir de nuevo las animaciones
  crawlFrase.style.animation = "none";
  crawlTitulo.style.animation = "none";
  crawlTexto.style.animation = "none";
  crawlBotones.style.animation = "none";
  crawlFrase.style.opacity = "0";
  crawlFrase.style.transform = "scale(0.95)";
  crawlTitulo.style.opacity = "0";
  crawlTitulo.style.transform = "scale(0.5)";
  crawlTexto.style.opacity = "0";
  crawlBotones.style.opacity = "0";

  // Forzar reflujo para que las animaciones se reinicien
  void crawlFrase.offsetWidth;

  if (prefiereMovimientoReducido.matches) {
    crawlFrase.style.opacity = "1";
    crawlFrase.style.transform = "none";
    crawlTitulo.style.opacity = "1";
    crawlTitulo.style.transform = "none";
    crawlTexto.style.opacity = "1";
    crawlBotones.style.opacity = "1";
    btnEmpezarViaje.disabled = false;
    return;
  }

  crawlFrase.style.animation = "frase-fade var(--duracion-frase) ease-in-out both";
  crawlTitulo.style.animation = "titulo-alejarse var(--duracion-titulo) ease-in both";
  crawlTexto.style.animation = "texto-subir var(--duracion-crawl) linear both";
  crawlBotones.style.animation = "botones-aparecer var(--duracion-botones) ease forwards";

  // Habilitar "Empezar viaje" al terminar el crawl o al saltar
  crawlTimeout = setTimeout(() => {
    crawlTimeout = null;
    if (estado === "historia") {
      btnEmpezarViaje.disabled = false;
    }
  }, leerDuracionCss("--duracion-crawl", 40000));
}

/* ---------- Referencias de power-ups activos ---------- */
const powerupsHUD = {
  escudo: document.getElementById("powerup-hud-escudo"),
  disparo: document.getElementById("powerup-hud-disparo")
};

/* ---------- Actualizar HUD ---------- */
function actualizarHUD() {
  // Puntos
  const puntosNuevos = game.score;
  puntos.querySelector(".hud-valor").textContent = puntosNuevos;
  if (puntosNuevos !== puntosPrevios) {
    puntos.classList.add("pulse");
    setTimeout(() => puntos.classList.remove("pulse"), 350);
    puntosPrevios = puntosNuevos;
  }

  // Vida (numérica + barra visual)
  const vidaActual = game.player.vida;
  const maxVida = game.player.maxVida;
  vidaEl.querySelector(".hud-valor").textContent = `${vidaActual}/${maxVida}`;
  const porcentaje = Math.max(0, Math.min(100, (vidaActual / maxVida) * 100));
  rellenoVida.style.width = `${porcentaje}%`;
  rellenoVida.classList.remove("vida-alta", "vida-media", "vida-baja");
  if (porcentaje > 60) rellenoVida.classList.add("vida-alta");
  else if (porcentaje > 30) rellenoVida.classList.add("vida-media");
  else rellenoVida.classList.add("vida-baja");

  if (vidaActual < vidaPrevia) {
    vidaEl.classList.add("daño");
    setTimeout(() => vidaEl.classList.remove("daño"), 500);
  }
  vidaPrevia = vidaActual;

  // Vidas
  const vidasActuales = game.lives;
  vidasEl.querySelector(".hud-valor").textContent = vidasActuales;
  if (vidasActuales !== vidasPrevias) {
    vidasEl.classList.add("daño");
    setTimeout(() => vidasEl.classList.remove("daño"), 500);
    vidasPrevias = vidasActuales;
  }

  // Tiempo
  tiempo.querySelector(".hud-valor").textContent = `${game.tiempoTranscurrido()}s`;

  // Ciclo
  cicloEl.querySelector(".hud-valor").textContent = game.numeroFase;

  // Sub-jefes derrotados en ciclo actual (X/5)
  const subjefesActuales = game.subjefesCiclo;
  subjefesEl.querySelector(".hud-valor").textContent = `${subjefesActuales}/${CONFIG.subjefesPorJefe}`;
  if (subjefesActuales !== subjefesPrevios) {
    subjefesEl.classList.add("pulse");
    setTimeout(() => subjefesEl.classList.remove("pulse"), 350);
    subjefesPrevios = subjefesActuales;
  }

  // Tiempo restante para próximo sub-jefe (mm:ss)
  // Ojo: escribir sobre .hud-valor (no sobre la tarjeta entera) para no
  // borrar el ícono ni la etiqueta de la tarjeta.
  const segundos = game.tiempoRestanteSubjefe();
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  tiempoSubjefeEl.querySelector(".hud-valor").textContent = `${m}:${s < 10 ? "0" : ""}${s}`;

  // Barra de vida del sub-jefe o jefe activo
  const subjefeActivo = game.subJefes.find((s) => !s.derrotado);
  const jefeActivo = game.jefe && !game.jefe.derrotado ? game.jefe : null;
  if (subjefeActivo) {
    subjefeVidaEl.classList.remove("hidden");
    const pct = Math.max(0, Math.min(100, (subjefeActivo.vida / subjefeActivo.maxVida) * 100));
    rellenoSubjefe.style.width = `${pct}%`;
    subjefeVidaEl.querySelector(".hud-label").textContent = `Sub-jefe #${subjefeActivo.numero}`;
  } else if (jefeActivo) {
    subjefeVidaEl.classList.remove("hidden");
    const pct = Math.max(0, Math.min(100, (jefeActivo.vida / jefeActivo.maxVida) * 100));
    rellenoSubjefe.style.width = `${pct}%`;
    subjefeVidaEl.querySelector(".hud-label").textContent = "JEFE FINAL";
  } else {
    subjefeVidaEl.classList.add("hidden");
  }

  // Contadores de escudo y disparo activos
  actualizarPowerUpsHUD();
}

/* ---------- Contadores de power-ups activos ---------- */
/* Usa el mismo reloj (Date.now) y el mismo bucle que el juego: no hay
   setInterval ni temporizadores independientes. */
function actualizarTarjetaPowerUp(el, poder, nombre, ahora, enJuego) {
  if (!el || !poder) return;

  const activo = enJuego && poder.activo;
  const restanteMs = poder.expiraEn - ahora;
  const restanteSeg = Math.max(0, Math.ceil(restanteMs / 1000));

  if (!activo || restanteMs <= 0) {
    el.classList.remove("activo", "urgente");
    el.setAttribute("aria-hidden", "true");
    return;
  }

  const duracion = poder.duracion || 1;
  const ratio = Math.max(0, Math.min(1, restanteMs / duracion));

  el.classList.add("activo");
  el.setAttribute("aria-hidden", "false");
  el.classList.toggle("urgente", restanteSeg <= 3);
  el.setAttribute(
    "aria-label",
    `${nombre} activo, ${restanteSeg} segundo${restanteSeg === 1 ? "" : "s"} restante${restanteSeg === 1 ? "" : "s"}`
  );

  el.querySelector(".powerup-hud-tiempo").textContent = `${restanteSeg}s`;
  el.querySelector(".powerup-hud-relleno").style.transform = `scaleX(${ratio})`;
}

function actualizarPowerUpsHUD() {
  const ahora = Date.now();
  const enJuego = !game.gameOver && (estado === "jugando" || estado === "pausado");

  actualizarTarjetaPowerUp(powerupsHUD.escudo, game.player.escudo, "Escudo", ahora, enJuego);
  actualizarTarjetaPowerUp(
    powerupsHUD.disparo,
    game.player.disparoContinuo,
    "Disparo",
    ahora,
    enJuego
  );
}

function ocultarPowerUpsHUD() {
  Object.values(powerupsHUD).forEach((el) => {
    if (!el) return;
    el.classList.remove("activo", "urgente");
    el.setAttribute("aria-hidden", "true");
  });
}

/* ---------- Avisos flotantes ---------- */
function mostrarAviso(texto, duracion = 3000) {
  if (!avisoEl) return;
  avisoEl.textContent = texto;
  avisoEl.classList.remove("hidden");
  // Forzar reflujo para que la transición de entrada se ejecute al salir de display:none
  void avisoEl.offsetWidth;
  avisoEl.classList.add("aviso-visible");

  // Un solo timer: cancela el anterior para no acumular ocultados
  if (avisoTimer) clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => {
    avisoEl.classList.remove("aviso-visible");
    avisoTimer = setTimeout(() => {
      avisoEl.classList.add("hidden");
      avisoTimer = null;
    }, 350);
  }, duracion);
}

/* Muestra el aviso verde de "¡VIDA RESTAURADA!" reiniciando su animación.
   El elemento arranca con `hidden`; hay que quitarlo para que la keyframe corra. */
function mostrarCuracion() {
  if (!avisoCuracionEl) return;
  // Sacar `hidden` para que la animación pueda ejecutarse y reiniciarla
  avisoCuracionEl.classList.remove("hidden");
  avisoCuracionEl.classList.remove("aviso-visible");
  void avisoCuracionEl.offsetWidth; // reflujo: reinicia la keyframe
  avisoCuracionEl.classList.add("aviso-visible");

  // Un solo timer para limpiar al terminar la animación (1.6s)
  if (avisoCuracionTimer) clearTimeout(avisoCuracionTimer);
  avisoCuracionTimer = setTimeout(() => {
    avisoCuracionEl.classList.remove("aviso-visible");
    avisoCuracionEl.classList.add("hidden");
    avisoCuracionTimer = null;
  }, 1600);
}

/* Destello verde sobre la tarjeta de vida cuando se restaura vida */
function destelloVida() {
  vidaEl.classList.remove("curacion");
  void vidaEl.offsetWidth;
  vidaEl.classList.add("curacion");
  setTimeout(() => vidaEl.classList.remove("curacion"), 700);
}

/* ---------- Pantallas ---------- */
function mostrarHistoria() {
  estado = "historia";
  mostrarControlesTactiles(false);
  pantallaInicio.classList.add("hidden");
  pantallaGameOver.classList.add("hidden");
  pantallaPausa.classList.add("hidden");
  pantallaHistoria.classList.remove("hidden");

  iniciarCrawl();

  // La música arranca dentro del gesto del usuario (clic en "Jugar"),
  // que es lo que el navegador exige para permitir audio.
  sound.iniciar();
  sound.cambiarMusica("menu");
}

function saltarIntro() {
  if (estado !== "historia") return;
  btnEmpezarViaje.disabled = false;
  iniciarJuego();
}

function iniciarJuego() {
  estado = "jugando";
  mostrarControlesTactiles(true);
  inicioPausa = 0;
  pantallaHistoria.classList.add("hidden");
  pantallaGameOver.classList.add("hidden");
  pantallaPausa.classList.add("hidden");

  // El cronómetro de juego activo arranca a contar desde que empieza la partida
  game.ultimoTiempoJuego = Date.now();

  sound.iniciar();
  sound.cambiarMusica("nivel");
  reiniciarGuia();
  loop();
}

function mostrarGameOver() {
  estado = "gameover";
  inicioPausa = 0;
  mostrarControlesTactiles(false);
  ocultarPowerUpsHUD();
  scoreFinal.textContent = `Puntuación: ${game.score}`;
  const recordAnterior = leerRecord();
  const record = guardarRecord(game.score);
  recordFinal.textContent = record > recordAnterior
    ? `¡Nuevo récord: ${record} puntos!`
    : `Récord: ${record} puntos — vuelve a intentarlo y supéralo`;
  tiempoFinal.textContent = `Tiempo sobrevivido: ${game.tiempoTranscurrido()}s`;
  enemigosFinales.textContent = `Enemigos: ${game.enemigosDerrotados}`;
  meteoritosFinales.textContent = `Meteoritos: ${game.meteoritosDestruidos}`;
  powerupsFinales.textContent = `Power-ups: ${game.powerupsRecogidos}`;
  cicloFinal.textContent = `Ciclo: ${game.numeroFase}`;
  pantallaGameOver.classList.remove("hidden");
  sound.detenerMusica(); // fade out: la música se apaga en 1,5 s
}

function mostrarVictoriaCiclo() {
  estado = "victoria";
  mostrarControlesTactiles(false);
  cicloVictoria.textContent = `Ciclo ${game.numeroFase - 1} completado`;
  const recordAnterior = leerRecord();
  const recordActual = guardarRecord(game.score);
  if (recordActual > recordAnterior) {
    recordVictoria.textContent = `¡Nuevo récord: ${recordActual} puntos!`;
  } else {
    recordVictoria.textContent = `Récord: ${recordActual} puntos — vuelve a intentarlo y supéralo`;
  }
  pantallaVictoria.classList.remove("hidden");
  sound.pausar();
}

function continuarCiclo() {
  if (estado !== "victoria") return;
  pantallaVictoria.classList.add("hidden");
  game.cicloCompletadoPendiente = false;
  estado = "jugando";
  mostrarControlesTactiles(true);
  game.ultimoTiempoJuego = Date.now();
  sound.reanudar();
  reiniciarGuia();
  loop();
}

function reiniciarJuego() {
  mostrarControlesTactiles(false);
  game.score = 0;
  game.lives = 3;
  game.gameOver = false;
  game.startTime = Date.now();

  // Resetear el jugador a sus valores base (sin arrastrar bonos de vida ni poderes)
  game.player.maxVida = 120;
  game.player.vida = 120;
  game.player.escudo = { activo: false, impactos: 4, expiraEn: 0, duracion: 15000 };
  game.player.disparoContinuo = { activo: false, expiraEn: 0, duracion: 20000 };
  game.player.ultimoDisparo = 0;
  delete game.player.factorDañoDisparo;
  game.player.x = canvas.width / 2 - game.player.width / 2;
  game.player.y = canvas.height - 70;

  game.bullets = [];
  game.enemyBullets = [];
  game.enemies = [];
  game.meteoritos = [];
  game.powerups = [];
  game.subJefes = [];
  game.jefe = null;
  game.enemyTimer = 0;
  game.meteoritoTimer = 0;
  game.powerupTimer = 0;
  game.frameCount = 0;
  game.baseEnemySpeed = 2;
  game.baseMeteoritoSpeed = 2;
  game.baseEnemyInterval = 60;
  game.baseMeteoritoInterval = 90;
  game.numeroFase = 1;
  game.subjefesCiclo = 0;
  game.tiempoJuegoAcumulado = 0;
  game.ultimoTiempoJuego = Date.now();
  game.multiplicadorVidaEnemigos = 1;
  game.multiplicadorDañoEnemigos = 1;
  game.multiplicadorVidaSubjefes = 1;
  game.multiplicadorDañoSubjefes = 1;
  game.avisoTexto = "";
  game.avisoTiempoRestante = 0;
  game.curacionPendiente = 0;
  game.dañoPendiente = 0;
  game.cicloCompletadoPendiente = false;
  game.enemigosDerrotados = 0;
  game.meteoritosDestruidos = 0;
  game.powerupsRecogidos = 0;
  // El aviso del jefe también se reinicia. Sin esto, reiniciar la partida justo
  // después de derrotar al 5º sub-jefe hacía aparecer el jefe apenas arrancaba
  // la partida nueva (el flag quedaba en true de la partida anterior).
  game.mostrandoAvisoJefe = false;
  game.tiempoAvisoJefe = 0;
  game.factorEnemigosActual = 1.0;
  game.ultimoTiempoTransicionEnemigos = Date.now();
  game.powerupInterval = 400;
  delete game.factorEnemigosFase;

  // Resetear rastreo de animaciones
  puntosPrevios = 0;
  vidaPrevia = 120;
  vidasPrevias = 3;
  subjefesPrevios = 0;

  actualizarHUD();

  if (game.dañoPendiente > 0) {
    const marco = document.querySelector(".juego-marco");
    marco?.classList.remove("sacudida-dano");
    void marco?.offsetWidth;
    marco?.classList.add("sacudida-dano");
    setTimeout(() => marco?.classList.remove("sacudida-dano"), 420);
    game.dañoPendiente = 0;
  }

  pantallaGameOver.classList.add("hidden");
  pantallaPausa.classList.add("hidden");
  pantallaHistoria.classList.remove("hidden");
  estado = "historia";

  ocultarPowerUpsHUD();
  iniciarCrawl();

  sound.iniciar();
  sound.cambiarMusica("menu");
}

function pausarJuego() {
  if (estado !== "jugando") return;
  estado = "pausado";
  mostrarControlesTactiles(false);
  inicioPausa = Date.now();
  pantallaPausa.classList.remove("hidden");
  sound.pausar();          // recuerda el paso exacto del secuenciador
  mostrarGuiaCompleta();   // en pausa la guía se ve entera
}

function reanudarJuego() {
  if (estado !== "pausado") return;

  // Congelar los power-ups durante la pausa: se desplaza su vencimiento
  // exactamente el tiempo que estuvo pausado el juego.
  const duracionPausa = inicioPausa ? Date.now() - inicioPausa : 0;
  if (duracionPausa > 0) {
    if (game.player.escudo.activo) game.player.escudo.expiraEn += duracionPausa;
    if (game.player.disparoContinuo.activo) {
      game.player.disparoContinuo.expiraEn += duracionPausa;
    }
  }
  inicioPausa = 0;

  estado = "jugando";
  mostrarControlesTactiles(true);
  // Evitar que el tiempo transcurrido durante la pausa se acumule al cronómetro de jefes
  game.ultimoTiempoJuego = Date.now();
  pantallaPausa.classList.add("hidden");
  sound.reanudar();        // continúa la música donde estaba
  reiniciarGuia();
  loop();
}

/* ---------- Eventos ---------- */
btnJugar.addEventListener("click", mostrarHistoria);
btnSaltarIntro.addEventListener("click", saltarIntro);
btnEmpezarViaje.addEventListener("click", iniciarJuego);
btnReiniciar.addEventListener("click", reiniciarJuego);
btnPausa.addEventListener("click", pausarJuego);
btnReanudar.addEventListener("click", reanudarJuego);
btnReiniciarPausa.addEventListener("click", reiniciarJuego);
btnContinuarCiclo.addEventListener("click", continuarCiclo);

// Pausa con tecla ESC; Saltar con Enter o Espacio en historia
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (estado === "jugando") pausarJuego();
    else if (estado === "pausado") reanudarJuego();
  }
  if ((e.key === "Enter" || e.key === " ") && estado === "historia") {
    saltarIntro();
  }
});

/* ---------- Sonido ---------- */
const btnSonido = document.getElementById("btn-sonido");

// Refleja en el botón el estado real del módulo de audio, que ya leyó la
// preferencia guardada en localStorage al arrancar.
function actualizarBotonSonido() {
  const silenciado = sound.estaSilenciado();
  btnSonido.textContent = silenciado ? "🔇" : "🔊";
  btnSonido.classList.toggle("activo", !silenciado);
  btnSonido.setAttribute("aria-label", silenciado ? "Activar sonido" : "Desactivar sonido");
  btnSonido.setAttribute("aria-pressed", silenciado ? "false" : "true");
}

// El módulo de audio es el único dueño del mute: persiste la preferencia y
// el juego nunca vuelve a activar el sonido por su cuenta.
btnSonido.addEventListener("click", () => {
  sound.silenciar();
  actualizarBotonSonido();
});

/* ---------- Pantalla completa ---------- */
const contenedorJuego = document.getElementById("contenedor-juego");
const btnPantallaCompleta = document.getElementById("btn-pantalla-completa");

function actualizarBotonPantallaCompleta() {
  if (!btnPantallaCompleta) return;
  const activa = document.fullscreenElement === contenedorJuego;
  document.body.classList.toggle("modo-pantalla-completa", activa);
  btnPantallaCompleta.textContent = activa ? "🗗" : "⛶";
  btnPantallaCompleta.setAttribute(
    "aria-label",
    activa ? "Salir de pantalla completa" : "Entrar en pantalla completa"
  );
  btnPantallaCompleta.setAttribute("aria-pressed", activa ? "true" : "false");
  btnPantallaCompleta.classList.toggle("activo", activa);
}

async function alternarPantallaCompleta() {
  if (!contenedorJuego) return;

  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await contenedorJuego.requestFullscreen();
    }
  } catch (error) {
    console.warn("No se pudo cambiar a pantalla completa:", error);
  }
}

if (btnPantallaCompleta && contenedorJuego) {
  btnPantallaCompleta.addEventListener("click", alternarPantallaCompleta);
  document.addEventListener("fullscreenchange", actualizarBotonPantallaCompleta);
  actualizarBotonPantallaCompleta();
}

actualizarBotonSonido();

/* ---------- Guía de controles ---------- */
// La guía de la partida arranca nítida y se atenúa a los 10 segundos para no
// molestar; vuelve a opacidad completa al pasar el mouse (CSS :hover) o al
// pausar (que la deja entera).
const guiaJuego = document.getElementById("guia-controles");
const MS_ATENUAR_GUIA = 10000;
let guiaTimer = null;

function reiniciarGuia() {
  if (!guiaJuego) return;
  guiaJuego.classList.remove("guia-atenuada");
  if (guiaTimer) clearTimeout(guiaTimer);
  guiaTimer = setTimeout(() => {
    guiaJuego.classList.add("guia-atenuada");
    guiaTimer = null;
  }, MS_ATENUAR_GUIA);
}

function mostrarGuiaCompleta() {
  if (!guiaJuego) return;
  if (guiaTimer) {
    clearTimeout(guiaTimer);
    guiaTimer = null;
  }
  guiaJuego.classList.remove("guia-atenuada");
}

/* ---------- Bucle de juego ---------- */
function loop() {
  if (estado !== "jugando") return;

  const tiempoActual = Date.now();

  game.player.handleInput(keys);

  // Disparo del jugador con cadencia (incluye disparo continuo si tiene el poder)
  if (keys[" "]) {
    const bala = game.player.disparar(tiempoActual);
    if (bala) {
      game.bullets.push(bala);
      sound.reproducirEfecto("disparoJugador");
    }
  }

  game.update(tiempoActual);
  game.draw();

  actualizarHUD();

  // Feedback visual de curación: game.js acumula los eventos en curacionPendiente
  if (game.curacionPendiente > 0) {
    mostrarCuracion();
    destelloVida();
    game.curacionPendiente = 0;
  }

  // Mostrar aviso solo cuando cambia el texto (no cada frame)
  if (game.avisoTexto) {
    if (game.avisoTexto !== avisoMostrado) {
      mostrarAviso(game.avisoTexto, game.avisoTiempoRestante);
      avisoMostrado = game.avisoTexto;
    }
  } else {
    avisoMostrado = "";
  }

  if (game.gameOver) {
    mostrarGameOver();
    return;
  }

  if (game.cicloCompletadoPendiente) {
    mostrarVictoriaCiclo();
    return;
  }

  requestAnimationFrame(loop);
}
