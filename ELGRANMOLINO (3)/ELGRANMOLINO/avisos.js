document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session || session.rol !== 'Administrador') {
    window.location.href = 'index.html';
    return;
  }

  function formatNum(n) {
    return Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  }

  function formatMoney(n) {
    return 'S/ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const mermas = JSON.parse(localStorage.getItem('egm_mermas') || '[]');
  const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
  const totalKg = mermas.reduce((acc, m) => acc + Number(m.cantidad || 0), 0);
  const totalCosto = mermas.reduce((acc, m) => acc + Number(m.costo || 0), 0);

  document.getElementById('avisos-resumen-kg').textContent = `${mermas.length} avisos · ${formatNum(totalKg)} kg`;
  document.getElementById('avisos-resumen-costo').textContent = formatMoney(totalCosto);
  const alertasContainer = document.getElementById('alertas-vencimiento-list');
  const lotesPorVencer = [];
  insumos.forEach(ins => {
    (ins.lotes || []).forEach(l => {
      if (l.diasRestantes <= 5 && l.cantidad > 0) {
        lotesPorVencer.push({
          insumo: ins.nombre,
          lote: l.codigo,
          cantidad: l.cantidad,
          unidad: ins.unidad,
          vence: l.vence,
          dias: l.diasRestantes
        });
      }
    });
  });

  if (lotesPorVencer.length > 0) {
    alertasContainer.innerHTML = lotesPorVencer.map(lv => `
      <div class="card warn-card">
        <div class="merma-top">
          <span class="merma-title">${lv.insumo}</span>
          <span class="badge-warn">${lv.dias <= 0 ? 'Vencido' : `Vence en ${lv.dias} d`}</span>
        </div>
        <div class="muted-sub">Lote ${lv.lote} · ${formatNum(lv.cantidad)} ${lv.unidad} disponibles · Vence el ${lv.vence}</div>
      </div>
    `).join('');
  } else {
    alertasContainer.innerHTML = `<div class="card"><p class="muted-sub">No hay lotes próximos a vencer.</p></div>`;
  }
  const mermasContainer = document.getElementById('avisos-mermas-list');
  mermasContainer.innerHTML = mermas.map(m => `
    <div class="card">
      <div class="merma-top">
        <span class="merma-title">${m.insumo}</span>
        <span class="merma-kg">${formatNum(m.cantidad)} kg</span>
      </div>
      <div class="merma-mid">
        <span>${m.motivo}</span>
        <span>${formatMoney(m.costo)}</span>
      </div>
      <div class="muted-sub">Lote ${m.lote} · ${m.fecha}</div>
      <div class="muted-sub">${m.responsable} · ${m.rolResponsable || 'Panadero'}</div>
    </div>
  `).join('');
});