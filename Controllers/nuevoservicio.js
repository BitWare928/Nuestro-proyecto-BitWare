function abrirNuevoServicio() {
    const modal = document.getElementById('modalNuevoServicio');
    if (modal) {
        modal.classList.add('active');
    }
}

function cerrarNuevoServicio() {
    const modal = document.getElementById('modalNuevoServicio');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('formNuevoServicio').reset();
        document.getElementById('previewImagen').style.display = 'none';
        document.getElementById('zonaOtroContainer').style.display = 'none';
    }
}

function previewImage(event) {
    const input = event.target;
    const preview = document.getElementById('previewImagen');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

function toggleZonaOtro() {
    const zonaSelect = document.getElementById('servicioZona');
    const zonaOtroContainer = document.getElementById('zonaOtroContainer');
    const zonaOtroInput = document.getElementById('servicioZonaOtro');
    
    if (zonaSelect.value === 'Otro') {
        zonaOtroContainer.style.display = 'block';
        zonaOtroInput.required = true;
    } else {
        zonaOtroContainer.style.display = 'none';
        zonaOtroInput.required = false;
        zonaOtroInput.value = '';
    }
}

async function crearServicio(event) {
    event.preventDefault();
    
    const emailUsuario = localStorage.getItem('emailUsuario');
    if (!emailUsuario) {
        alert('Debes iniciar sesión para crear un servicio');
        return false;
    }
    
    // Validar zona personalizada
    const zonaSelect = document.getElementById('servicioZona');
    let zonaValue = zonaSelect.value;
    
    if (zonaValue === 'Otro') {
        const zonaOtroInput = document.getElementById('servicioZonaOtro');
        if (!zonaOtroInput.value.trim()) {
            alert('Por favor especifica la zona de servicio');
            zonaOtroInput.focus();
            return false;
        }
        zonaValue = zonaOtroInput.value.trim();
    }
    
    const formData = new FormData();
    formData.append('proveedor_email', emailUsuario);
    formData.append('titulo', document.getElementById('servicioTitulo').value.trim());
    formData.append('descripcion', document.getElementById('servicioDescripcion').value.trim());
    formData.append('categoria', document.getElementById('servicioCategoria').value);
    formData.append('precio', document.getElementById('servicioPrecio').value);
    formData.append('zona', zonaValue);
    
    const imagenInput = document.getElementById('servicioImagen');
    if (imagenInput.files[0]) {
        formData.append('imagen', imagenInput.files[0]);
    }
    
    try {
        // Mostrar indicador de carga
        const submitBtn = event.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Creando...';
        submitBtn.disabled = true;
        
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/crear_servicio.php', {
            method: 'POST',
            body: formData
        });
        
        // Verificar si la respuesta es JSON válido
        const responseText = await response.text();
        let result;
        
        try {
            result = JSON.parse(responseText);
        } catch (jsonError) {
            console.error('Error parseando JSON:', jsonError);
            console.error('Respuesta del servidor:', responseText);
            throw new Error('El servidor respondió con un formato inválido');
        }
        
        // Restaurar botón
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        if (result.success) {
            alert('✅ ' + result.message);
            cerrarNuevoServicio();
            
            // Recargar servicios
            if (window.location.pathname.includes('servicios.html')) {
                if (typeof recargarServicios === 'function') {
                    setTimeout(() => recargarServicios(), 1000);
                }
            }
            
            if (window.location.pathname.includes('perfil.html')) {
                setTimeout(() => window.location.reload(), 1000);
            }
        } else {
            alert('❌ ' + result.message);
        }
    } catch (error) {
        console.error('Error completo:', error);
        
        // Restaurar botón
        const submitBtn = event.target.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Publicar Servicio';
        submitBtn.disabled = false;
        
        if (error.message.includes('formato inválido')) {
            alert('❌ Error del servidor: El servidor respondió con un formato incorrecto. Verifica la consola para más detalles.');
        } else {
            alert('❌ Error de conexión: ' + error.message);
        }
    }
    
    return false;
}

// Cerrar modal al hacer clic fuera
document.addEventListener('click', function(e) {
    const modal = document.getElementById('modalNuevoServicio');
    if (e.target === modal) {
        cerrarNuevoServicio();
    }
});

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Sistema de nuevo servicio inicializado');
    toggleZonaOtro();
});
