// =============================================
//  recuperar.js — Recuperación de contraseña
//  Paso 1: verifica usuario y abre WhatsApp con código
//  Paso 2: verifica código y actualiza contraseña
// =============================================


// ── Muestra mensajes de error o éxito ──
function mostrarMensaje(texto, tipo) {
  const el = document.getElementById('msg');
  el.textContent = texto;
  el.className = 'msg ' + tipo;
  if (tipo === 'ok') setTimeout(() => { el.textContent = ''; }, 3000);
}


// ── Genera código aleatorio de 6 dígitos ──
function generarCodigo() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}


// ══ PASO 1: Enviar código por WhatsApp ══
// Se ejecuta al presionar "Enviar código por WhatsApp"
function enviarCodigo() {

  const usuario  = document.getElementById('inp-usuario').value.trim();
  const telefono = document.getElementById('inp-telefono').value.trim();

  // Valida que no haya campos vacíos
  if (!usuario || !telefono) {
    mostrarMensaje('Completá todos los campos.', 'error');
    return;
  }

  // Verifica que el usuario exista en localStorage
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');
  if (!usuarios[usuario]) {
    mostrarMensaje('No existe ese usuario.', 'error');
    return;
  }

  // Genera el código y lo guarda temporalmente en localStorage
  // junto con el usuario para verificarlo en el paso 2
  const codigo = generarCodigo();
  localStorage.setItem('recuperacion_pendiente', JSON.stringify({
    usuario,
    codigo
  }));

  /*
   * ── INTEGRACIÓN WHATSAPP ──
   * Abre WhatsApp con el código pre-cargado en el mensaje.
   * El número debe estar en formato internacional sin + ni espacios.
   * Ejemplo Argentina: 5493814486087
   *
   * IMPORTANTE: el usuario ve el mensaje listo y lo envía
   * a su propio número (o al número de soporte).
   * Para envío automático real necesitarías la API de WhatsApp Business.
   */
  const mensaje = encodeURIComponent(
    'Tu código de recuperación de contraseña es: ' + codigo + '\nNo lo compartas con nadie.'
  );
  const urlWhatsApp = 'https://wa.me/' + telefono + '?text=' + mensaje;
  window.open(urlWhatsApp, '_blank');

  // Oculta el paso 1 y muestra el paso 2
  document.getElementById('paso1').style.display = 'none';
  document.getElementById('paso2').style.display = 'block';
  mostrarMensaje('Código enviado. Revisá WhatsApp e ingresalo abajo.', 'ok');
}


// ══ PASO 2: Verificar código y cambiar contraseña ══
// Se ejecuta al presionar "Verificar y cambiar contraseña"
function verificarYCambiar() {

  const codigoIngresado = document.getElementById('inp-codigo').value.trim();
  const pass            = document.getElementById('inp-pass').value;
  const pass2           = document.getElementById('inp-pass2').value;

  // Valida que no haya campos vacíos
  if (!codigoIngresado || !pass || !pass2) {
    mostrarMensaje('Completá todos los campos.', 'error');
    return;
  }

  // Valida que las contraseñas coincidan
  if (pass !== pass2) {
    mostrarMensaje('Las contraseñas no coinciden.', 'error');
    return;
  }

  // Valida longitud mínima
  if (pass.length < 4) {
    mostrarMensaje('La contraseña debe tener al menos 4 caracteres.', 'error');
    return;
  }

  // Recupera los datos guardados en el paso 1
  const pendiente = JSON.parse(localStorage.getItem('recuperacion_pendiente') || 'null');

  if (!pendiente) {
    mostrarMensaje('No hay una recuperación pendiente. Volvé al inicio.', 'error');
    return;
  }

  // Compara el código ingresado con el generado
  if (codigoIngresado !== pendiente.codigo) {
    mostrarMensaje('Código incorrecto. Intentá de nuevo.', 'error');
    return;
  }

  // ── Código correcto: actualiza la contraseña en localStorage ──
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');
  usuarios[pendiente.usuario] = pass;
  localStorage.setItem('usuarios', JSON.stringify(usuarios));

  // Limpia la recuperación pendiente
  localStorage.removeItem('recuperacion_pendiente');

  // Feedback y redirección al login
  mostrarMensaje('¡Contraseña actualizada! Redirigiendo...', 'ok');
  setTimeout(() => {
    // Cambiá esta ruta si tu login está en otra ubicación
    window.location.href = '../login/login.html';
  }, 2000);
}


// ── Vuelve al paso 1 si el usuario se equivocó ──
function volverPaso1() {
  document.getElementById('paso2').style.display = 'none';
  document.getElementById('paso1').style.display = 'block';
  document.getElementById('msg').textContent = '';
  localStorage.removeItem('recuperacion_pendiente');
}