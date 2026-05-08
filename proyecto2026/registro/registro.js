// =============================================
//  registro.js — Lógica de registro de usuario
//  Almacenamiento: localStorage (sin base de datos)
// =============================================


// ── Mostrar mensajes de error o éxito en pantalla ──
function mostrarMensaje(texto, tipo) {
  const el = document.getElementById('msg');
  el.textContent = texto;
  el.className = 'msg ' + tipo;
  if (tipo === 'ok') setTimeout(() => { el.textContent = ''; }, 3000);
}


// ── Generar código aleatorio de 6 dígitos ──
function generarCodigo() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}


// ── ENVIAR CÓDIGO DE VERIFICACIÓN ──
// Se ejecuta al hacer clic en "Enviar código de verificación"
function enviarCodigo() {

  // Leer todos los campos del formulario
  const nombre    = document.getElementById('inp-nombre').value.trim();
  const apellido  = document.getElementById('inp-apellido').value.trim();
  const usuario   = document.getElementById('inp-usuario').value.trim();
  const pass      = document.getElementById('inp-pass').value;
  const pass2     = document.getElementById('inp-pass2').value;
  const telefono  = document.getElementById('inp-telefono').value.trim();

  // Validar que no haya campos vacíos
  if (!nombre || !apellido || !usuario || !pass || !pass2 || !telefono) {
    mostrarMensaje('Completá todos los campos.', 'error');
    return;
  }

  // Validar que las contraseñas coincidan
  if (pass !== pass2) {
    mostrarMensaje('Las contraseñas no coinciden.', 'error');
    return;
  }

  // Validar que el usuario no exista ya en localStorage
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');
  if (usuarios[usuario]) {
    mostrarMensaje('Ese nombre de usuario ya está en uso.', 'error');
    return;
  }

  // Guardar temporalmente los datos del formulario en localStorage
  // (se confirman definitivamente solo cuando el código sea verificado)
  const codigo = generarCodigo();
  localStorage.setItem('registro_pendiente', JSON.stringify({
    nombre, apellido, usuario, pass, telefono, codigo
  }));

  /*
   * ── INTEGRACIÓN WHATSAPP ──
   *
   * Aquí se abre WhatsApp con un mensaje pre-cargado que contiene el código.
   * El número debe tener formato internacional sin + ni espacios.
   * Ejemplo: Argentina 011-1234-5678 → 5491112345678
   *
   * IMPORTANTE: Esto NO envía el mensaje automáticamente.
   * El usuario verá la ventana de WhatsApp con el mensaje listo
   * y deberá enviárselo a sí mismo (o a un número de soporte).
   *
   * Para envío automático real necesitarías la API oficial de
   * WhatsApp Business (requiere servidor y aprobación de Meta).
   *
   * ── CÓMO CONECTAR CON UN SERVICIO REAL ──
   * Reemplazá el bloque window.open(...) por una llamada fetch()
   * a tu backend que use Twilio, Meta Cloud API, etc.
   * Ejemplo:
   *   fetch('/api/enviar-codigo', {
   *     method: 'POST',
   *     body: JSON.stringify({ telefono, codigo })
   *   });
   */
  const mensaje = encodeURIComponent(
    'Tu código de verificación es: ' + codigo + '\nNo lo compartas con nadie.'
  );
  const urlWhatsApp = 'https://wa.me/' + telefono + '?text=' + mensaje;
  window.open(urlWhatsApp, '_blank');

  // Mostrar la sección de verificación que estaba oculta
  // (el div con id="seccion-verificacion" en el HTML)
  mostrarVerificacion();
  mostrarMensaje('Código generado. Revisá WhatsApp e ingresalo abajo.', 'ok');
}


// ── Mostrar la sección de verificación en la misma página ──
// Si querés redirigir a otra página, reemplazá el contenido por:
//   window.location.href = 'verificacion.html';
function mostrarVerificacion() {
  document.getElementById('seccion-verificacion').style.display = 'flex';
}


// ── VERIFICAR CÓDIGO ──
// Se ejecuta al hacer clic en "Verificar y crear cuenta"
function verificarCodigo() {

  // Leer el código ingresado por el usuario
  const codigoIngresado = document.getElementById('inp-codigo').value.trim();

  // Recuperar los datos guardados temporalmente
  const pendiente = JSON.parse(localStorage.getItem('registro_pendiente') || 'null');

  if (!pendiente) {
    mostrarMensaje('No hay un registro pendiente. Volvé al inicio.', 'error');
    return;
  }

  // Comparar el código ingresado con el generado
  if (codigoIngresado !== pendiente.codigo) {
    mostrarMensaje('Código incorrecto. Intentá de nuevo.', 'error');
    return;
  }

  // ── Código correcto: guardar el usuario en localStorage ──
  // Recuperar lista actual de usuarios
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');

  // Agregar el nuevo usuario (guardamos nombre, apellido y teléfono también)
  usuarios[pendiente.usuario] = pendiente.pass;

  // También guardar perfil extendido en una clave separada
  const perfiles = JSON.parse(localStorage.getItem('perfiles') || '{}');
  perfiles[pendiente.usuario] = {
    nombre:    pendiente.nombre,
    apellido:  pendiente.apellido,
    telefono:  pendiente.telefono
  };

  // Escribir todo en localStorage
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  localStorage.setItem('perfiles', JSON.stringify(perfiles));

  // Limpiar el registro pendiente (ya no se necesita)
  localStorage.removeItem('registro_pendiente');

  // Feedback y redirección al login
  mostrarMensaje('¡Cuenta creada! Redirigiendo...', 'ok');
  setTimeout(() => { window.location.href ='../login/login.html'; }, 1500);
}