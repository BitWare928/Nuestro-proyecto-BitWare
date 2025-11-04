// calificaciones.js - Sistema completo de calificación con medias estrellas
class CalificadorEstrellas {
    constructor(contenedorId, servicioId, calificacionActual = 0, readOnly = false) {
        this.contenedor = document.getElementById(contenedorId);
        this.servicioId = servicioId;
        this.calificacionActual = calificacionActual;
        this.calificacionTemporal = 0;
        this.readOnly = readOnly;
        this.init();
    }
    
    init() {
        this.render();
        if (!this.readOnly) {
            this.agregarEventos();
        }
    }
    
    render() {
        this.contenedor.innerHTML = `
            <div class="calificador-estrellas ${this.readOnly ? 'readonly' : ''}">
                <div class="estrellas-container" ${!this.readOnly ? 'onmouseleave="calificador.resetTemporal()"' : ''}>
                    ${this.generarEstrellas()}
                </div>
                <div class="texto-calificacion">
                    <span class="promedio">${this.calificacionActual > 0 ? this.calificacionActual.toFixed(1) : '0.0'}</span>
                    <span class="texto-detalle">${this.getTextoEstado()}</span>
                </div>
            </div>
        `;
        
        this.resaltarEstrellas(this.calificacionActual);
    }
    
    generarEstrellas() {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            html += `
                <div class="estrella" data-valor="${i}" ${!this.readOnly ? `onclick="calificador.calificar(${i})"` : ''}>
                    <span class="estrella-llena">★</span>
                    <span class="estrella-vacia">☆</span>
                    <div class="media-estrella izquierda" data-valor="${i - 0.5}"></div>
                    <div class="media-estrella derecha" data-valor="${i}"></div>
                </div>
            `;
        }
        return html;
    }
    
    agregarEventos() {
        const estrellas = this.contenedor.querySelectorAll('.estrella');
        const mediasEstrellas = this.contenedor.querySelectorAll('.media-estrella');
        
        // Eventos para medias estrellas
        mediasEstrellas.forEach(media => {
            media.addEventListener('mouseenter', (e) => {
                e.stopPropagation();
                const valor = parseFloat(e.currentTarget.dataset.valor);
                this.resaltarEstrellas(valor);
            });
            
            media.addEventListener('click', (e) => {
                e.stopPropagation();
                const valor = parseFloat(e.currentTarget.dataset.valor);
                this.calificar(valor);
            });
        });
        
        // Eventos para estrellas completas
        estrellas.forEach(estrella => {
            estrella.addEventListener('mouseenter', (e) => {
                const valor = parseFloat(e.currentTarget.dataset.valor);
                this.resaltarEstrellas(valor);
            });
        });
    }
    
    resaltarEstrellas(hastaValor) {
        if (this.readOnly) return;
        
        const estrellas = this.contenedor.querySelectorAll('.estrella');
        const mediasEstrellas = this.contenedor.querySelectorAll('.media-estrella');
        
        // Resetear todo
        estrellas.forEach(estrella => {
            estrella.classList.remove('activa', 'media-activa');
        });
        mediasEstrellas.forEach(media => media.classList.remove('activa'));
        
        // Resaltar según el valor
        estrellas.forEach((estrella, index) => {
            const valorEstrella = index + 1;
            
            if (valorEstrella <= Math.floor(hastaValor)) {
                // Estrella completa
                estrella.classList.add('activa');
            } else if (valorEstrella === Math.ceil(hastaValor) && hastaValor % 1 !== 0) {
                // Media estrella
                estrella.classList.add('media-activa');
            }
        });
        
        this.calificacionTemporal = hastaValor;
        this.actualizarTexto(this.calificacionTemporal, true);
    }
    
    resetTemporal() {
        if (this.readOnly) return;
        
        if (this.calificacionActual > 0) {
            this.resaltarEstrellas(this.calificacionActual);
        } else {
            const estrellas = this.contenedor.querySelectorAll('.estrella');
            estrellas.forEach(estrella => {
                estrella.classList.remove('activa', 'media-activa');
            });
            this.actualizarTexto();
        }
    }
    
    async calificar(puntuacion) {
        if (this.readOnly) return;
        
        const usuarioEmail = localStorage.getItem('emailUsuario');
        if (!usuarioEmail) {
            alert('Debes iniciar sesión para calificar');
            return;
        }
        
        try {
            const response = await fetch('http://localhost/Proyecto%20BitWare/Models/calificar_servicio.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    servicio_id: this.servicioId,
                    puntuacion: puntuacion,
                    usuario_email: usuarioEmail,
                    comentario: ''
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.calificacionActual = puntuacion;
                this.render();
                this.mostrarNotificacion('⭐ ¡Calificación guardada!');
                
                // Recargar estadísticas si es el perfil del proveedor
                if (typeof actualizarEstadisticasPerfil === 'function') {
                    actualizarEstadisticasPerfil();
                }
            } else {
                this.mostrarNotificacion('❌ ' + result.message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            this.mostrarNotificacion('❌ Error de conexión', 'error');
        }
    }
    
    actualizarTexto(puntuacion = this.calificacionActual, esTemporal = false) {
        if (this.readOnly) return;
        
        const textoElement = this.contenedor.querySelector('.texto-detalle');
        const promedioElement = this.contenedor.querySelector('.promedio');
        
        if (esTemporal) {
            textoElement.textContent = `Calificar con ${puntuacion} estrellas`;
            textoElement.style.color = '#f97316';
        } else if (puntuacion > 0) {
            promedioElement.textContent = puntuacion.toFixed(1);
            textoElement.textContent = 'Tu calificación';
            textoElement.style.color = '#1f2937';
        } else {
            promedioElement.textContent = '0.0';
            textoElement.textContent = 'Haz clic para calificar';
            textoElement.style.color = '#6b7280';
        }
    }
    
    getTextoEstado() {
        if (this.readOnly) {
            return this.calificacionActual > 0 ? `${this.calificacionActual.toFixed(1)} estrellas` : 'Sin calificar';
        }
        return this.calificacionActual > 0 ? 'Tu calificación' : 'Haz clic para calificar';
    }
    
    mostrarNotificacion(mensaje, tipo = 'success') {
        const notificacion = document.createElement('div');
        notificacion.className = `notificacion-calificacion ${tipo}`;
        notificacion.textContent = mensaje;
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${tipo === 'success' ? '#10b981' : '#ef4444'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 10000;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.remove();
        }, 3000);
    }
}

// Función global para crear calificadores
function crearCalificador(contenedorId, servicioId, calificacionActual = 0, readOnly = false) {
    return new CalificadorEstrellas(contenedorId, servicioId, calificacionActual, readOnly);
}

// Función para actualizar estadísticas del perfil
async function actualizarEstadisticasPerfil() {
    const usuarioEmail = localStorage.getItem('emailUsuario');
    
    try {
        const response = await fetch(`http://localhost/Proyecto%20BitWare/Models/obtener_estadisticas.php?usuario_email=${usuarioEmail}`);
        const result = await response.json();
        
        if (result.success) {
            // Actualizar la UI con las nuevas estadísticas
            const statsContainer = document.getElementById('statsCombinadasContainer');
            if (statsContainer) {
                statsContainer.innerHTML = `
                    <div class="perfil-stats">
                        <p><strong>${result.data.total_servicios}</strong><br>Servicios</p>
                        <p><strong>${result.data.promedio.toFixed(1)}</strong><br>Rating</p>
                        <p><strong>${result.data.total_calificaciones}</strong><br>Calificaciones</p>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}
