document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session || session.rol !== 'Panadero') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('header-role').textContent = `Rol: ${session.rol}`;

  function formatNum(n) {
    return Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  }

  const listPanel = document.getElementById('registros-list-panel');
  const detailPanel = document.getElementById('registros-detail-panel');
  const container = document.getElementById('registros-cards-container');

  function renderRegistros() {
    const producciones = JSON.parse(localStorage.getItem('egm_producciones') || '[]');
    if (producciones.length === 0) {
      container.innerHTML = `<div class="card"><p class="muted-sub">Aún no tienes registros de producción.</p></div>`;
      return;
    }

    container.innerHTML = producciones.map((p, idx) => `
      <div class="card">
        <span class="kicker">${p.id === 'PR-0001' ? 'REGISTRO DE EJEMPLO' : `REGISTRO · ${p.fecha}`}</span>
        <div class="prod-title">${p.producto}</div>
        <div class="muted-sub">${p.turno} · ${p.responsable}</div>

        <div class="summary-line"><span>Panes elaborados</span><strong>${p.panesElaborados} unid.</strong></div>
        <div class="summary-line"><span>Harina panadera</span><strong>${formatNum(p.insumos['Harina panadera'] || 0)} kg</strong></div>
        <div class="summary-line"><span>Mantequilla sin sal</span><strong>${formatNum(p.insumos['Mantequilla sin sal'] || 0)} kg</strong></div>
        <div class="summary-line"><span>Levadura fresca</span><strong>${formatNum(p.insumos['Levadura fresca'] || 0)} kg</strong></div>
        <div class="summary-line"><span>Azúcar rubia</span><strong>${formatNum(p.insumos['Azúcar rubia'] || 0)} kg</strong></div>

        <button type="button" class="btn-outline mt-14" data-idx="${idx}">Ver resumen</button>
      </div>
    `).join('');

    document.querySelectorAll('[data-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const reg = producciones[Number(btn.dataset.idx)];
        openDetail(reg);
      });
    });
  }

  function openDetail(reg) {
    document.getElementById('det-prod-sub').textContent = `${reg.producto} · ${reg.turno.toLowerCase()}`;
    document.getElementById('det-prod-card').innerHTML = `
      <div class="summary-line"><span>Panes elaborados</span><strong>${reg.panesElaborados} unid.</strong></div>
      <div class="summary-line"><span>Harina panadera</span><strong>${formatNum(reg.insumos['Harina panadera'] || 0)} kg</strong></div>
      <div class="summary-line"><span>Mantequilla sin sal</span><strong>${formatNum(reg.insumos['Mantequilla sin sal'] || 0)} kg</strong></div>
      <div class="summary-line"><span>Levadura fresca</span><strong>${formatNum(reg.insumos['Levadura fresca'] || 0)} kg</strong></div>
      <div class="summary-line"><span>Azúcar rubia</span><strong>${formatNum(reg.insumos['Azúcar rubia'] || 0)} kg</strong></div>
    `;
    document.getElementById('det-prod-resp').textContent = `Responsable: ${reg.responsable}`;

    listPanel.style.display = 'none';
    detailPanel.style.display = 'block';
    window.scrollTo(0, 0);
  }

  document.getElementById('btn-back-registros').addEventListener('click', () => {
    detailPanel.style.display = 'none';
    listPanel.style.display = 'block';
    window.scrollTo(0, 0);
  });

  renderRegistros();
});