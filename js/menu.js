/**
 * Menú de navegación responsive.
 * En pantallas pequeñas la navegación arranca cerrada y se abre con el botón.
 */

(function () {
  const btnMenu = document.getElementById('btn-menu');
  const nav = document.getElementById('nav-principal');
  if (!btnMenu || !nav) return;

  const mediaMovil = window.matchMedia('(max-width: 768px)');

  function cerrarMenu() {
    btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.setAttribute('aria-label', 'Abrir menú de navegación');
    nav.hidden = true;
  }

  function ajustarSegunPantalla() {
    if (mediaMovil.matches) {
      cerrarMenu();
    } else {
      nav.hidden = false;
      btnMenu.setAttribute('aria-expanded', 'false');
      btnMenu.setAttribute('aria-label', 'Abrir menú de navegación');
    }
  }

  btnMenu.addEventListener('click', function () {
    const abierto = btnMenu.getAttribute('aria-expanded') === 'true';
    btnMenu.setAttribute('aria-expanded', String(!abierto));
    btnMenu.setAttribute('aria-label', abierto ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
    nav.hidden = abierto;
  });

  if (typeof mediaMovil.addEventListener === 'function') {
    mediaMovil.addEventListener('change', ajustarSegunPantalla);
  } else if (typeof mediaMovil.addListener === 'function') {
    mediaMovil.addListener(ajustarSegunPantalla);
  }

  ajustarSegunPantalla();
})();
