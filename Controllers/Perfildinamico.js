// Perfildinamico.js - Versión con datos reales de la base de datos
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔍 Iniciando carga de perfil dinámico...');
    cargarPerfilSegunRol();
});

async function cargarPerfilSegunRol() {
    const rol = localStorage.getItem('rolUsuario');
    const email = localStorage.getItem('emailUsuario');
    const perfilContainer = document.getElementById('perfilContainer');
    
    // Extraer nombre de usuario del email (ej: "admin@gmail.com" -> "admin")
    const nombreUsuario = email ? email.split('@')[0] : 'Usuario';
    
    console.log('📋 Datos del usuario:', { rol, email, nombreUsuario });
    
    if (!perfilContainer) {
        console.error('❌ No se encontró el contenedor del perfil');
        return;
    }
    
    // Contenido común para todos los roles - STATS se actualizarán después
    let contenido = `
        <div class="perfil-left">
            <div class="perfil-avatar">
                <img src="https://cdn-icons-png.flaticon.com/512/847/847969.png" alt="Avatar">
                <h2>${nombreUsuario}</h2>
                <div class="perfil-localidad" id="localidadContainer"> Cargando...</div>
                <div class="perfil-rating" id="badgeRoles">
                    ${rol === 'admin' ? ' Administrador' : 
                      rol === 'proveedor' ? ' Proveedor Verificado' : 
                      ' Cliente'}
                </div>
                <div id="statsCombinadasContainer">
                    <!-- Aquí se cargarán las stats combinadas -->
                </div>
            </div>
        </div>
        <div class="perfil-right">
    `;
    
    // Obtener roles reales del usuario
    obtenerRolesUsuario(email).then(roles => {
        console.log('🎯 Roles reales del usuario:', roles);
        
        // Actualizar badge con roles combinados
        actualizarBadgeRoles(roles);
        
        // Actualizar stats por separado según roles
        actualizarStatsReales(roles, email);
        
        // Cargar contenido COMBINADO del lado derecho
        cargarContenidoDerecho(roles, email);
    });
    
    contenido += `</div>`; // Cierra perfil-right
    perfilContainer.innerHTML = contenido;
    
    // Cargar la localidad
    cargarLocalidadDesdeBD(email);
    console.log('🎉 Estructura base del perfil cargada');
}

// Cargar contenido del lado derecho con datos reales
async function cargarContenidoDerecho(roles, email) {
    const perfilContainer = document.querySelector('.perfil-right');
    if (!perfilContainer) return;
    
    let contenidoDerecho = '';
    
    // SIEMPRE mostrar contenido de Admin primero
    if (roles.includes('admin')) {
        contenidoDerecho += await cargarContenidoAdmin(email);
    }
    
    // LUEGO agregar contenido de Proveedor si existe
    if (roles.includes('proveedor')) {
        contenidoDerecho += await cargarContenidoProveedor(email);
    }
    
    // LUEGO agregar contenido de Cliente si existe
    if (roles.includes('cliente')) {
        contenidoDerecho += await cargarContenidoCliente(email);
    }
    
    // Insertar el contenido combinado
    perfilContainer.innerHTML = contenidoDerecho;
}

// Contenido de Admin con datos reales
async function cargarContenidoAdmin(email) {
    try {
        const stats = await obtenerEstadisticasAdmin();
        
        return `
            <div class="solicitudes-header">
                <h2>Panel de Administración</h2>
            </div>
            
            <div class="proveedores-recientes">
                <h3>Estadísticas de la Plataforma</h3>
                <div class="proveedores-grid">
                    <div class="proveedor-card">
                        <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" alt="Usuarios">
                        <p>${stats.totalUsuarios}</p>
                        <span>Usuarios Totales</span>
                    </div>
                    <div class="proveedor-card">
                        <img src="https://cdn-icons-png.flaticon.com/512/1006/1006771.png" alt="Servicios">
                        <p>${stats.totalServicios}</p>
                        <span>Servicios Activos</span>
                    </div>
                    <div class="proveedor-card">
                        <img src="https://cdn-icons-png.flaticon.com/512/1828/1828884.png" alt="Reportes">
                        <p>${stats.reportesPendientes}</p>
                        <span>Reportes Pendientes</span>
                    </div>
                </div>
            </div>
            
            <div class="card-moderacion">
                <h3>Gestión de Moderación</h3>
                <p>Revisa y gestiona reportes de usuarios y servicios</p>
                <div class="acciones">
                    <button class="aprobar" onclick="abrirModeracion()">Ver Moderación</button>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error cargando contenido admin:', error);
        return '<p>Error al cargar estadísticas de administración</p>';
    }
}

// Contenido de Proveedor con datos reales
async function cargarContenidoProveedor(email) {
    try {
        const servicios = await obtenerServiciosProveedor(email);
        const stats = await obtenerEstadisticasProveedor(email);
        
        let serviciosHTML = '';
        if (servicios.length > 0) {
            serviciosHTML = servicios.map(servicio => `
                <tr>
                    <td>${servicio.titulo}</td>
                    <td>${servicio.categoria}</td>
                    <td>${new Date(servicio.fecha_creacion).toLocaleDateString()}</td>
                    <td><span class="estado ${servicio.estado === 'activo' ? 'terminado' : ''}">${servicio.estado === 'activo' ? 'Activo' : 'Inactivo'}</span></td>
                    <td>
                        <button class="aprobar" onclick="editarServicioDesdePerfil(${servicio.id})">Editar</button>
                        <button class="rechazar" onclick="eliminarServicioDesdePerfil(${servicio.id})">Eliminar</button>
                    </td>
                </tr>
            `).join('');
        } else {
            serviciosHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #6b7280;">
                        No tienes servicios publicados aún
                    </td>
                </tr>
            `;
        }
        
        return `
            <div class="solicitudes-header">
                <h2>Mis Servicios</h2>
                <button class="nuevo-servicio-btn" onclick="abrirNuevoServicio()">+ Nuevo Servicio</button>
            </div>
            
            <table class="solicitudes-table">
                <thead>
                    <tr>
                        <th>Servicio</th>
                        <th>Categoría</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${serviciosHTML}
                </tbody>
            </table>
            
            <div class="proveedores-recientes">
                <h3>Mis Servicios Destacados</h3>
                <div class="proveedores-grid">
                    ${servicios.slice(0, 2).map(servicio => `
                        <div class="proveedor-card">
                            <img src="${servicio.imagen ? '../' + servicio.imagen : 'https://cdn-icons-png.flaticon.com/512/847/847969.png'}" alt="${servicio.titulo}">
                            <p>${servicio.titulo}</p>
                            <span>${servicio.categoria}</span>
                        </div>
                    `).join('')}
                    ${servicios.length === 0 ? '<p>No hay servicios destacados</p>' : ''}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error cargando contenido proveedor:', error);
        return '<p>Error al cargar servicios del proveedor</p>';
    }
}

// Contenido de Cliente con datos reales
async function cargarContenidoCliente(email) {
    try {
        const serviciosAdquiridos = await obtenerServiciosAdquiridos(email);
        
        let serviciosHTML = '';
        if (serviciosAdquiridos.length > 0) {
            serviciosHTML = serviciosAdquiridos.map(servicio => `
                <tr>
                    <td>${servicio.proveedor_nombre}</td>
                    <td>${servicio.titulo}</td>
                    <td>${new Date(servicio.fecha_adquisicion).toLocaleDateString()}</td>
                    <td><span class="estado terminado">Adquirido</span></td>
                    <td>
                        <button class="aprobar" onclick="contactarProveedor('${servicio.proveedor_email}')">Contactar</button>
                        <button class="rechazar" onclick="calificarServicio(${servicio.id})">Calificar</button>
                    </td>
                </tr>
            `).join('');
        } else {
            serviciosHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #6b7280;">
                        No has adquirido servicios aún
                    </td>
                </tr>
            `;
        }
        
        return `
            <div class="solicitudes-header">
                <h2>Mis Servicios Adquiridos</h2>
                <button class="nuevo-servicio-btn" onclick="nuevoServicio()">+ Buscar Servicios</button>
            </div>
            
            <table class="solicitudes-table">
                <thead>
                    <tr>
                        <th>Proveedor</th>
                        <th>Servicio</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${serviciosHTML}
                </tbody>
            </table>
            
            <div class="proveedores-recientes">
                <h3>Proveedores Favoritos</h3>
                <div class="proveedores-grid">
                    ${serviciosAdquiridos.slice(0, 2).map(servicio => `
                        <div class="proveedor-card">
                            <img src="${servicio.imagen ? '../' + servicio.imagen : 'https://cdn-icons-png.flaticon.com/512/847/847969.png'}" alt="${servicio.proveedor_nombre}">
                            <p>${servicio.proveedor_nombre}</p>
                            <span>${servicio.categoria}</span>
                        </div>
                    `).join('')}
                    ${serviciosAdquiridos.length === 0 ? '<p>No hay proveedores favoritos</p>' : ''}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error cargando contenido cliente:', error);
        return '<p>Error al cargar servicios del cliente</p>';
    }
}

// Obtener roles reales desde la base de datos
async function obtenerRolesUsuario(email) {
    try {
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/obtener_roles.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });
        
        const result = await response.json();
        
        if (result.success && result.data) {
            return result.data;
        }
        // Si falla, devolver el rol del localStorage
        return [localStorage.getItem('rolUsuario') || 'cliente'];
    } catch (error) {
        console.error('Error obteniendo roles:', error);
        return [localStorage.getItem('rolUsuario') || 'cliente'];
    }
}

// Actualizar badge con roles combinados
function actualizarBadgeRoles(roles) {
    const badgeElement = document.getElementById('badgeRoles');
    if (!badgeElement) return;
    
    const badges = {
        'admin': ' Administrador',
        'proveedor': ' Proveedor', 
        'cliente': ' Cliente'
    };
    
    const badgeText = roles.map(rol => badges[rol] || rol).join(' + ');
    badgeElement.textContent = badgeText;
}

// Función para cargar localidad desde BD
async function cargarLocalidadDesdeBD(email) {
    try {
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/obtener_localidad.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });
        
        const result = await response.json();
        
        if (result.success && result.data) {
            document.getElementById('localidadContainer').textContent = ' ' + result.data;
        } else {
            document.getElementById('localidadContainer').textContent = ' Localidad no disponible';
        }
    } catch (error) {
        document.getElementById('localidadContainer').textContent = ' Error al cargar';
    }
}

// Actualizar stats con datos reales
async function actualizarStatsReales(roles, email) {
    const statsContainer = document.getElementById('statsCombinadasContainer');
    if (!statsContainer) return;
    
    try {
        let statsHTML = '';
        
        if (roles.includes('admin') && roles.includes('proveedor')) {
            // Admin + Proveedor: Stats de Admin ARRIBA + Stats de Proveedor ABAJO
            const statsAdmin = await obtenerEstadisticasAdmin();
            const statsProveedor = await obtenerEstadisticasProveedor(email);
            
            statsHTML = `
                <div class="perfil-stats">
                    <p><strong>${statsAdmin.totalUsuarios}</strong><br>Usuarios</p>
                    <p><strong>${statsAdmin.totalServicios}</strong><br>Servicios</p>
                    <p><strong>${statsAdmin.reportesPendientes}</strong><br>Reportes</p>
                </div>
                <div class="perfil-stats" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee;">
                    <p><strong>${statsProveedor.totalServicios}</strong><br>Servicios</p>
                    <p><strong>${statsProveedor.promedioCalificacion.toFixed(1)}</strong><br>Rating</p>
                    <p><strong>${statsProveedor.totalCalificaciones}</strong><br>Calificaciones</p>
                </div>
            `;
        } else if (roles.includes('admin') && roles.includes('cliente')) {
            // Admin + Cliente: Stats de Admin ARRIBA + Stats de Cliente ABAJO
            const statsAdmin = await obtenerEstadisticasAdmin();
            const statsCliente = await obtenerEstadisticasCliente(email);
            
            statsHTML = `
                <div class="perfil-stats">
                    <p><strong>${statsAdmin.totalUsuarios}</strong><br>Usuarios</p>
                    <p><strong>${statsAdmin.totalServicios}</strong><br>Servicios</p>
                    <p><strong>${statsAdmin.reportesPendientes}</strong><br>Reportes</p>
                </div>
                <div class="perfil-stats" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee;">
                    <p><strong>${statsCliente.serviciosAdquiridos}</strong><br>Adquiridos</p>
                    <p><strong>${statsCliente.proveedoresFavoritos}</strong><br>Favoritos</p>
                    <p><strong>${statsCliente.calificacionesDadas}</strong><br>Calificaciones</p>
                </div>
            `;
        } else if (roles.includes('admin')) {
            // Solo Admin
            const statsAdmin = await obtenerEstadisticasAdmin();
            statsHTML = `
                <div class="perfil-stats">
                    <p><strong>${statsAdmin.totalUsuarios}</strong><br>Usuarios</p>
                    <p><strong>${statsAdmin.totalServicios}</strong><br>Servicios</p>
                    <p><strong>${statsAdmin.reportesPendientes}</strong><br>Reportes</p>
                </div>
            `;
        } else if (roles.includes('proveedor')) {
            // Solo Proveedor
            const statsProveedor = await obtenerEstadisticasProveedor(email);
            statsHTML = `
                <div class="perfil-stats">
                    <p><strong>${statsProveedor.totalServicios}</strong><br>Servicios</p>
                    <p><strong>${statsProveedor.promedioCalificacion.toFixed(1)}</strong><br>Rating</p>
                    <p><strong>${statsProveedor.totalCalificaciones}</strong><br>Calificaciones</p>
                </div>
            `;
        } else {
            // Solo Cliente
            const statsCliente = await obtenerEstadisticasCliente(email);
            statsHTML = `
                <div class="perfil-stats">
                    <p><strong>${statsCliente.serviciosAdquiridos}</strong><br>Adquiridos</p>
                    <p><strong>${statsCliente.proveedoresFavoritos}</strong><br>Favoritos</p>
                    <p><strong>${statsCliente.calificacionesDadas}</strong><br>Calificaciones</p>
                </div>
            `;
        }
        
        statsContainer.innerHTML = statsHTML;
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
        statsContainer.innerHTML = '<p>Error al cargar estadísticas</p>';
    }
}

// Funciones para obtener datos reales de la base de datos

// Obtener estadísticas de administrador
async function obtenerEstadisticasAdmin() {
    try {
        const response = await fetch('http://localhost/Proyecto%20BitWare/Models/obtener_estadisticas_admin.php');
        const result = await response.json();
        
        if (result.success) {
            return result.data;
        }
        throw new Error(result.message);
    } catch (error) {
        console.error('Error obteniendo stats admin:', error);
        return {
            totalUsuarios: 0,
            totalServicios: 0,
            reportesPendientes: 0
        };
    }
}

// Obtener estadísticas de proveedor (con promedio real)
async function obtenerEstadisticasProveedor(email) {
    try {
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_estadisticas.php?usuario_email=${email}`);
        const result = await response.json();
        
        if (result.success) {
            return {
                totalServicios: result.data.total_servicios,
                promedioCalificacion: result.data.promedio,
                totalCalificaciones: result.data.total_calificaciones
            };
        }
        throw new Error(result.message);
    } catch (error) {
        console.error('Error obteniendo stats proveedor:', error);
        return {
            totalServicios: 0,
            promedioCalificacion: 0,
            totalCalificaciones: 0
        };
    }
}

// Obtener servicios del proveedor
async function obtenerServiciosProveedor(email) {
    try {
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_servicios_proveedor.php?email=${email}`);
        const result = await response.json();
        
        if (result.success) {
            return result.data;
        }
        return [];
    } catch (error) {
        console.error('Error obteniendo servicios proveedor:', error);
        return [];
    }
}

// Obtener estadísticas de cliente
async function obtenerEstadisticasCliente(email) {
    try {
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_estadisticas_cliente.php?email=${email}`);
        const result = await response.json();
        
        if (result.success) {
            return result.data;
        }
        throw new Error(result.message);
    } catch (error) {
        console.error('Error obteniendo stats cliente:', error);
        return {
            serviciosAdquiridos: 0,
            proveedoresFavoritos: 0,
            calificacionesDadas: 0
        };
    }
}

// Obtener servicios adquiridos por el cliente
async function obtenerServiciosAdquiridos(email) {
    try {
        // Por ahora simulamos con localStorage, luego conectarás con tu BD
        const serviciosAdquiridos = JSON.parse(localStorage.getItem('serviciosAdquiridos') || '{}');
        const serviciosIds = Object.keys(serviciosAdquiridos).filter(id => serviciosAdquiridos[id]);
        
        if (serviciosIds.length === 0) return [];
        
        // Obtener detalles de los servicios adquiridos
        const serviciosDetalles = [];
        for (const id of serviciosIds) {
            try {
                const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_servicio.php?id=${id}`);
                const servicio = await response.json();
                serviciosDetalles.push({
                    ...servicio,
                    fecha_adquisicion: new Date().toISOString() // Por ahora fecha actual
                });
            } catch (error) {
                console.error(`Error obteniendo servicio ${id}:`, error);
            }
        }
        
        return serviciosDetalles;
    } catch (error) {
        console.error('Error obteniendo servicios adquiridos:', error);
        return [];
    }
}

// Funciones auxiliares
function abrirModeracion() {
    alert('Abriendo panel de moderación...');
}

function nuevoServicio() {
    window.location.href = 'servicios.html';
}

function editarServicioDesdePerfil(servicioId) {
    // Redirigir a servicios o abrir modal de edición
    alert(`Editando servicio ${servicioId}`);
}

function eliminarServicioDesdePerfil(servicioId) {
    if (confirm('¿Estás seguro de que quieres eliminar este servicio?')) {
        // Lógica para eliminar servicio
        alert(`Eliminando servicio ${servicioId}`);
    }
}

function contactarProveedor(email) {
    alert(`Contactando a ${email}`);
}

function calificarServicio(servicioId) {
    alert(`Calificando servicio ${servicioId}`);
}
