document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session || session.rol !== 'Administrador') {
    window.location.href = 'index.html';
    return;
  }

  function formatNum(n) {
    return Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  }

  const mermas = JSON.parse(localStorage.getItem('egm_mermas') || '[]');
  const producciones = JSON.parse(localStorage.getItem('egm_producciones') || '[]');
  const diario = JSON.parse(localStorage.getItem('egm_reporte_diario') || '[]');
  const baseUsado = {
    'Harina panadera': 70,
    'Mantequilla sin sal': 10,
    'Levadura fresca': 5,
    'Azúcar rubia': 10
  };
  producciones.forEach(p => {
    if (p.id !== 'PR-0001' && p.insumos) {
      Object.entries(p.insumos).forEach(([ins, cant]) => {
        if (baseUsado[ins] !== undefined) {
          baseUsado[ins] = Number((baseUsado[ins] + Number(cant || 0)).toFixed(2));
        }
      });
    }
  });
  const mermaPorInsumo = {
    'Harina panadera': 0,
    'Mantequilla sin sal': 0,
    'Levadura fresca': 0,
    'Azúcar rubia': 0
  };

  mermas.forEach(m => {
    if (mermaPorInsumo[m.insumo] !== undefined) {
      mermaPorInsumo[m.insumo] = Number((mermaPorInsumo[m.insumo] + Number(m.cantidad || 0)).toFixed(2));
    }
  });

  const totalUsado = Object.values(baseUsado).reduce((a, b) => a + b, 0);
  const totalMerma = mermas.reduce((a, m) => a + Number(m.cantidad || 0), 0);
  const salidaTotal = totalUsado + totalMerma;
  const pctMerma = salidaTotal > 0 ? ((totalMerma / salidaTotal) * 100).toFixed(1) : '0.0';

  document.getElementById('rep-usado-total').textContent = `${formatNum(totalUsado)} kg`;
  document.getElementById('rep-merma-total').textContent = `${formatNum(totalMerma)} kg`;
  document.getElementById('rep-porcentaje-nota').innerHTML =
    `Merma: ${pctMerma.replace('.', ',')}% de ${formatNum(salidaTotal)} kg de salida total.<br>Usado en producción + perdido, sin duplicar.`;
    const chartArea = document.getElementById('daily-bar-chart');
  const maxVal = Math.max(...diario.map(d => d.usado), 20);

  chartArea.innerHTML = diario.map(d => {
    const hUsed = Math.round((d.usado / maxVal) * 95);
    const hLost = d.perdido > 0 ? Math.max(8, Math.round((d.perdido / maxVal) * 95)) : 0;
    return `
      <div class="day-col">
        <div class="bars-pair">
          <div class="bar-used" style="height:${hUsed}px;" title="Usado: ${formatNum(d.usado)} kg"></div>
          ${d.perdido > 0 ? `
            <div class="bar-lost-wrap">
              <span class="bar-lost-val">${formatNum(d.perdido)}</span>
              <div class="bar-lost" style="height:${hLost}px;" title="Merma: ${formatNum(d.perdido)} kg"></div>
            </div>
          ` : ''}
        </div>
        <span class="day-lbl">${d.dia}</span>
      </div>
    `;
  }).join('');
  const tbody = document.getElementById('rep-insumos-tbody');
  tbody.innerHTML = Object.keys(baseUsado).map(insName => {
    const uVal = baseUsado[insName];
    const mVal = mermaPorInsumo[insName] || 0;
    return `
      <tr>
        <td>${insName}</td>
        <td class="num-col">${formatNum(uVal)}</td>
        <td class="num-col ${mVal > 0 ? 'merma-cell' : ''}">${formatNum(mVal)}</td>
      </tr>
    `;
  }).join('');
});