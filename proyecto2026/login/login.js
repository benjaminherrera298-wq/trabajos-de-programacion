/*
 * EQUIVALENTE EN JAVA (Spring Boot + BCrypt)
 *
 * public class AuthService {
 *   private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
 *   private final Map<String, String> usuarios = new HashMap<>();
 *
 *   public String registrar(String usuario, String password) {
 *     if (usuarios.containsKey(usuario)) return "Usuario ya existe.";
 *     usuarios.put(usuario, encoder.encode(password));
 *     return "Registrado correctamente.";
 *   }
 *
 *   public boolean login(String usuario, String password) {
 *     if (!usuarios.containsKey(usuario)) return false;
 *     return encoder.matches(password, usuarios.get(usuario));
 *   }
 *
 *   public String recuperar(String usuario) {
 *     if (!usuarios.containsKey(usuario)) return "No existe ese usuario.";
 *     return "Email de recuperación enviado a: " + usuario;
 *   }
 * }
 */

// Cargar usuarios demo si no hay ninguno guardado
/*if (!localStorage.getItem('usuarios')) {
  localStorage.setItem('usuarios', JSON.stringify({
    admin: '1234',
    usuario: 'abc123'
  }));
}

function mostrarMensaje(texto, tipo) {
  const el = document.getElementById('msg');
  el.textContent = texto;
  el.className = 'msg ' + tipo;
  if (tipo === 'ok') setTimeout(() => { el.textContent = ''; }, 3000);
}

function handleLogin() {
  const usuario = document.getElementById('inp-user').value.trim();
  const pass = document.getElementById('inp-pass').value;

  if (!usuario || !pass) {
    mostrarMensaje('Completá todos los campos.', 'error');
    return;
  }

  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');

  if (!usuarios[usuario]) {
    mostrarMensaje('Usuario no encontrado.', 'error');
    return;
  }

  if (usuarios[usuario] !== pass) {
    mostrarMensaje('Contraseña incorrecta.', 'error');
    return;
  }

  mostrarMensaje('¡Bienvenido, ' + usuario + '!', 'ok');
  // window.location.href = 'panel.html'; // descomentar cuando tengas el panel
}

function goRegister() {
  mostrarMensaje('Redirigiendo a crear cuenta...', 'ok');
  // window.location.href = 'registro.html'; // descomentar cuando tengas el registro
}

function handleForgot() {
  const usuario = document.getElementById('inp-user').value.trim();
  if (!usuario) { mostrarMensaje('Ingresá tu usuario primero.', 'error'); return; }
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');
  if (!usuarios[usuario]) { mostrarMensaje('No existe ese usuario.', 'error'); return; }
  mostrarMensaje('Se enviaría un mail de recuperación.', 'ok');
}*/
// Cargar usuarios demo si no hay ninguno guardado
if (!localStorage.getItem('usuarios')) {
  localStorage.setItem('usuarios', JSON.stringify({
    admin: '1234',
    usuario: 'abc123'
  }));
}

function mostrarMensaje(texto, tipo) {
  const el = document.getElementById('msg');
  el.textContent = texto;
  el.className = 'msg ' + tipo;
  if (tipo === 'ok') setTimeout(() => { el.textContent = ''; }, 3000);
}

function handleLogin() {
  const usuario = document.getElementById('inp-user').value.trim();
  const pass = document.getElementById('inp-pass').value;

  if (!usuario || !pass) {
    mostrarMensaje('Completá todos los campos.', 'error');
    return;
  }

  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');

  if (!usuarios[usuario]) {
    mostrarMensaje('Usuario no encontrado.', 'error');
    return;
  }

  if (usuarios[usuario] !== pass) {
    mostrarMensaje('Contraseña incorrecta.', 'error');
    return;
  }

  mostrarMensaje('¡Bienvenido, ' + usuario + '!', 'ok');
  // setTimeout(() => { window.location.href = 'panel.html'; }, 1000);
}

function goRegister() {
  window.location.href = '../registro/registro.html';
}
/*function handleLogin() {
  window.location.href = '../pagina principal/index.html';
}*/

function handleLogin() {
  const usuario = document.getElementById('inp-user').value.trim();
  const pass = document.getElementById('inp-pass').value;

  if (!usuario || !pass) {
    mostrarMensaje('Completá todos los campos.', 'error');
    return;
  }

  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');

  if (!usuarios[usuario]) {
    mostrarMensaje('Usuario no encontrado.', 'error');
    return;
  }

  if (usuarios[usuario] !== pass) {
    mostrarMensaje('Contraseña incorrecta.', 'error');
    return;
  }

  mostrarMensaje('¡Bienvenido, ' + usuario + '!', 'ok');
  setTimeout(() => {
    window.location.href = '../pagina principal/index.html';
  }, 1000);
}















function handleForgot() {
  const usuario = document.getElementById('inp-user').value.trim();
  if (!usuario) { mostrarMensaje('Ingresá tu usuario primero.', 'error'); return; }
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '{}');
  if (!usuarios[usuario]) { mostrarMensaje('No existe ese usuario.', 'error'); return; }
  mostrarMensaje('Se enviaría un mail de recuperación.', 'ok');
}

// ESTO es lo que tenés ahora — borralo y reemplazalo por esto:
function handleForgot() {
  window.location.href = '../recuperacion/recuperacion.html';
}