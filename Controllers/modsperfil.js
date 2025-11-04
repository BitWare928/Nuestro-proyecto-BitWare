// Funciones para modificar perfil
function abrirModificarPerfil() {
    // Cargar datos actuales del usuario
    cargarDatosUsuario();
    document.getElementById("modalModificarPerfil").classList.add("active");
}

function cerrarModificarPerfil() {
    document.getElementById("modalModificarPerfil").classList.remove("active");
}

function cargarDatosUsuario() {
    // En una implementación real, harías una petición al servidor
    // Por ahora usaremos datos del localStorage o haremos una petición
    const email = localStorage.getItem("emailUsuario");
    
    if (email) {
        // Aquí deberías hacer una petición al servidor para obtener los datos
        // Por ahora los dejamos vacíos
        document.getElementById("modEmail").value = email;
    }
}

async function modificarPerfil(event) {
    event.preventDefault();
    
    const usuario = document.getElementById("modUsuario").value;
    const email = document.getElementById("modEmail").value;
    const cedula = document.getElementById("modCedula").value;
    const claveActual = document.getElementById("modClaveActual").value;
    const nuevaClave = document.getElementById("modNuevaClave").value;

    try {
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/modificar_perfil.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                usuario,
                email,
                cedula,
                claveActual,
                nuevaClave,
                emailActual: localStorage.getItem("emailUsuario")
            })
        });

        const result = await response.json();

        if (result.success) {
            alert("Perfil actualizado correctamente");
            localStorage.setItem("emailUsuario", email);
            cerrarModificarPerfil();
            
            // Recargar la página para reflejar cambios
            window.location.reload();
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert("Error de conexión con el servidor");
    }
}

// Funciones para eliminar cuenta
function abrirEliminarCuenta() {
    document.getElementById("modalEliminarCuenta").classList.add("active");
}

function cerrarEliminarCuenta() {
    document.getElementById("modalEliminarCuenta").classList.remove("active");
}

async function eliminarCuenta(event) {
    event.preventDefault();
    
    const confirmarClave = document.getElementById("confirmarClave").value;
    const email = localStorage.getItem("emailUsuario");

    if (!confirm("¿ESTÁS ABSOLUTAMENTE SEGURO? Esta acción eliminará permanentemente tu cuenta y todos tus datos.")) {
        return false;
    }

    try {
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/eliminar_cuenta.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                clave: confirmarClave
            })
        });

        const result = await response.json();

        if (result.success) {
            alert("Cuenta eliminada correctamente");
            logout(); // Cerrar sesión y redirigir
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert("Error de conexión con el servidor");
    }
}

// Cerrar modales al hacer clic fuera
document.addEventListener("click", function (e) {
    const modalModificar = document.getElementById("modalModificarPerfil");
    const modalEliminar = document.getElementById("modalEliminarCuenta");
    
    if (e.target === modalModificar) {
        cerrarModificarPerfil();
    }
    if (e.target === modalEliminar) {
        cerrarEliminarCuenta();
    }
});
