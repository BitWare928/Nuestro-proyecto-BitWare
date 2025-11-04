document.getElementById('registroForm').addEventListener('submit', async function (e) {
    e.preventDefault()

    const submitBtn = this.querySelector('button[type="submit"]')
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Guardando...'

    try {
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

        const formData = {
            usuario: document.getElementById('usuario').value,
            cedula: document.getElementById('cedula').value,
            email: document.getElementById('email').value,
            clave: document.getElementById('clave').value,
            proveedor: document.getElementById('proveedor').value,
            localidad: localidadValue
        };

        // Validación básica
        if (Object.values(formData).some(val => !val)) {
            throw new Error('Todos los campos son obligatorios')
        }

        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/guardar.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
            credentials: 'same-origin'
        });

        // Verificar si la respuesta está vacía
        const responseText = await response.text()
        if (!responseText) {
            throw new Error('La respuesta del servidor está vacía')
        }

        const result = JSON.parse(responseText)

        if (!response.ok) {
            throw new Error(result.message || 'Error en la solicitud')
        }

        alert(result.message);
        this.reset()

    } catch (error) {
        console.error('Error:', error)
        alert('Error: ' + error.message)
    } finally {
        // Restaurar botón
        submitBtn.disabled = false
        submitBtn.textContent = 'Registrarse' 
    }
});
