# Juego de Naves 2D

Juego de naves espaciales en HTML, CSS y JavaScript puro (módulos ES, sin frameworks).

## Estructura

```
juego-naves/
├── index.html
├── galeria.html      # galería de naves y power-ups
├── perfil.html       # equipo, sugerencias y reportes de bugs
├── contacto.html     # redirección a perfil.html
├── css/
│   ├── base.css        # reset, body, layout del juego y pantalla completa
│   ├── ui.css          # puntuación, vida, tiempo y power-ups activos
│   ├── overlay.css     # pantallas (inicio, historia, game over)
│   ├── historia.css    # texto de la odisea
│   ├── controles.css   # guía de teclas en CSS puro
│   └── paginas.css     # navegación, galería, perfil y formulario
├── js/
│   ├── main.js         # bucle, input, pantallas y pantalla completa
│   ├── menu.js         # menú de navegación responsive
│   ├── perfil.js       # validación y envío simulado de sugerencias/bugs
│   ├── game.js         # orquesta todo el juego
│   ├── player.js       # nave del jugador, vida y poderes
│   ├── bullet.js       # disparos del jugador
│   ├── enemyBullet.js  # disparos enemigos
│   ├── enemy.js        # naves enemigas (vida 100, disparan, sueltan power-ups)
│   ├── meteorito.js    # meteoritos
│   ├── powerup.js      # power-ups (escudo, disparo continuo, vida)
│   └── sound.js        # efectos y música de fondo
├── assets/
│   ├── images/
│   │   ├── Nave-espacial.svg      # nave del jugador
│   │   ├── navecita_enemiga.svg   # nave enemiga
│   │   ├── roca-espacial.svg      # meteorito
│   │   └── fondo-espacial.svg     # fondo galáctico
│   └── sounds/
│       ├── shoot_player.wav
│       ├── shoot_enemy.wav
│       ├── explosion_enemy.wav
│       ├── explosion_asteroid.wav
│       ├── hit.wav
│       ├── game_over.wav
│       ├── powerup.wav
│       ├── bgm_menu.mp3
│       └── bgm_level.mp3
└── README.md
```

## Cómo correrlo

Abrí `juego-naves/index.html` en tu navegador (o con Live Server de VS Code por los módulos ES).

## Controles

- Flecha izquierda / `A`: moverse a la izquierda.
- Flecha derecha / `D`: moverse a la derecha.
- Espacio: disparar (se puede mantener presionado para disparo rápido si tenés el poder).
- `Esc`: pausar o reanudar la partida.
- Botón `⛶`: entrar o salir de pantalla completa.
- En pantallas pequeñas el HUD y la guía se acomodan a los lados para evitar el scroll.

## Páginas

- **Jugar:** juego principal y pantalla completa.
- **Galería:** naves, jefes, meteoritos y power-ups.
- **Perfil:** información de los dos desarrolladores y formulario simulado para sugerencias o reportes de bugs.

## Jugabilidad

- **Vida del jugador:** 120 HP. Si llega a 0, perdés una vida (3 iniciales) y se recupera al máximo.
- **Sub-jefes:** el primero aparece después de 1:30, y los siguientes después de 30 segundos.
- **Jefe final:** aparece después de derrotar cinco sub-jefes. Al vencerlo comienza un ciclo nuevo.
- **Naves enemigas:** tienen 100 HP y disparan hacia abajo.
- **Meteoritos:** dañan al jugador al chocar.
- **Power-ups** que caen del cielo:
  - 🛡️ **Escudo:** absorbe 4 impactos y dura 15 segundos.
  - ⚡ **Disparo continuo:** dispará muy rápido durante 20 segundos.
  - ❤️ **Vida extra:** recuperás 1 vida.

## Sonidos

El navegador bloquea el audio hasta la primera interacción. Hacé clic en cualquier lado para desbloquearlo. Usá el botón 🔊 arriba a la derecha para activar/desactivar.
