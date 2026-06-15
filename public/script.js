/* =============================================================
   Capturamos los elementos del DOM
   ============================================================= */
const formulario  = document.getElementById('formulario');
const mensaje     = document.getElementById('mensaje');
const botonEnviar = document.getElementById('botonEnviar');

const nombre = document.getElementById('nombre');
const correo = document.getElementById('correo');
const clave  = document.getElementById('clave');

const errorNombre = document.getElementById('errorNombre');
const errorCorreo = document.getElementById('errorCorreo');
const errorClave  = document.getElementById('errorClave');

const botonOjo = document.getElementById('botonOjo');
const iconoOjo = document.getElementById('iconoOjo');

// SVG del ojo abierto
const ojoAbierto = `
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
  <circle cx="12" cy="12" r="3"/>
`;

// SVG del ojo tachado (oculto)
const ojoTachado = `
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
  <line x1="1" y1="1" x2="23" y2="23"/>
`;

/* =============================================================
   FUNCIONALIDAD 1 — Mostrar / ocultar contraseña
   Cambiamos el atributo "type" del input entre password y text,
   y cambiamos el icono SVG según el estado.
   ============================================================= */
botonOjo.addEventListener('click', () => {
  const visible = clave.type === 'text';
  clave.type = visible ? 'password' : 'text';
  iconoOjo.innerHTML = visible ? ojoAbierto : ojoTachado;
  botonOjo.setAttribute(
    'aria-label',
    visible ? 'Mostrar contraseña' : 'Ocultar contraseña'
  );
});

/* =============================================================
   FUNCIONALIDAD 2 — Validación en vivo de cada campo
   ============================================================= */

// Función auxiliar: revisa el formato del correo con una expresión regular
function correoValido(valor) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(valor);
}

// Función auxiliar: marca un campo como inválido y muestra el mensaje
function marcarError(input, spanError, texto) {
  input.classList.add('invalido');
  spanError.textContent = texto;
}

// Función auxiliar: marca un campo como válido y borra el mensaje
function limpiarError(input, spanError) {
  input.classList.remove('invalido');
  spanError.textContent = '';
}

// Validación del NOMBRE
nombre.addEventListener('input', () => {
  if (nombre.value.trim().length < 3) {
    marcarError(nombre, errorNombre, 'El nombre debe tener al menos 3 caracteres.');
  } else {
    limpiarError(nombre, errorNombre);
  }
});

// Validación del CORREO
correo.addEventListener('input', () => {
  if (!correoValido(correo.value)) {
    marcarError(correo, errorCorreo, 'Ingresa un correo válido (ejemplo@dominio.com).');
  } else {
    limpiarError(correo, errorCorreo);
  }
});

// Validación de la CONTRASEÑA
clave.addEventListener('input', () => {
  if (clave.value.length < 6) {
    marcarError(clave, errorClave, 'Debe tener al menos 6 caracteres.');
  } else {
    limpiarError(clave, errorClave);
  }
});


formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const esValido =
    formulario.checkValidity() &&
    nombre.value.trim().length >= 3 &&
    correoValido(correo.value) &&
    clave.value.length >= 6;

  if (!esValido) {
    mensaje.textContent = 'Revisa los campos: hay datos incompletos o incorrectos.';
    mensaje.className = 'mensaje activo error';
    return;
  }

  // Enviamos los datos al backend
  botonEnviar.disabled = true;
  botonEnviar.querySelector('span').textContent = 'Enviando...';

  const datos = Object.fromEntries(new FormData(formulario));
  
  // Transformar el checkbox "terminos" a booleano antes de enviar si prefieres enviar JSON
  // o podemos enviar como URLSearchParams. Usaremos JSON:
  if (datos.terminos === 'on') datos.terminos = true;

  fetch('/api/suscriptores', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(datos)
  })
  .then(respuesta => respuesta.json())
  .then(data => {
    if (data.error) {
      // Manejar error desde el backend (ej. correo duplicado)
      mensaje.textContent = 'Hubo un error: ' + data.error;
      mensaje.className = 'mensaje activo error';
    } else {
      // Éxito
      mensaje.textContent =
        `Gracias por suscribirte, ${datos.nombre}. ` +
        `Te enviaremos el boletín a ${datos.correo} (${datos.frecuencia}).`;
      mensaje.className = 'mensaje activo exito';
      formulario.reset();
    }
  })
  .catch(error => {
    mensaje.textContent = 'Error de conexión con el servidor.';
    mensaje.className = 'mensaje activo error';
  })
  .finally(() => {
    botonEnviar.disabled = false;
    botonEnviar.querySelector('span').textContent = 'Suscribirme';
    mensaje.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});
