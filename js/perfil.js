/**
 * Validación en cliente del formulario de perfil.
 * Simula el envío de sugerencias y reportes de bugs a los desarrolladores.
 */

(function () {
  const form = document.getElementById('form-perfil');
  if (!form) return;

  const estado = document.getElementById('estado-formulario');
  const botonEnviar = form.querySelector('button[type="submit"]');

  const campos = {
    tipo: { id: 'tipo', tipo: 'select' },
    nombre: { id: 'nombre', min: 3 },
    email: { id: 'email', tipo: 'email' },
    mensaje: { id: 'mensaje', min: 10 }
  };

  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function limpiarError(id) {
    const input = document.getElementById(id);
    const error = document.getElementById('error-' + id);
    if (input) {
      input.classList.remove('invalido');
      input.removeAttribute('aria-invalid');
    }
    if (error) error.style.display = 'none';
  }

  function mostrarError(id, mensaje) {
    const input = document.getElementById(id);
    const error = document.getElementById('error-' + id);
    if (input) {
      input.classList.add('invalido');
      input.setAttribute('aria-invalid', 'true');
    }
    if (error) {
      error.textContent = mensaje;
      error.style.display = 'block';
    }
  }

  function validarCampo(id, valor) {
    const campo = campos[id];
    if (!campo) return true;

    if (!valor || valor.trim().length === 0) {
      mostrarError(id, 'Este campo es obligatorio.');
      return false;
    }

    if (campo.tipo === 'email' && !regexEmail.test(valor.trim())) {
      mostrarError(id, 'Ingresá un correo electrónico válido.');
      return false;
    }

    if (campo.min && valor.trim().length < campo.min) {
      mostrarError(id, 'Mínimo ' + campo.min + ' caracteres.');
      return false;
    }

    limpiarError(id);
    return true;
  }

  function validarTodo() {
    let valido = true;
    let primerInvalido = null;

    Object.keys(campos).forEach(function (id) {
      const input = document.getElementById(campos[id].id);
      const valor = input ? input.value : '';
      if (!validarCampo(id, valor)) {
        valido = false;
        if (!primerInvalido && input) primerInvalido = input;
      }
    });

    if (primerInvalido) primerInvalido.focus();
    return valido;
  }

  function limpiarTodo() {
    Object.keys(campos).forEach(function (id) {
      limpiarError(id);
    });
  }

  Object.values(campos).forEach(function (campo) {
    const input = document.getElementById(campo.id);
    if (!input) return;
    const evento = campo.tipo === 'select' ? 'change' : 'input';
    input.addEventListener(evento, function () {
      limpiarError(campo.id);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    estado.textContent = '';
    estado.className = '';

    if (!validarTodo()) {
      estado.textContent = 'Corregí los errores marcados antes de enviar.';
      estado.className = 'error';
      return;
    }

    const tipo = document.getElementById('tipo').value;
    const etiquetas = {
      sugerencia: 'sugerencia',
      bug: 'reporte de bug',
      otro: 'mensaje'
    };

    if (botonEnviar) {
      botonEnviar.disabled = true;
      botonEnviar.textContent = 'Enviando...';
    }
    estado.textContent = 'Enviando tu mensaje a los desarrolladores...';
    estado.className = '';

    // Envío simulado: no hay backend, solo una espera breve para dar feedback.
    setTimeout(function () {
      estado.textContent =
        '¡Gracias! Tu ' + (etiquetas[tipo] || 'mensaje') +
        ' fue registrado. Los desarrolladores lo revisarán.';
      estado.className = 'exito';
      form.reset();
      limpiarTodo();
      if (botonEnviar) {
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Enviar a los desarrolladores';
      }
    }, 900);
  });
})();
