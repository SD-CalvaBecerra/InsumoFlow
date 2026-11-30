document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('header-role').textContent = `Rol: ${session.rol}`;

  const fullName = session.nombreCompleto || session.usuario;
  const parts = fullName.split(' ');
  const initials = session.iniciales || (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();

  document.getElementById('perf-iniciales').textContent = initials;
  document.getElementById('perf-nombre').textContent = fullName;
  document.getElementById('perf-usuario').textContent = `Usuario: ${session.usuario}`;
  document.getElementById('perf-rol-badge').textContent = `Rol asignado: ${session.rol}`;

  if (session.funcion) {
    document.getElementById('perf-funcion-panadero').textContent = session.funcion;
  }

  document.getElementById('btn-logout-perfil').addEventListener('click', () => {
    localStorage.removeItem('egm_session');
    window.location.href = 'index.html';
  });
});