// Función para iniciar sesión
async function iniciarSesion() {
    event.preventDefault();
    
    const email = document.getElementById("email").value;
    const clave = document.getElementById("clave").value;
    const mensajeError = document.getElementById("mensaje-error");
    
    // Validar que los campos no estén vacíos
    if (!email || !clave) {
        if (mensajeError) {
            mensajeError.textContent = "Por favor completa email y contraseña";
            mensajeError.style.display = "block";
        }
        return false;
    }
    
    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        if (mensajeError) {
            mensajeError.textContent = "Por favor ingresa un email válido";
            mensajeError.style.display = "block";
        }
        return false;
    }
    
    try {
        // Mostrar estado de carga
        const submitBtn = document.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Cargando...";
        }
        
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, clave })
        });
        
        // Leer la respuesta como texto primero para evitar errores de parseo
        const responseText = await response.text();
        console.log('Respuesta del servidor:', responseText);
        
        // Validar que la respuesta no esté vacía
        if (!responseText || responseText.trim() === '') {
            throw new Error('La respuesta del servidor está vacía');
        }
        
        // Intentar parsear como JSON
        let result;
        try {
            result = JSON.parse(responseText);
        } catch (e) {
            console.error('Error al parsear JSON:', e);
            throw new Error('La respuesta del servidor no es válida (JSON inválido)');
        }
        
        // Validar que result tenga la estructura esperada
        if (typeof result.success === 'undefined') {
            throw new Error('La respuesta no contiene el campo "success"');
        }
        
        if (result.success) {
            // Login exitoso
            if (!result.data || !result.data.email || !result.data.rol) {
                throw new Error('La respuesta no contiene los datos necesarios');
            }
            
            // Guardar datos en localStorage
            localStorage.setItem("logueado", "true");
            localStorage.setItem("rolUsuario", result.data.rol);
            localStorage.setItem("emailUsuario", result.data.email);
            localStorage.setItem("nombreUsuario", result.data.usuario);
            localStorage.setItem("localidadUsuario", result.data.localidad);
            
            // Redirigir a la página principal
            window.location.href = "main.html";
        } else {
    // Login falló
    const mensaje = result.message || "Error desconocido al iniciar sesión";
    
    // Si el mensaje contiene "contraseña", mostrar alert
    if (mensaje.toLowerCase().includes("contraseña")) {
        alert("❌ " + mensaje);
        if (mensajeError) {
            mensajeError.textContent = "";
            mensajeError.style.display = "none";
        }
    } 
    // Si el mensaje contiene "usuario no encontrado" o "email", mostrar alert diferente
    else if (mensaje.toLowerCase().includes("usuario no encontrado") || mensaje.toLowerCase().includes("email")) {
        alert("📧 " + mensaje);
        if (mensajeError) {
            mensajeError.textContent = "";
            mensajeError.style.display = "none";
        }
    } else {
        // Para otros errores, mostrar como antes (texto abajo)
        if (mensajeError) {
            mensajeError.textContent = mensaje;
            mensajeError.style.display = "block";
        }
    }
}
    } catch (error) {
        console.error('Error en iniciarSesion:', error);
        if (mensajeError) {
            mensajeError.textContent = "Error de conexión: " + error.message;
            mensajeError.style.display = "block";
        }
    } finally {
        // Restaurar botón
        const submitBtn = document.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Entrar";
        }
    }
    
    return false; // evita recargar la página
}

// Función para registrarse
document.addEventListener('DOMContentLoaded', function() {
    const registroForm = document.getElementById('registroForm');
    
    if (registroForm) {
        registroForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Guardando...';
            
            try {
                // Recopilar datos del formulario
                const formData = {
                    usuario: document.getElementById('usuario').value.trim(),
                    cedula: document.getElementById('cedula').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    clave: document.getElementById('clave').value,
                    proveedor: document.getElementById('proveedor').value,
                    localidad: localidadValue
                };

                // Obtener el valor de localidad (manejar caso "Otro")
                let localidadValue = document.getElementById('localidad').value;
                if (localidadValue === 'Otro') {
                    const otroInput = document.getElementById('localidad_otro');
                    if (otroInput && otroInput.value.trim()) {
                        localidadValue = otroInput.value.trim(); // Se guarda solo el texto que escribió
                    } else {
                        throw new Error('Por favor especifica tu localidad');
                    }
                }
                
                // Validación básica
                if (Object.values(formData).some(val => !val)) {
                    throw new Error('Todos los campos son obligatorios');
                }
                
                // Validar formato de email
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(formData.email)) {
                    throw new Error('El email no es válido');
                }
                
                // Validar longitud de contraseña
                if (formData.clave.length < 6) {
                    throw new Error('La contraseña debe tener al menos 6 caracteres');
                }
                
                const response = await fetch('http://localhost/Proyecto%20BitWare/Models/guardar.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                // Leer respuesta como texto primero
                const responseText = await response.text();
                console.log('Respuesta del servidor (registro):', responseText);
                
                if (!responseText || responseText.trim() === '') {
                    throw new Error('La respuesta del servidor está vacía');
                }
                
                // Parsear JSON
                let result;
                try {
                    result = JSON.parse(responseText);
                } catch (e) {
                    console.error('Error al parsear JSON:', e);
                    throw new Error('La respuesta del servidor no es válida (JSON inválido)');
                }
                
                if (response.ok && result.success) {
                    alert(result.message || 'Registro exitoso. Redirigiendo al login...');
                    this.reset();
                    
                    // Redirigir al login después de un segundo
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1000);
                } else {
                    throw new Error(result.message || 'Error desconocido en el registro');
                }
            } catch (error) {
                console.error('Error en registro:', error);
                alert('Error: ' + error.message);
            } finally {
                // Restaurar botón
                submitBtn.disabled = false;
                submitBtn.textContent = 'Registrarse';
            }
        });
    }
});
