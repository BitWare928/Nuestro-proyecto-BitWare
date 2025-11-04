console.log("ServiciOS cargado correctamente");

// Lista de usuarios registrados (para demo)
const usuariosRegistrados = [
  { email: "admin@gmail.com", clave: "123", rol: "admin" },
  { email: "proveedor@gmail.com", clave: "123", rol: "proveedor" },
  { email: "cliente@gmail.com", clave: "123", rol: "cliente" }
];

// Datos de proveedores de ejemplo
const dataProveedores = {
  jardinero: [
    { 
      nombre: 'Juan Pérez', 
      descripcion: 'Plomero Experto en reparaciones urgentes.', 
      img: '../Imagenes/Image1.png',
      zona: 'La Paz',
      calificacion: 4.8
    },
    { 
      nombre: 'Luz Verde', 
      descripcion: 'Paisajismo y poda profesional', 
      img: 'https://cdn-icons-png.flaticon.com/512/847/847969.png',
      zona: 'Las Piedras',
      calificacion: 2.9
    }
  ],
  electricista: [
    { 
      nombre: 'Ana Torres', 
      descripcion: 'Electricista con 5 años de experiencia', 
      img: '../Imagenes/Image2.png',
      zona: 'La Paz',
      calificacion: 4.9
    }
  ],
  pintor: [
    { 
      nombre: 'Gonzalo Hernandez', 
      descripcion: 'Interiores y exteriores', 
      img: 'https://cdn-icons-png.flaticon.com/512/847/847969.png',
      zona: 'Las Piedras',
      calificacion: 2.5
    }
  ]
};

// Variables globales para filtros
let categoriasSeleccionadas = [];
let zonaFiltro = 'Todos';
let calificacionFiltro = 'todos';

function toggleMenu() {
  const menu = document.getElementById("menu");
  menu.classList.toggle("hidden");
}

window.addEventListener("DOMContentLoaded", () => {
  const estaLogueado = localStorage.getItem("logueado") === "true";

  if (!estaLogueado && window.location.pathname.includes("main.html")) {
    window.location.href = "login.html";
  }

  if (estaLogueado) {
    const loginLink = document.querySelector('a[href="login.html"]');
    const registerLink = document.querySelector('a[href="register.html"]');
    const logoutBtn = document.getElementById("logoutBtn");

    if (loginLink) loginLink.style.display = "none";
    if (registerLink) registerLink.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "inline-block";

    // Mostrar campana de notificaciones
    const notificationBell = document.querySelector('.notification-bell');
    if (notificationBell) {
        notificationBell.style.display = "block";
    }
  } else {
    // Ocultar campana si no está logueado
    const notificationBell = document.querySelector('.notification-bell');
    if (notificationBell) {
        notificationBell.style.display = "none";
    }
  }
});

function logout() {
  localStorage.removeItem("logueado");
  localStorage.removeItem("rolUsuario");
  localStorage.removeItem("emailUsuario");
  localStorage.removeItem("nombreUsuario");
  localStorage.removeItem("localidadUsuario");
  window.location.href = "index.html";
}

// Funciones de filtros (compatibles con el nuevo sistema)
function toggleCategoria(checkbox) {
  const categoria = checkbox.value.toLowerCase();

  if (checkbox.checked) {
    if (!categoriasSeleccionadas.includes(categoria)) {
      categoriasSeleccionadas.push(categoria);
    }
  } else {
    categoriasSeleccionadas = categoriasSeleccionadas.filter(cat => cat !== categoria);
  }

  actualizarProveedores();
}

function filtrarPorZona() {
  const select = document.querySelector('select');
  zonaFiltro = select.value;
  actualizarProveedores();
}

function filtrarPorCalificacion() {
  const radios = document.querySelectorAll('input[name="rating"]');
  radios.forEach(radio => {
    if (radio.checked) {
      calificacionFiltro = radio.value;
    }
  });
  actualizarProveedores();
}

// Función actualizada que llama al sistema dinámico
function actualizarProveedores() {
  // Esta función ahora llama al sistema dinámico de servicios
  if (typeof filtrarServicios === 'function') {
    filtrarServicios();
  }
}

// Inicializar eventos cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  const checkboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => toggleCategoria(cb));
  });

  // Inicializar filtro de zona
  const select = document.querySelector('select');
  if (select) {
    select.addEventListener('change', filtrarPorZona);
  }

  // Inicializar filtros de calificación
  const radios = document.querySelectorAll('input[name="rating"]');
  radios.forEach(radio => {
    radio.addEventListener('change', filtrarPorCalificacion);
  });
});

// Función de login para demo (se mantiene por compatibilidad)
function iniciarSesion() {
  const email = document.getElementById("email").value;
  const clave = document.getElementById("clave").value;

  // Buscar usuario en la lista
  const usuario = usuariosRegistrados.find(
    u => u.email === email && u.clave === clave
  );

  if (usuario) {
    localStorage.setItem("logueado", "true");
    localStorage.setItem("rolUsuario", usuario.rol);
    localStorage.setItem("emailUsuario", usuario.email);
    window.location.href = "main.html";
  } else {
    const error = document.getElementById("mensaje-error");
    if (error) {
      error.textContent = "Correo o contraseña incorrectos.";
    }
  }

  return false;
}

window.addEventListener("DOMContentLoaded", () => {
  const estaLogueado = localStorage.getItem("logueado") === "true";

  // Cambiar enlaces a main.html si está logueado
  if (estaLogueado) {
    const links = document.querySelectorAll('a[href="index.html"]');
    links.forEach(link => {
      link.setAttribute("href", "main.html");
    });

    // Mostrar el menú de usuario solo si está logueado
    const userMenu = document.getElementById("userMenu");
    if (userMenu) {
      userMenu.style.display = "inline-block";
    }
  } else {
    // Ocultar userMenu si no está logueado
    const userMenu = document.getElementById("userMenu");
    if (userMenu) {
      userMenu.style.display = "none";
    }
  }
});

// ACTIVAR DESPLEGABLE DE AVATAR
document.addEventListener("DOMContentLoaded", () => {
  const avatar = document.querySelector(".user-avatar");
  const dropdown = document.getElementById("userDropdown");

  if (avatar && dropdown) {
    avatar.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("hidden");
    });

    // Cierra el menú si se hace click fuera
    document.addEventListener("click", (e) => {
      if (!avatar.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add("hidden");
      }
    });
  }
});

function toggleNotifications() {
  const dropdown = document.getElementById('notificationDropdown');
  dropdown.classList.toggle('hidden');
}

// cerrar al hacer clic fuera
window.addEventListener('click', function (e) {
  const bell = document.querySelector('.notification-bell');
  const dropdown = document.getElementById('notificationDropdown');
  if (dropdown && bell && !dropdown.contains(e.target) && !bell.contains(e.target)) {
    dropdown.classList.add('hidden');
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const rol = localStorage.getItem("rolUsuario");
  const perfilLink = document.querySelector('a[href="perfil.html"]');

  // Todos los roles usan el mismo perfil.html dinámico
  if (perfilLink && rol) {
    perfilLink.setAttribute("href", "perfil.html");
  }
});

function abrirModal() {
  const modal = document.getElementById("modalModeracion");
  if (modal) {
    modal.classList.add("active");
  }
}

function cerrarModal() {
  const modal = document.getElementById("modalModeracion");
  if (modal) {
    modal.classList.remove("active");
  }
}

// Cerrar modal al hacer clic fuera del contenido
const modalModeracion = document.getElementById("modalModeracion");
if (modalModeracion) {
  modalModeracion.addEventListener("click", function (e) {
    if (e.target === this) {
      cerrarModal();
    }
  });
}
