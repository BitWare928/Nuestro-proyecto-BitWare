let serviciosDinamicos = [];
let categoriasActivas = [];
let zonaActiva = 'Todos';
let calificacionActiva = 'todos';

function limpiarAdquisicionesAntiguas() {
    if (localStorage.getItem('serviciosAdquiridos')) {
        localStorage.removeItem('serviciosAdquiridos');
        console.log('🔄 Adquisiciones antiguas limpiadas');
    }
}

limpiarAdquisicionesAntiguas();

// Cargar servicios desde la base de datos
async function cargarServiciosDinamicos() {
    try {
        console.log('🔄 Cargando servicios desde la base de datos...');
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/obtener_servicios.php');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        serviciosDinamicos = await response.json();
        console.log('✅ Servicios cargados:', serviciosDinamicos);
        
        const contenedor = document.getElementById('providers-list');
        if (!contenedor) {
            console.error('No se encontró el contenedor providers-list');
            return;
        }
        
        mostrarServiciosDinamicos(serviciosDinamicos);
        
    } catch (error) {
        console.error('❌ Error cargando servicios:', error);
        const contenedor = document.getElementById('providers-list');
        if (contenedor) {
            contenedor.innerHTML = '<p>Error al cargar los servicios. Intenta recargar la página.</p>';
        }
    }
}

// Función para verificar si un servicio es propio
function esServicioPropio(servicio) {
    const emailUsuario = localStorage.getItem('emailUsuario');
    return emailUsuario && servicio.proveedor_email === emailUsuario;
}

// Mostrar servicios en la interfaz
function mostrarServiciosDinamicos(servicios) {
    const contenedor = document.getElementById('providers-list');
    if (!contenedor) {
        console.error('Contenedor providers-list no encontrado');
        return;
    }
    
    contenedor.innerHTML = '';
    
    if (servicios.length === 0) {
        contenedor.innerHTML = '<p>No hay servicios disponibles con los filtros actuales.</p>';
        return;
    }
    
    // Actualizar título según categorías seleccionadas
    actualizarTituloCategorias();
    
    const grid = document.createElement('div');
    grid.classList.add('providers-grid');
    
    servicios.forEach(servicio => {
        const div = document.createElement('div');
        const esPropio = esServicioPropio(servicio);
        
        div.className = `proveedor-card ${esPropio ? 'servicio-propio' : ''}`;
        
        // Determinar la ruta de la imagen
        let imagenSrc = 'https://cdn-icons-png.flaticon.com/512/847/847969.png';
        if (servicio.imagen) {
            if (servicio.imagen.startsWith('Imgservicios/')) {
                imagenSrc = '../' + servicio.imagen;
            } else {
                imagenSrc = servicio.imagen;
            }
        }
        
        // Limitar descripción a 100 caracteres
        const descripcionCorta = servicio.descripcion.length > 100 
            ? servicio.descripcion.substring(0, 100) + '...' 
            : servicio.descripcion;
        
        // Formatear precio
        const precioFormateado = servicio.precio 
            ? `$${parseFloat(servicio.precio).toLocaleString('es-ES')}` 
            : 'Consultar precio';
        
        // Determinar estado y color
        const estado = servicio.estado || 'activo';
        const estadoClass = estado === 'activo' ? 'estado-activo' : 'estado-pendiente';
        const estadoTexto = estado === 'activo' ? 'Disponible' : 'Pendiente';
        
        div.innerHTML = `
            <div class="card-image-container">
                <img src="${imagenSrc}" alt="${servicio.titulo}" 
                     class="card-image" onerror="this.src='https://cdn-icons-png.flaticon.com/512/847/847969.png'">
                <div class="estado-badge ${estadoClass}">${estadoTexto}</div>
                ${esPropio ? '<div class="propio-badge">Tu servicio</div>' : ''}
            </div>
            <div class="proveedor-card-content">
                <h3 class="card-title">${servicio.titulo}</h3>
                <p class="card-description">${descripcionCorta}</p>
                
                <div class="card-details">
                    <div class="detail-item">
                        <strong>Categoría:</strong> 
                        <span class="categoria-badge">${servicio.categoria.charAt(0).toUpperCase() + servicio.categoria.slice(1)}</span>
                    </div>
                    
                    <div class="detail-item">
                        <strong>Precio:</strong> 
                        <span class="precio">${precioFormateado}</span>
                    </div>
                    
                    <div class="detail-item">
                        <strong>Por:</strong> 
                        <span class="proveedor">${servicio.proveedor_nombre}</span>
                    </div>
                </div>
                
                <div class="card-footer">
                    <span class="zona"> ${servicio.zona}</span>
                    <span class="calificacion"> ${servicio.promedio_calificaciones ? servicio.promedio_calificaciones.toFixed(1) : '0.0'} (${servicio.total_calificaciones || 0})</span>
                </div>
                
                <div class="card-actions">
                    ${!esPropio ? `
                        <button class="btn-ver" onclick="verServicio(${servicio.id})">
                            Ver Servicio
                        </button>
                    ` : `
                    <div class="servicio-actions">
                        <button class="btn-editar" onclick="editarServicio(${servicio.id})">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn-eliminar" onclick="eliminarServicio(${servicio.id})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </div>
                    `}
                </div>
            </div>
        `;
        grid.appendChild(div);
    });
    
    contenedor.appendChild(grid);
}

// Función para actualizar título de categorías
function actualizarTituloCategorias() {
    const titulo = document.getElementById('titulo-categoria');
    const categoriasSeleccionadas = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => {
            // Convertir el valor a formato de título (primera letra mayúscula)
            return cb.value.charAt(0).toUpperCase() + cb.value.slice(1);
        });
    
    if (categoriasSeleccionadas.length === 0) {
        titulo.textContent = 'Todos los servicios';
        return;
    }
    
    // Crear el texto con las categorías en una línea
    let texto = 'Mostrando: ';
    categoriasSeleccionadas.forEach((categoria, index) => {
        texto += categoria;
        if (index < categoriasSeleccionadas.length - 1) {
            texto += ', ';
        }
    });
    
    titulo.textContent = texto;
}

// Función para ver servicio - modal completo
async function verServicio(idServicio) {
    try {
        console.log('🔄 Cargando servicio:', idServicio);
        
        // Obtener datos del servicio
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_servicio.php?id=${idServicio}`);
        
        if (!response.ok) {
            throw new Error('Error al obtener el servicio');
        }
        
        const servicio = await response.json();
        console.log('✅ Servicio cargado:', servicio);
        
        // Guardar el ID del servicio actual en una variable global
        window.servicioActual = servicio;
        
        // Llenar el modal con los datos
        document.getElementById('modalServicioTitulo').textContent = servicio.titulo;
        document.getElementById('modalServicioDescripcion').textContent = servicio.descripcion;
        
        // Categoría - manejar mayúsculas
        const categoriaElement = document.getElementById('modalServicioCategoria');
        if (servicio.categoria) {
            categoriaElement.textContent = servicio.categoria.charAt(0).toUpperCase() + servicio.categoria.slice(1);
        } else {
            categoriaElement.textContent = 'Sin categoría';
        }
        
        document.getElementById('modalServicioZona').textContent = servicio.zona || 'No especificada';
        document.getElementById('modalServicioProveedor').textContent = servicio.proveedor_nombre || 'Proveedor';
        
        // Precio
        const precioElement = document.getElementById('modalServicioPrecio');
        if (servicio.precio && servicio.precio !== '0.00') {
            precioElement.textContent = `$${parseFloat(servicio.precio).toLocaleString('es-ES')}`;
            precioElement.style.color = '#059669';
        } else {
            precioElement.textContent = 'Consultar precio';
            precioElement.style.color = '#6b7280';
        }
        
        // Imagen
        const imagenElement = document.getElementById('modalServicioImagen');
        if (servicio.imagen && servicio.imagen !== 'NULL') {
            let imagenSrc = servicio.imagen;
            if (servicio.imagen.startsWith('Imgservicios/')) {
                imagenSrc = '../' + servicio.imagen;
            }
            imagenElement.src = imagenSrc;
            imagenElement.alt = servicio.titulo;
        } else {
            imagenElement.src = 'https://cdn-icons-png.flaticon.com/512/847/847969.png';
        }
        
        // Estado
        const estadoElement = document.getElementById('modalServicioEstado');
        if (servicio.estado) {
            estadoElement.textContent = servicio.estado === 'activo' ? 'Disponible' : 'Pendiente';
            estadoElement.className = `servicio-estado-badge ${servicio.estado === 'activo' ? 'activo' : 'pendiente'}`;
        } else {
            estadoElement.textContent = 'Desconocido';
            estadoElement.className = 'servicio-estado-badge pendiente';
        }
        
        // Calificación
        const calificacionElement = document.getElementById('modalServicioCalificacion');
        const promedio = servicio.promedio_calificaciones ? parseFloat(servicio.promedio_calificaciones) : 0;
        const total = servicio.total_calificaciones ? parseInt(servicio.total_calificaciones) : 0;
        
        calificacionElement.innerHTML = `⭐ ${promedio.toFixed(1)} (${total} calificación${total !== 1 ? 'es' : ''})`;
        
        // Verificar si el usuario ya adquirió este servicio
        const usuarioEmail = localStorage.getItem('emailUsuario');
        const servicioAdquirido = await verificarServicioAdquirido(idServicio, usuarioEmail);
        
        // Mostrar u ocultar secciones según el estado de adquisición
        if (servicioAdquirido) {
            mostrarServicioAdquirido();
        } else {
            mostrarServicioNoAdquirido();
        }
        
        // Mostrar modal
        document.getElementById('modalVerServicio').style.display = 'flex';
        
    } catch (error) {
        console.error('Error al cargar el servicio:', error);
        alert('Error al cargar los detalles del servicio: ' + error.message);
    }
}

// Función para verificar si el servicio fue adquirido (CONEXIÓN REAL A BD)
async function verificarServicioAdquirido(servicioId, usuarioEmail) {
    if (!usuarioEmail) return false;
    
    try {
        console.log('🔍 Verificando adquisición en BD:', { servicioId, usuarioEmail });
        
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/verificar_adquisicion.php?usuario_email=${usuarioEmail}&servicio_id=${servicioId}`);
        
        if (!response.ok) {
            console.error('Error en verificación de adquisición');
            return false;
        }
        
        const result = await response.json();
        console.log('📊 Resultado BD:', result);
        
        if (result.success) {
            return result.data.adquirido;
        }
        
        return false;
    } catch (error) {
        console.error('Error verificando adquisición:', error);
        return false;
    }
}

// Función para mostrar estado cuando el servicio NO ha sido adquirido
function mostrarServicioNoAdquirido() {
    document.getElementById('estadoAdquisicion').innerHTML = `
        <div class="estado-no-adquirido">
            <p>¿Te interesa este servicio? Adquiérelo para poder contactar al proveedor y calificarlo.</p>
        </div>
    `;
    
    // Mostrar botón de adquirir, ocultar chat y calificación
    document.getElementById('btnAdquirir').style.display = 'inline-block';
    document.getElementById('btnChat').style.display = 'none';
    document.getElementById('seccionCalificacion').style.display = 'none';
}

// Función para mostrar estado cuando el servicio SÍ ha sido adquirido
function mostrarServicioAdquirido() {
    document.getElementById('estadoAdquisicion').innerHTML = `
        <div class="estado-adquirido">
            <p>✅ <strong>Ya has adquirido este servicio</strong></p>
            <p>Ahora puedes contactar al proveedor y calificar el servicio.</p>
        </div>
    `;
    
    // Ocultar botón de adquirir, mostrar chat y calificación
    document.getElementById('btnAdquirir').style.display = 'none';
    document.getElementById('btnChat').style.display = 'inline-block';
    document.getElementById('seccionCalificacion').style.display = 'block';
    
    // Inicializar calificador si está disponible
    const usuarioEmail = localStorage.getItem('emailUsuario');
    const esPropio = usuarioEmail && window.servicioActual.proveedor_email === usuarioEmail;
    
    if (usuarioEmail && !esPropio && typeof crearCalificador === 'function') {
        crearCalificador('calificadorModal', window.servicioActual.id, 0, false);
    }
}

// FUNCIÓN CORREGIDA - SOLO BASE DE DATOS
async function adquirirServicio() {
    const usuarioEmail = localStorage.getItem('emailUsuario');
    
    if (!usuarioEmail) {
        alert('Debes iniciar sesión para adquirir un servicio');
        return;
    }
    
    if (!window.servicioActual) {
        alert('Error: No se encontró información del servicio');
        return;
    }
    
    // Confirmar adquisición
    if (!confirm(`¿Estás seguro de que quieres adquirir el servicio "${window.servicioActual.titulo}"?`)) {
        return;
    }
    
    try {
        console.log('🔄 Adquiriendo servicio:', window.servicioActual.id, 'para:', usuarioEmail);
        
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/adquirir_servicio.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                servicio_id: window.servicioActual.id,
                usuario_email: usuarioEmail
            })
        });
        
        const result = await response.json();
        console.log('📊 Resultado adquisición:', result);
        
        if (result.success) {
            alert('✅ Servicio adquirido correctamente. Ahora puedes contactar al proveedor y calificar el servicio.');
            
            // Actualizar la interfaz
            mostrarServicioAdquirido();
        } else {
            alert('❌ ' + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error de conexión al adquirir servicio');
    }
}

// Función para cerrar el modal de servicio
function cerrarModalServicio() {
    console.log('Cerrando modal de servicio');
    document.getElementById('modalVerServicio').style.display = 'none';
    // Limpiar servicio actual
    window.servicioActual = null;
}

// Función para abrir chat (solo después de adquirir)
function abrirChat() {
    if (!window.servicioActual) {
        alert('Error: No hay servicio seleccionado');
        return;
    }
    
    const proveedor = document.getElementById('modalServicioProveedor').textContent;
    const servicio = document.getElementById('modalServicioTitulo').textContent;
    
    alert(`💬 Abriendo chat con ${proveedor} sobre: ${servicio}`);
    // Aquí puedes integrar tu sistema de chat existente
    // Por ejemplo: window.location.href = `chat.html?proveedor=${window.servicioActual.proveedor_email}&servicio=${window.servicioActual.id}`;
}

// Función para agregar a favoritos
function agregarFavoritos() {
    if (!window.servicioActual) {
        alert('Error: No hay servicio seleccionado');
        return;
    }
    
    const servicio = document.getElementById('modalServicioTitulo').textContent;
    
    // Guardar en localStorage
    const favoritos = JSON.parse(localStorage.getItem('serviciosFavoritos') || '[]');
    if (!favoritos.includes(window.servicioActual.id)) {
        favoritos.push(window.servicioActual.id);
        localStorage.setItem('serviciosFavoritos', JSON.stringify(favoritos));
        alert(`⭐ "${servicio}" agregado a favoritos`);
    } else {
        alert(`⭐ "${servicio}" ya está en tus favoritos`);
    }
}

// Funcion filtrar servicios dinamicos
function filtrarServiciosDinamicos() {
    console.log('🔍 Aplicando filtros:', {
        categorias: categoriasActivas,
        zona: zonaActiva,
        calificacion: calificacionActiva
    });
    
    if (serviciosDinamicos.length === 0) {
        console.log('No hay servicios cargados para filtrar');
        return;
    }
    
    let serviciosFiltrados = serviciosDinamicos;
    
    // Filtrar por categorías
    if (categoriasActivas.length > 0) {
        serviciosFiltrados = serviciosFiltrados.filter(servicio => 
            categoriasActivas.includes(servicio.categoria)
        );
    }
    
    // Filtrar por zona
    if (zonaActiva !== 'Todos') {
        serviciosFiltrados = serviciosFiltrados.filter(servicio => {
            if (zonaActiva === 'Otra') {
                const zonasLista = [
                    'La Paz (Centro)', 'La Paz (Villa Fátima)', 'La Paz (Barrio Norte)', 
                    'La Paz (Barrio Sur)', 'Progreso', 'Las Piedras', 'Canelones', 
                    'Toledo', 'Pando', 'Sauce'
                ];
                return !zonasLista.includes(servicio.zona);
            } else {
                return servicio.zona === zonaActiva;
            }
        });
    }
    
    // Filtrar por calificación
    if (calificacionActiva !== 'todos') {
        serviciosFiltrados = serviciosFiltrados.filter(servicio => {
            const rating = servicio.promedio_calificaciones || 0;
            switch (calificacionActiva) {
                case '5': return rating >= 4.5;
                case '4+': return rating >= 4;
                case '3+': return rating >= 3;
                case '2+': return rating >= 2;
                case '1+': return rating >= 1;
                default: return true;
            }
        });
    }
    
    console.log('📊 Resultados filtrados:', serviciosFiltrados.length);
    mostrarServiciosDinamicos(serviciosFiltrados);
}

// Funcion categoria dinamica
function toggleCategoriaDinamica(checkbox) {
    const categoria = checkbox.value.toLowerCase();
    
    if (checkbox.checked) {
        if (!categoriasActivas.includes(categoria)) {
            categoriasActivas.push(categoria);
        }
    } else {
        categoriasActivas = categoriasActivas.filter(cat => cat !== categoria);
    }
    
    console.log('Categorías seleccionadas:', categoriasActivas);
    filtrarServiciosDinamicos();
}

function filtrarPorZonaDinamica() {
    const select = document.getElementById('filtroZona');
    if (!select) {
        console.error('Elemento filtroZona no encontrado');
        return;
    }
    
    zonaActiva = select.value;
    console.log('Zona seleccionada:', zonaActiva);
    
    toggleZonaPersonalizadaDinamica();
    filtrarServiciosDinamicos();
}

function filtrarPorCalificacionDinamica() {
    const radios = document.querySelectorAll('input[name="rating"]');
    radios.forEach(radio => {
        if (radio.checked) {
            calificacionActiva = radio.value;
        }
    });
    console.log('Calificación seleccionada:', calificacionActiva);
    filtrarServiciosDinamicos();
}

function toggleZonaPersonalizadaDinamica() {
    const zonaSelect = document.getElementById('filtroZona');
    const zonaContainer = document.getElementById('zonaPersonalizadaContainer');
    
    if (!zonaSelect || !zonaContainer) {
        console.error('Elementos de zona no encontrados');
        return;
    }
    
    if (zonaSelect.value === 'Otra') {
        zonaContainer.style.display = 'block';
    } else {
        zonaContainer.style.display = 'none';
        const zonaInput = document.getElementById('zonaPersonalizada');
        if (zonaInput) {
            zonaInput.value = '';
        }
    }
}

function limpiarFiltros() {
    console.log('🧹 Limpiar filtros...');
    
    categoriasActivas = [];
    const checkboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.checked = false;
    });
    
    zonaActiva = 'Todos';
    const zonaSelect = document.getElementById('filtroZona');
    if (zonaSelect) {
        zonaSelect.value = 'Todos';
    }
    
    const zonaContainer = document.getElementById('zonaPersonalizadaContainer');
    if (zonaContainer) {
        zonaContainer.style.display = 'none';
    }
    
    const zonaInput = document.getElementById('zonaPersonalizada');
    if (zonaInput) {
        zonaInput.value = '';
    }
    
    calificacionActiva = 'todos';
    const ratingTodos = document.querySelector('input[name="rating"][value="todos"]');
    if (ratingTodos) {
        ratingTodos.checked = true;
    }
    
    console.log('Filtros limpiados:', {
        categorias: categoriasActivas,
        zona: zonaActiva,
        calificacion: calificacionActiva
    });
    
    mostrarServiciosDinamicos(serviciosDinamicos);
}

// Funciones para editar servicios
async function editarServicio(servicioId) {
    try {
        // Obtener datos del servicio
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_servicio.php?id=${servicioId}`);
        
        if (!response.ok) {
            throw new Error('Error al obtener el servicio');
        }
        
        const servicio = await response.json();
        
        // Llenar el formulario con los datos actuales
        document.getElementById('editar_servicio_id').value = servicio.id;
        document.getElementById('editar_titulo').value = servicio.titulo;
        document.getElementById('editar_descripcion').value = servicio.descripcion;
        document.getElementById('editar_categoria').value = servicio.categoria;
        document.getElementById('editar_precio').value = servicio.precio || '';
        document.getElementById('editar_zona').value = servicio.zona;
        
        // Mostrar imagen actual si existe
        const preview = document.getElementById('editar_imagen_preview');
        if (servicio.imagen) {
            let imagenSrc = servicio.imagen;
            if (servicio.imagen.startsWith('Imgservicios/')) {
                imagenSrc = '../' + servicio.imagen;
            }
            preview.src = imagenSrc;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
        
        // Mostrar modal
        document.getElementById('modalEditarServicio').style.display = 'flex';
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar el servicio para editar');
    }
}

function cerrarModalEditar() {
    document.getElementById('modalEditarServicio').style.display = 'none';
    document.getElementById('formEditarServicio').reset();
    document.getElementById('editar_imagen_preview').style.display = 'none';
}

async function guardarCambiosServicio() {
    const formData = new FormData(document.getElementById('formEditarServicio'));
    const servicioId = document.getElementById('editar_servicio_id').value;
    const usuarioEmail = localStorage.getItem('emailUsuario');
    
    // Agregar el email del usuario al formData
    formData.append('usuario_email', usuarioEmail);
    
    try {
        const submitBtn = document.querySelector('#formEditarServicio .btn-guardar');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Guardando...';
        submitBtn.disabled = true;
        
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/editar_servicio.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        if (result.success) {
            alert('✅ ' + result.message);
            cerrarModalEditar();
            // Recargar servicios para mostrar cambios
            cargarServiciosDinamicos();
        } else {
            alert('❌ ' + result.message);
        }
        
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error de conexión al guardar cambios');
    }
}

async function eliminarServicio(servicioId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este servicio? Esta acción no se puede deshacer.')) {
        return;
    }
    
    try {
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/eliminar_servicio.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                servicio_id: servicioId,
                usuario_email: localStorage.getItem('emailUsuario')
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('✅ ' + result.message);
            // Recargar servicios
            cargarServiciosDinamicos();
        } else {
            alert('❌ ' + result.message);
        }
        
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error de conexión al eliminar servicio');
    }
}

function recargarServicios() {
    console.log('🔄 Recargando servicios...');
    cargarServiciosDinamicos();
}

// Inicializar eventos cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔄 Inicializando sistema de servicios dinámicos...');
    
    cargarServiciosDinamicos();
    
    const checkboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.addEventListener('change', () => toggleCategoriaDinamica(cb));
    });
    
    const select = document.getElementById('filtroZona');
    if (select) {
        select.addEventListener('change', filtrarPorZonaDinamica);
    }
    
    const radios = document.querySelectorAll('input[name="rating"]');
    radios.forEach(radio => {
        radio.addEventListener('change', filtrarPorCalificacionDinamica);
    });
    
    toggleZonaPersonalizadaDinamica();
    
    // Event listener para el formulario de edición
    const formEditar = document.getElementById('formEditarServicio');
    if (formEditar) {
        formEditar.addEventListener('submit', async function(e) {
            e.preventDefault();
            await guardarCambiosServicio();
        });
    }
    
    // Preview de imagen al editar
    const inputImagen = document.getElementById('editar_imagen');
    if (inputImagen) {
        inputImagen.addEventListener('change', function(e) {
            const preview = document.getElementById('editar_imagen_preview');
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.src = e.target.result;
                    preview.style.display = 'block';
                }
                reader.readAsDataURL(this.files[0]);
            }
        });
    }
    
    // Cerrar modal al hacer clic fuera
    const modal = document.getElementById('modalEditarServicio');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                cerrarModalEditar();
            }
        });
    }
    
    // Cerrar modal con la X
    const cerrarBtn = document.querySelector('.cerrar-modal');
    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', cerrarModalEditar);
    }
    
    // Event listeners para el modal de ver servicio
    const modalServicio = document.getElementById('modalVerServicio');
    if (modalServicio) {
        modalServicio.addEventListener('click', function(e) {
            if (e.target === this) {
                cerrarModalServicio();
            }
        });
    }
    
    // Cerrar modal con tecla Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            cerrarModalServicio();
        }
    });
    
    console.log('✅ Sistema de servicios dinámicos inicializado');
});
