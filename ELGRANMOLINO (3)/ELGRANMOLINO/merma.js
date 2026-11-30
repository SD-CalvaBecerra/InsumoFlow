document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session || session.rol !== 'Panadero') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('header-role').textContent = `Rol: ${session.rol}`;
  const responsableName = session.nombreCompleto || session.usuario;
  document.getElementById('m-resp-hint').textContent = `Responsable: ${responsableName} · automático`;

  function formatNum(n) {
    return Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  }

  function formatMoney(n) {
    return 'S/ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const listPanel = document.getElementById('merma-list-panel');
  const formPanel = document.getElementById('merma-form-panel');
  const donePanel = document.getElementById('merma-done-panel');

  function renderMermasList() {
    const mermas = JSON.parse(localStorage.getItem('egm_mermas') || '[]');
    const totalKg = mermas.reduce((acc, m) => acc + Number(m.cantidad || 0), 0);
    const totalCosto = mermas.reduce((acc, m) => acc + Number(m.costo || 0), 0);

    document.getElementById('merma-total-kg').textContent = `${formatNum(totalKg)} kg`;
    document.getElementById('merma-total-count').textContent = `${mermas.length} registros`;
    document.getElementById('merma-total-soles').textContent = formatMoney(totalCosto);

    const container = document.getElementById('mermas-recientes-container');
    container.innerHTML = mermas.map(m => `
      <div class="card">
        <div class="merma-row-top">
          <strong style="font-size:15.5px;">${m.insumo}</strong>
          <span style="font-weight:700;font-size:14.5px;">${formatMoney(m.costo)}</span>
        </div>
        <div class="muted-sub">${m.fecha} · Lote ${m.lote}</div>
        <div class="merma-row-bottom">
          <strong style="font-size:15px;">${formatNum(m.cantidad)} kg</strong>
          <span class="tag-motivo">${m.motivo}</span>
        </div>
      </div>
    `).join('');
  }

  function initMermaForm() {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const insSel = document.getElementById('m-insumo');
    insSel.innerHTML = insumos.map(i => `<option value="${i.id}">${i.nombre}</option>`).join('');
    const mantequilla = insumos.find(i => i.nombre.toLowerCase().includes('mantequilla'));
    if (mantequilla) insSel.value = mantequilla.id;

    updateLotesAndPreview();
  }

  function updateLotesAndPreview() {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const selectedId = document.getElementById('m-insumo').value;
    const item = insumos.find(i => i.id === selectedId);
    if (!item) return;

    const loteSel = document.getElementById('m-lote');
    loteSel.innerHTML = (item.lotes || []).map(l =>
      `<option value="${l.codigo}">${l.codigo}</option>`
    ).join('');

    const currentLote = (item.lotes || [])[0];
    if (currentLote) {
      document.getElementById('m-lote-hint').textContent =
        `Lote: ${formatNum(currentLote.cantidad)} ${item.unidad} disponibles · vence el ${currentLote.vence}`;
    }

    recalcCostAndStock(item);
  }

  function recalcCostAndStock(itemOverride = null) {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const item = itemOverride || insumos.find(i => i.id === document.getElementById('m-insumo').value);
    if (!item) return;

    const cant = parseFloat(document.getElementById('m-cantidad').value) || 0;
    const costo = cant * (item.precioKg || 10);
    const resultante = Math.max(0, item.stock - cant);

    document.getElementById('m-costo-est').textContent = formatMoney(costo);
    document.getElementById('m-stock-resultante').textContent =
      `Stock resultante: ${formatNum(resultante)} ${item.unidad} · cálculo automático`;
  }

  document.getElementById('btn-open-reg-merma').addEventListener('click', () => {
    initMermaForm();
    listPanel.style.display = 'none';
    donePanel.style.display = 'none';
    formPanel.style.display = 'block';
    window.scrollTo(0, 0);
  });

  document.getElementById('btn-cancel-merma').addEventListener('click', () => {
    formPanel.style.display = 'none';
    listPanel.style.display = 'block';
  });

  document.getElementById('m-insumo').addEventListener('change', updateLotesAndPreview);
  document.getElementById('m-cantidad').addEventListener('input', () => recalcCostAndStock());

  document.getElementById('btn-foto-opt').addEventListener('click', () => {
    document.getElementById('foto-status').style.display = 'block';
  });

  document.getElementById('btn-submit-merma').addEventListener('click', () => {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const item = insumos.find(i => i.id === document.getElementById('m-insumo').value);
    if (!item) return;

    const cant = parseFloat(document.getElementById('m-cantidad').value);
    const errEl = document.getElementById('merma-form-error');
    if (!cant || cant <= 0) {
      errEl.textContent = 'Ingresa una cantidad perdida válida.';
      return;
    }
    if (cant > item.stock) {
      errEl.textContent = 'La merma no puede superar el stock disponible.';
      return;
    }
    errEl.textContent = '';

    const loteCod = document.getElementById('m-lote').value || '0412';
    const motivo = document.getElementById('m-motivo').value;
    const obs = document.getElementById('m-obs').value.trim();
    const costo = Number((cant * (item.precioKg || 10)).toFixed(2));
    const today = new Date();
    const fechaStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;

    const mermas = JSON.parse(localStorage.getItem('egm_mermas') || '[]');
    const newId = 'MR-' + String(mermas.length + 1).padStart(4, '0');

    const newMerma = {
      id: newId,
      insumo: item.nombre,
      lote: loteCod,
      cantidad: cant,
      motivo,
      costo,
      fecha: fechaStr,
      observacion: obs,
      responsable: responsableName,
      rolResponsable: 'Panadero'
    };
    mermas.unshift(newMerma);
    localStorage.setItem('egm_mermas', JSON.stringify(mermas));
    item.stock = Math.max(0, Number((item.stock - cant).toFixed(2)));
    const loteObj = (item.lotes || []).find(l => l.codigo === loteCod);
    if (loteObj) {
      loteObj.cantidad = Math.max(0, Number((loteObj.cantidad - cant).toFixed(2)));
    }
    item.movimientos.unshift({
      tipo: `Merma - ${motivo.toLowerCase()}`,
      fecha: fechaStr,
      delta: `-${formatNum(cant)} ${item.unidad}`
    });
    localStorage.setItem('egm_insumos', JSON.stringify(insumos));
    const diario = JSON.parse(localStorage.getItem('egm_reporte_diario') || '[]');
    if (diario.length > 0) {
      diario[diario.length - 1].perdido = Number((diario[diario.length - 1].perdido + cant).toFixed(2));
      localStorage.setItem('egm_reporte_diario', JSON.stringify(diario));
    }
    document.getElementById('done-merma-id').textContent = newId;
    document.getElementById('done-merma-card').innerHTML = `
      <h3 style="font-size:17px;font-weight:800;margin-bottom:8px;">${item.nombre}</h3>
      <div class="summary-line"><span>Lote</span><strong>${loteCod}</strong></div>
      <div class="summary-line"><span>Cantidad perdida</span><strong>${formatNum(cant)} ${item.unidad}</strong></div>
      <div class="summary-line"><span>Motivo</span><strong>${motivo}</strong></div>
      <div class="summary-line"><span>Costo estimado</span><strong>${formatMoney(costo)}</strong></div>
    `;
    document.getElementById('done-merma-footer').innerHTML =
      `Responsable: ${responsableName}<br>Stock resultante: ${formatNum(item.stock)} ${item.unidad} · descuento aplicado una vez.`;

    formPanel.style.display = 'none';
    donePanel.style.display = 'block';
    window.scrollTo(0, 0);
  });

  document.getElementById('btn-go-mermas-list').addEventListener('click', () => {
    donePanel.style.display = 'none';
    listPanel.style.display = 'block';
    renderMermasList();
  });

  renderMermasList();
});