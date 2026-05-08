// =============================================
//  main.js — BH Alfajores
//  Lógica completa: catálogo, carrito, pedido,
//  WhatsApp, admin de stock y confirmación de entrega
//  Almacenamiento: localStorage (sin base de datos)
// =============================================

// Borra los productos guardados para que tome los nuevos del código
localStorage.removeItem('bh_productos');
// ══════════════════════════════════════════════
//  CONFIGURACIÓN GENERAL
//  Cambiá estos valores según tu negocio
// ══════════════════════════════════════════════

// Número de WhatsApp al que llega el pedido
// Formato internacional sin + ni espacios: 54 (Argentina) + código de área + número
const NUMERO_WHATSAPP = '5493814486087'; // ← tu número

// Precio del envío cuando el pedido es de 1 solo alfajor
const PRECIO_ENVIO = 500;

// Código secreto para entrar al panel de administración
// Podés cambiarlo por cualquier número o texto que elijas
const CODIGO_ADMIN = '1234';


// ══════════════════════════════════════════════
//  CATÁLOGO DE PRODUCTOS
//  Cada objeto es un alfajor con sus datos
//  Para agregar uno nuevo: copiá un bloque y pegalo
//
//  IMÁGENES: poné el nombre del archivo de tu foto
//  en la propiedad "imagen". La foto tiene que estar
//  en la misma carpeta que este archivo.
//  Ejemplo: "imagen": "alfajor-chocolate.jpg"
//  Si no tenés foto aún dejalo como está ("sin-foto.jpg")
//  y va a mostrar el fondo mostaza del CSS.
// ══════════════════════════════════════════════
const PRODUCTOS_DEFAULT = [
    {
        id: 1,
        nombre: 'Chocolate Intenso',
        descripcion: 'Tapas con doble cacao con relleno de crema bariloche y baño de chocolate semiamargo. La estrella de BH.',
        precio: 3500,
        stock: 10,
        imagen: './imageness/choco.jpeg'// ← reemplazá por tu foto real
    },
    {
        id: 2,
        nombre: 'Doble nuez ',
        descripcion: 'Tapas a base de nuez , relleno de dulce de leche con nueces cobertura de chocolate blanco .',
        precio: 3500,
        stock: 8,
        imagen: './imageness/nuez.jpeg' // ← reemplazá por tu foto real
    },
    {
        id: 3,
        nombre: 'Simple',
        descripcion: 'tapas de masa sablee, relleno de dulce de leche cubierto de glaseado',
        precio: 3500,
        stock: 6,
        imagen: './imageness/simple.jpeg' // ← reemplazá por tu foto real
    },
    {
        id: 4,
        nombre: 'Red velvet',
        descripcion: 'masa de red velvet relleno de crema a base de queso crema cubierto de choco blanco',
        precio: 3500,
        stock: 5,
        imagen: './imageness/red.jpeg' // ← reemplazá por tu foto real
    }
  /*{
    id: 5,
    nombre: 'Clásico de Dulce de Leche',
    descripcion: 'El favorito de siempre. Tapas suaves, mucho dulce de leche y coco rallado.',
    precio: 3500,
    stock: 12,
    imagen: 'clasico.jpg' // ← reemplazá por tu foto real
  }*/
];


// ══════════════════════════════════════════════
//  CARGA DE PRODUCTOS DESDE localStorage
//  Si el admin ya guardó cambios de stock/precio,
//  se usan esos datos. Si no, se usan los de arriba.
// ══════════════════════════════════════════════
function cargarProductos() {
  const guardados = localStorage.getItem('bh_productos');
  if (guardados) {
    return JSON.parse(guardados);
  }
  // Primera vez: guarda los productos por defecto
  localStorage.setItem('bh_productos', JSON.stringify(PRODUCTOS_DEFAULT));
  return PRODUCTOS_DEFAULT;
}

function guardarProductos(productos) {
  localStorage.setItem('bh_productos', JSON.stringify(productos));
}

// Lista activa de productos (se actualiza desde el admin)
let productos = cargarProductos();

// Carrito: objeto donde la clave es el id del producto y el valor la cantidad
// Ejemplo: { 1: 2, 3: 1 } → 2 unidades del producto 1 y 1 del producto 3
let carrito = {};

// Guardamos el carrito pendiente para descontar stock al confirmar entrega
let carritoParaDescontar = {};


// ══════════════════════════════════════════════
//  RENDERIZADO DEL CATÁLOGO
//  Genera las tarjetas de cada alfajor en el HTML
// ══════════════════════════════════════════════
function renderCatalogo() {
  const contenedor = document.getElementById('catalogo');
  contenedor.innerHTML = ''; // limpia antes de redibujar

  productos.forEach(prod => {
    const cantidad = carrito[prod.id] || 0;
    const sinStock = prod.stock === 0;

    // Crea el elemento de la tarjeta
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'card-' + prod.id;

    card.innerHTML = `
      <!-- IMAGEN del alfajor: cambiá prod.imagen en PRODUCTOS_DEFAULT -->
      <img
        class="card-img"
        src="${prod.imagen}"
        alt="${prod.nombre}"
        onerror="this.style.background='#E8C96A'; this.style.display='block';"
      />

      <div class="card-body">
        <!-- Fila: nombre + badge de stock -->
        <div class="card-header-row">
          <h3 class="card-nombre">${prod.nombre}</h3>
          <span class="card-stock ${sinStock ? 'stock-cero' : 'stock-ok'}">
            ${sinStock ? 'Sin stock' : `${prod.stock} disponibles`}
          </span>
        </div>

        <!-- Descripción del alfajor -->
        <p class="card-desc">${prod.descripcion}</p>

        <!-- Fila: precio + controles de cantidad -->
        <div class="card-footer-row">
          <span class="card-precio">$${prod.precio.toLocaleString('es-AR')}</span>

          <!-- Controles para sumar/restar unidades (deshabilitados sin stock) -->
          <div class="controles">
            <button
              class="btn-cantidad"
              onclick="cambiarCantidad(${prod.id}, -1)"
              ${sinStock || cantidad === 0 ? 'disabled style="opacity:0.3"' : ''}
            >−</button>

            <span class="cantidad-num" id="cant-${prod.id}">${cantidad}</span>

            <button
              class="btn-cantidad"
              onclick="cambiarCantidad(${prod.id}, 1)"
              ${sinStock || cantidad >= prod.stock ? 'disabled style="opacity:0.3"' : ''}
            >+</button>
          </div>
        </div>
      </div>
    `;

    contenedor.appendChild(card);
  });
}


// ══════════════════════════════════════════════
//  CAMBIAR CANTIDAD EN EL CARRITO
//  delta: +1 para sumar, -1 para restar
// ══════════════════════════════════════════════
function cambiarCantidad(id, delta) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;

  // Calcula la nueva cantidad respetando límites
  const actual = carrito[id] || 0;
  const nueva = Math.min(Math.max(actual + delta, 0), prod.stock);

  if (nueva === 0) {
    delete carrito[id]; // si llega a 0 lo saca del carrito
  } else {
    carrito[id] = nueva;
  }

  // Redibuja todo para reflejar el cambio
  renderCatalogo();
  renderCarrito();
}


// ══════════════════════════════════════════════
//  RENDERIZADO DEL CARRITO
//  Calcula subtotal, envío y total
//  Muestra u oculta la sección según haya ítems
// ══════════════════════════════════════════════
function renderCarrito() {
  const ids = Object.keys(carrito).filter(id => carrito[id] > 0);
  const carritoSection = document.getElementById('carrito-section');

  // Si el carrito está vacío, oculta la sección
  if (ids.length === 0) {
    carritoSection.style.display = 'none';
    return;
  }

  carritoSection.style.display = 'block';

  const itemsContainer = document.getElementById('carrito-items');
  itemsContainer.innerHTML = '';

  let subtotal = 0;
  let totalUnidades = 0;

  ids.forEach(id => {
    const prod = productos.find(p => p.id === parseInt(id));
    const cant = carrito[id];
    const subtotalProd = prod.precio * cant;
    subtotal += subtotalProd;
    totalUnidades += cant;

    // Crea la fila del ítem en el carrito
    const item = document.createElement('div');
    item.className = 'carrito-item';
    item.innerHTML = `
      <div>
        <div class="carrito-item-nombre">${prod.nombre}</div>
        <div class="carrito-item-detalle">${cant} × $${prod.precio.toLocaleString('es-AR')}</div>
      </div>
      <span style="font-weight:700;color:var(--marron);">$${subtotalProd.toLocaleString('es-AR')}</span>
    `;
    itemsContainer.appendChild(item);
  });

  // Regla de envío: 1 alfajor → $500 / 2 o más → gratis
  const envio = totalUnidades === 1 ? PRECIO_ENVIO : 0;
  const total = subtotal + envio;

  document.getElementById('subtotal').textContent = '$' + subtotal.toLocaleString('es-AR');
  document.getElementById('costo-envio').textContent = envio === 0 ? 'Gratis' : '$' + envio.toLocaleString('es-AR');
  document.getElementById('envio-nota').textContent = totalUnidades === 1 ? '(1 unidad)' : '(2 o más — sin costo)';
  document.getElementById('total').textContent = '$' + total.toLocaleString('es-AR');
}


// ══════════════════════════════════════════════
//  ENVIAR PEDIDO POR WHATSAPP
//  Arma el texto del pedido y abre WhatsApp
// ══════════════════════════════════════════════
function enviarPedido() {
  const ids = Object.keys(carrito).filter(id => carrito[id] > 0);

  if (ids.length === 0) {
    alert('Agregá al menos un alfajor al pedido.');
    return;
  }

  // Lee la forma de pago seleccionada
  const pago = document.querySelector('input[name="pago"]:checked').value;

  // Calcula totales
  let subtotal = 0;
  let totalUnidades = 0;
  let detallePedido = '';

  ids.forEach(id => {
    const prod = productos.find(p => p.id === parseInt(id));
    const cant = carrito[id];
    const subtotalProd = prod.precio * cant;
    subtotal += subtotalProd;
    totalUnidades += cant;
    // Agrega una línea por cada producto al texto del pedido
    detallePedido += `• ${cant}x ${prod.nombre} — $${subtotalProd.toLocaleString('es-AR')}\n`;
  });

  const envio = totalUnidades === 1 ? PRECIO_ENVIO : 0;
  const total = subtotal + envio;

  // ── Armado del mensaje de WhatsApp ──
  // Este es el texto que va a ver el cliente antes de enviarlo
  const mensaje =
    `🍫 *Pedido BH Alfajores*\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `${detallePedido}` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `📦 Subtotal: $${subtotal.toLocaleString('es-AR')}\n` +
    `🚚 Envío: ${envio === 0 ? 'Sin costo' : '$' + envio.toLocaleString('es-AR')}\n` +
    `💰 *TOTAL: $${total.toLocaleString('es-AR')}*\n` +
    `💳 Forma de pago: ${pago}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `¡Hola! Quiero hacer este pedido 😊`;

  // Guarda el carrito actual para poder descontar el stock después
  carritoParaDescontar = { ...carrito };

  // Abre WhatsApp con el mensaje pre-cargado
  const url = 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(mensaje);
  window.open(url, '_blank');

  // Muestra el modal para confirmar la entrega
  setTimeout(() => abrirConfirmacion(), 800);
}


// ══════════════════════════════════════════════
//  LIMPIAR CARRITO
// ══════════════════════════════════════════════
function limpiarCarrito() {
  carrito = {};
  renderCatalogo();
  renderCarrito();
}


// ══════════════════════════════════════════════
//  MODAL CONFIRMACIÓN DE ENTREGA
//  Abre/cierra el modal y descuenta el stock
// ══════════════════════════════════════════════
function abrirConfirmacion() {
  document.getElementById('modal-confirmacion').style.display = 'flex';
  document.getElementById('overlay').style.display = 'block';
}

function cerrarConfirmacion() {
  document.getElementById('modal-confirmacion').style.display = 'none';
  document.getElementById('overlay').style.display = 'none';
}

// Se llama cuando el admin confirma que entregó el pedido
function confirmarEntrega() {
  // Descuenta del stock cada producto del carrito
  Object.keys(carritoParaDescontar).forEach(id => {
    const prod = productos.find(p => p.id === parseInt(id));
    if (prod) {
      prod.stock = Math.max(0, prod.stock - carritoParaDescontar[id]);
    }
  });

  // Guarda el stock actualizado en localStorage
  guardarProductos(productos);

  // Limpia el carrito y cierra el modal
  carrito = {};
  carritoParaDescontar = {};
  cerrarConfirmacion();
  renderCatalogo();
  renderCarrito();

  alert('✅ ¡Entrega confirmada! El stock fue actualizado.');
}


// ══════════════════════════════════════════════
//  PANEL DE ADMINISTRACIÓN
//  Permite modificar stock y precio de cada producto
//  Código de acceso: cambiá CODIGO_ADMIN arriba
// ══════════════════════════════════════════════
function abrirAdmin() {
  // Reinicia el formulario de login
  document.getElementById('admin-codigo').value = '';
  document.getElementById('admin-error').textContent = '';
  document.getElementById('admin-login').style.display = 'block';
  document.getElementById('admin-panel').style.display = 'none';

  document.getElementById('modal-admin').style.display = 'flex';
  document.getElementById('overlay').style.display = 'block';
}

function cerrarAdmin() {
  document.getElementById('modal-admin').style.display = 'none';
  document.getElementById('overlay').style.display = 'none';
}

// Verifica el código secreto del admin
function verificarAdmin() {
  const codigo = document.getElementById('admin-codigo').value.trim();

  if (codigo !== CODIGO_ADMIN) {
    document.getElementById('admin-error').textContent = 'Código incorrecto.';
    return;
  }

  // Código correcto: oculta el login y muestra el panel
  document.getElementById('admin-login').style.display = 'none';
  document.getElementById('admin-panel').style.display = 'block';
  renderAdminProductos();
}

// Genera los controles de admin para cada producto
function renderAdminProductos() {
  const contenedor = document.getElementById('admin-productos');
  contenedor.innerHTML = '';

  productos.forEach(prod => {
    const div = document.createElement('div');
    div.className = 'admin-producto';

    div.innerHTML = `
      <!-- Nombre del producto (solo lectura en el admin) -->
      <p class="admin-producto-nombre">${prod.nombre}</p>

      <div class="admin-fila">
        <!-- Campo: stock disponible -->
        <div class="admin-campo">
          <label>Stock</label>
          <input
            type="number"
            min="0"
            id="admin-stock-${prod.id}"
            value="${prod.stock}"
          />
        </div>

        <!-- Campo: precio unitario -->
        <div class="admin-campo">
          <label>Precio ($)</label>
          <input
            type="number"
            min="0"
            id="admin-precio-${prod.id}"
            value="${prod.precio}"
          />
        </div>
      </div>
    `;

    contenedor.appendChild(div);
  });
}

// Guarda los cambios del admin en localStorage
function guardarAdmin() {
  productos.forEach(prod => {
    const nuevoStock = parseInt(document.getElementById('admin-stock-' + prod.id).value) || 0;
    const nuevoPrecio = parseInt(document.getElementById('admin-precio-' + prod.id).value) || 0;
    prod.stock = Math.max(0, nuevoStock);
    prod.precio = Math.max(0, nuevoPrecio);
  });

  guardarProductos(productos);
  cerrarAdmin();
  renderCatalogo(); // redibuja el catálogo con los nuevos datos
  alert('✅ Cambios guardados correctamente.');
}


// ══════════════════════════════════════════════
//  CERRAR TODO — se usa cuando se hace clic en el overlay
// ══════════════════════════════════════════════
function cerrarTodo() {
  cerrarAdmin();
  cerrarConfirmacion();
}


// ══════════════════════════════════════════════
//  INICIO — renderiza el catálogo al cargar la página
// ══════════════════════════════════════════════
renderCatalogo();
renderCarrito();