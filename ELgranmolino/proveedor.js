const welcomeUser = document.querySelector('#welcome-user');
const logoutBtn = document.querySelector('#logoutBtn');
const inputNombre = document.querySelector('#nombre');

document.addEventListener('DOMContentLoaded', () => {
  const activeSession = JSON.parse(localStorage.getItem('activeSession'));
    if (!activeSession || !activeSession.isLoggedIn) {
    window.location.href = 'index.html';
    return;
  }
  const welcomeUser = document.querySelector('#welcome-user');
  if (welcomeUser) {
    welcomeUser.textContent = `${activeSession.username} (${activeSession.role})`;
  }
  const inputNombre = document.querySelector('#nombre');
  if (inputNombre) {
    inputNombre.value = activeSession.username;
  }
  const logoutBtn = document.querySelector('#logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('activeSession'); 
        window.location.href = 'index.html';  
      }
    );
  }
});

let solicitudes = [];
let siguienteId = 1;

const formulario = document.querySelector('#formulario');
const prioridad = document.querySelector('#prioridad');
const mensaje = document.querySelector('#mensaje');

prioridad.addEventListener('change', () => {
  document.querySelector('#bloque-justificacion').hidden = prioridad.value !== 'urgente';
  mensaje.textContent = '';
});

formulario.addEventListener('input', () => { mensaje.textContent = ''; });

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const errores = {};
  const nombre = document.querySelector('#nombre');
  const correo = document.querySelector('#correo');
  const descripcion = document.querySelector('#descripcion');
  const justificacion = document.querySelector('#justificacion');

  if (!nombre.value.trim()) errores.nombre = 'Escribe tu nombre.';
  if (!correo.value.trim() || !correo.validity.valid) errores.correo = 'Escribe un correo válido.';
  if (descripcion.value.trim().length < 10) errores.descripcion = 'Describe los insumos (mín. 10 caracteres).';
  if (prioridad.value === 'urgente' && justificacion.value.trim().length < 10) {
    errores.justificacion = 'Justifica la urgencia con al menos 10 caracteres.';
  }

  for (const campo of ['nombre', 'correo', 'descripcion', 'justificacion']) {
    const errorEl = document.querySelector('#error-' + campo);
    const inputEl = document.querySelector('#' + campo);
    if (errorEl && inputEl) {
      errorEl.textContent = errores[campo] || '';
      inputEl.setAttribute('aria-invalid', String(Boolean(errores[campo])));
    }
  }

  const campos = Object.keys(errores);
  mensaje.textContent = campos.length ? 'Revisa los campos indicados.' : 'Solicitud registrada con éxito.';
  mensaje.style.color = campos.length ? '#c0392b' : '#2f855a';

  if (campos.length) { 
    document.querySelector('#' + campos[0]).focus(); 
    return; 
  }

  solicitudes.push({ 
    id: siguienteId++, 
    nombre: nombre.value.trim(),
    correo: correo.value.trim(), 
    descripcion: descripcion.value.trim(),
    prioridad: prioridad.value, 
    estado: 'Pendiente' 
  });

  const nombreGuardado = nombre.value.trim();
  formulario.reset();
  nombre.value = nombreGuardado;
  document.querySelector('#bloque-justificacion').hidden = true;
  mostrarSolicitudes();
});

const lista = document.querySelector('#lista');
const buscar = document.querySelector('#buscar');

function mostrarSolicitudes() {
  const consulta = buscar.value.trim().toLowerCase();
  const visibles = solicitudes.filter(s =>
    `${s.nombre} ${s.descripcion}`.toLowerCase().includes(consulta));
  
  lista.replaceChildren();
  document.querySelector('#contador').textContent = `${solicitudes.length} registradas. ${visibles.length} visibles.`;
  
  if (visibles.length === 0) {
    lista.innerHTML = '<p style="font-size: 11px; color: #555; text-align: center;">No hay solicitudes registradas.</p>';
    return;
  }

  visibles.forEach(solicitud => {
    const fila = document.createElement('article');
    fila.className = 'alert-card';

    const headerCard = document.createElement('div');
    headerCard.className = 'alert-card-header';
    
    const titulo = document.createElement('span');
    titulo.textContent = `#${solicitud.id} - ${solicitud.nombre}`;

    const badge = document.createElement('span');
    badge.className = `tag ${solicitud.prioridad === 'urgente' ? 'tag-urgent' : 'tag-normal'}`;
    badge.textContent = solicitud.prioridad.toUpperCase();
    headerCard.append(titulo, badge);
    
    const detalle = document.createElement('div');
    detalle.className = 'alert-card-body';
    detalle.textContent = `${solicitud.descripcion} | Correo: ${solicitud.correo} | Estado: ${solicitud.estado}`;
    
    const acciones = document.createElement('div');
    acciones.className = 'alert-card-actions';

    const estadoBtn = document.createElement('button');
    estadoBtn.type = 'button';
    estadoBtn.className = 'btn-action btn-action-status';
    estadoBtn.textContent = solicitud.estado === 'Pendiente' ? 'Marcar atendida' : 'Reabrir';
    estadoBtn.addEventListener('click', () => {
      solicitud.estado = solicitud.estado === 'Pendiente' ? 'Atendida' : 'Pendiente';
      mostrarSolicitudes();
    });

    const eliminarBtn = document.createElement('button');
    eliminarBtn.type = 'button'; 
    eliminarBtn.className = 'btn-action btn-action-delete';
    eliminarBtn.textContent = 'Eliminar';
    eliminarBtn.addEventListener('click', () => {
      if (!confirm('¿Eliminar esta solicitud?')) return;
      solicitudes = solicitudes.filter(s => s.id !== solicitud.id);
      mostrarSolicitudes();
    });

    acciones.append(estadoBtn, eliminarBtn);
    fila.append(headerCard, detalle, acciones); 
    lista.append(fila);
  });
}

buscar.addEventListener('input', mostrarSolicitudes);
mostrarSolicitudes();