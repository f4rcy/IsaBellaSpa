// Funciones comunes
function showMessage(elementId, message, isError = false) {
    const msgDiv = document.getElementById(elementId);
    if (msgDiv) {
        msgDiv.textContent = message;
        msgDiv.className = isError ? 'message error' : 'message success';
        msgDiv.style.display = 'block';
        setTimeout(() => {
            msgDiv.style.display = 'none';
        }, 4000);
    }
}

// Función para agendar cita (usada en múltiples páginas)
async function agendarCita(event) {
    event.preventDefault();
    
    const cedula = document.getElementById('cedula').value;
    const nombre = document.getElementById('nombre').value;
    const telefono = document.getElementById('telefono').value;
    const profesional = document.getElementById('profesional').value;
    const fecha = document.getElementById('fecha').value;
    const hora = document.getElementById('hora').value;
    
    if (!cedula || !nombre || !telefono || !profesional || !fecha || !hora) {
        showMessage('messageDiv', 'Por favor complete todos los campos', true);
        return;
    }
    
    try {
        const response = await fetch(API_URL + '/api/citas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                cedula,
                nombre,
                telefono,
                id_prof: profesional,
                fecha,
                hora,
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('messageDiv', `¡Cita agendada exitosamente! Número de cita: ${data.num_cita}`);
            document.getElementById('citaForm').reset();
        } else {
            showMessage('messageDiv', 'Error al agendar la cita', true);
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('messageDiv', 'Error de conexión con el servidor', true);
    }
}

// Cargar profesionales en los selects
async function cargarProfesionales() {
    try {
        const response = await fetch(API_URL + '/api/profesionales');
        const profesionales = await response.json();
        
        const selects = document.querySelectorAll('.profesional-select');
        selects.forEach(select => {
            if (select) {
                select.innerHTML = '<option value="">Seleccione un profesional</option>';
                profesionales.forEach(prof => {
                    const option = document.createElement('option');
                    option.value = prof.id_prof;
                    option.textContent = prof.nom_prof;
                    select.appendChild(option);
                });
            }
        });
    } catch (error) {
        console.error('Error cargando profesionales:', error);
    }
}
// ==========================
// SLIDER AUTOMÁTICO HERO
// ==========================

const hero = document.getElementById("heroSlider");

if (hero) {

    const imagenes = [

    "images/hero-spa.jpeg",
    "images/spa.jpeg",
    "images/uñas.jpeg",
    "images/facial.jpeg"

];
    let indice = 0;

    setInterval(() => {

        indice++;

        if (indice >= imagenes.length) {
            indice = 0;
        }

        hero.style.backgroundImage =
            `linear-gradient(
                rgba(0,0,0,.55),
                rgba(0,0,0,.45)
            ),
            url('${imagenes[indice]}')`;

    }, 5000);

}

window.mostrarCategoria = function(categoria, boton){

    const contenedor = document.getElementById(categoria);

    if(contenedor.style.display === 'block'){
    contenedor.style.display = 'none';
    boton.textContent = 'Ver más';
    return;
}

    contenedor.style.display = 'block';
    boton.textContent = 'Ver menos';

    let contenido = '';

    switch(categoria){

        case 'manicure':

            contenido = `
                <div class="servicio-item">
                    <h4>💅 Manicure Tradicional</h4>
                    <p>Limpieza y embellecimiento de uñas con esmalte tradicional</p>
                    <strong>$15.000</strong>
                    <p>⏱️ 45 minutos</p>
                </div>

                <div class="servicio-item">
                    <h4>✨ Manicure Semipermanente</h4>
                    <p>Esmaltado de larga duración con acabado perfecto</p>
                    <strong>$30.000</strong>
                    <p>⏱️ 60 minutos</p>
                </div>
            `;
        break;

        case 'pedicure':

            contenido = `
                <div class="servicio-item">
                    <h4>🦶 Pedicure Tradicional</h4>
                    <p>Limpieza y embellecimiento de uñas con esmalte tradicional</p>
                    <strong>$15.000</strong>
                    <p>⏱️ 75 minutos</p>
                </div>

                <div class="servicio-item">
                    <h4>🦶 Pedicure Semipermanente</h4>
                    <p>Esmaltado de larga duración con acabado perfecto</p>
                    <strong>$25.000</strong>
                    <p>⏱️ 75 minutos</p>
                </div>
            `;
        break;

        case 'masajes':

            contenido = `
                <div class="servicio-item">
                    <h4>💆 Masaje Relajante</h4>
                    <p>Técnicas suaves para liberar estrés y tensión</p>
                    <strong>$55.000</strong>
                    <p>⏱️ 60 minutos</p>
                </div>

                <div class="servicio-item">
                    <h4>💆 Masaje Descontracturante</h4>
                    <p>Alivio de contracturas musculares profundas</p>
                    <strong>$85.000</strong>
                    <p>⏱️ 75 minutos</p>
                </div>
            `;
        break;

        case 'faciales':

            contenido = `
                <div class="servicio-item">
                    <h4>✨ Limpieza Facial Sencilla</h4>
                    <p>Eliminación de impurezas y revitalización de la piel</p>
                    <strong>$50.000</strong>
                    <p>⏱️ 90 minutos</p>
                </div>

                <div class="servicio-item">
                    <h4>✨ Limpieza Facial Premium</h4>
                    <p>Eliminación de impurezas y revitalización de la pielcon extraccion</p>
                    <strong>$80.000</strong>
                    <p>⏱️ 90 minutos</p>
                </div>
            `;
        break;

    }

    contenedor.innerHTML = contenido;
}