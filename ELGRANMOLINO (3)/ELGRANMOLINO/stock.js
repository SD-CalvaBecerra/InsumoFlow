document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session || session.rol !== 'Administrador') {
    window.location.href = 'index.html';
    return;
  }

  let currentFilter = 'todos';
  let searchQuery = '';
  let selectedInsumoId = null;
  let movTipo = 'Salida';

  const listPanel = document.getElementById('stock-list-panel');
  const detailPanel = document.getElementById('stock-detail-panel');
  const movPanel = document.getElementById('stock-mov-panel');

  function formatNum(n) {
    return Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  }

  function getStatusInfo(item) {
    const porVencer = (item.lotes || []).some(l => l.diasRestantes <= 5 || l.estado.toLowerCase().includes('vence'));
    if (item.stock < item.minimo * 0.8) {
      return { label: 'Crítico', cls: 'badge-crit', isBajo: true, isVencer: porVencer };
    }
    if (item.stock < item.minimo) {
      return { label: 'Bajo stock', cls: 'badge-warn', isBajo: true, isVencer: porVencer };
    }
    if (porVencer) {
      return { label: 'Vence en 5 d', cls: 'badge-warn', isBajo: false, isVencer: true };
    }
    return { label: 'Normal', cls: 'badge-ok', isBajo: false, isVencer: false };
  }

  function renderStockList() {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    let bajoCount = 0;
    let vencerCount = 0;

    insumos.forEach(item => {
      const st = getStatusInfo(item);
      if (st.isBajo) bajoCount++;
      if (st.isVencer) vencerCount++;
    });

    document.getElementById('count-bajo-minimo').textContent = bajoCount;
    document.getElementById('count-por-vencer').textContent = vencerCount;

    const container = document.getElementById('insumos-list-container');
    container.innerHTML = '';

    const filtered = insumos.filter(item => {
      const st = getStatusInfo(item);
      const matchText =
        item.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchText) return false;
      if (currentFilter === 'bajo') return st.isBajo;
      if (currentFilter === 'vencer') return st.isVencer;
      return true;
    });

    filtered.forEach(item => {
      const st = getStatusInfo(item);
      const card = document.createElement('div');
      card.className = 'card insumo-card';
      card.innerHTML = `
        <div>
          <div class="insumo-title">${item.nombre}</div>
          <div class="muted-sub">${formatNum(item.stock)} ${item.unidad} · mínimo ${formatNum(item.minimo)} ${item.unidad}</div>
        </div>
        <div class="right-badges">
          <span class="status-badge ${st.cls}">${st.label}</span>
          <span style="color:#8c827a;font-weight:700;">›</span>
        </div>
      `;
      card.addEventListener('click', () => openInsumoDetail(item.id));
      container.appendChild(card);
    });
  }

  function openInsumoDetail(id) {
    selectedInsumoId = id;
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const item = insumos.find(i => i.id === id);
    if (!item) return;

    const st = getStatusInfo(item);
    document.getElementById('det-nombre').textContent = item.nombre;
    document.getElementById('det-meta').textContent = `${item.categoria} · ${item.id}`;
    document.getElementById('det-stock').textContent = `${formatNum(item.stock)} ${item.unidad}`;

    const badge = document.getElementById('det-badge');
    badge.textContent = st.label;
    badge.className = `status-badge ${st.cls}`;

    const diff = item.minimo - item.stock;
    document.getElementById('det-min-info').textContent =
      diff > 0
        ? `Mínimo: ${formatNum(item.minimo)} ${item.unidad} · faltan ${formatNum(diff)} ${item.unidad} para cubrirlo`
        : `Mínimo: ${formatNum(item.minimo)} ${item.unidad} · stock cubierto`;

    const lotesContainer = document.getElementById('det-lotes-list');
    lotesContainer.innerHTML = (item.lotes || []).map((l, idx) => `
      <div class="card lote-card">
        <div>
          <strong>Lote ${l.codigo} · ${formatNum(l.cantidad)} ${item.unidad}</strong>
          <div class="muted-sub">Vence el ${l.vence}</div>
        </div>
        <span class="status-badge ${idx === 0 && l.diasRestantes <= 5 ? 'badge-warn' : 'badge-ok'}">${l.estado}</span>
      </div>
    `).join('');

    const movsContainer = document.getElementById('det-movs-list');
    movsContainer.innerHTML = (item.movimientos || []).map(m => `
      <div class="mov-row">
        <div>
          <strong>${m.tipo}</strong>
          <div class="muted-sub">${m.fecha}</div>
        </div>
        <strong>${m.delta}</strong>
      </div>
    `).join('');

    listPanel.style.display = 'none';
    movPanel.style.display = 'none';
    detailPanel.style.display = 'block';
    window.scrollTo(0, 0);
  }

  function openMovimientoForm() {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const item = insumos.find(i => i.id === selectedInsumoId);
    if (!item) return;

    document.getElementById('mov-insumo-nombre').textContent = item.nombre;
    document.getElementById('mov-stock-actual').textContent = `Stock actual: ${formatNum(item.stock)} ${item.unidad}`;

    const loteSel = document.getElementById('mov-lote');
    loteSel.innerHTML = (item.lotes || []).map(l =>
      `<option value="${l.codigo}">${l.codigo} - vence el ${l.vence}</option>`
    ).join('');

    document.getElementById('mov-cantidad').value = '0.5';
    updateMovPreview(item);

    detailPanel.style.display = 'none';
    movPanel.style.display = 'block';
    window.scrollTo(0, 0);
  }

  function updateMovPreview(item) {
    const cant = parseFloat(document.getElementById('mov-cantidad').value) || 0;
    const resultante = movTipo === 'Salida'
      ? Math.max(0, item.stock - cant)
      : item.stock + cant;
    document.getElementById('mov-preview-text').textContent =
      `Stock después del movimiento: ${formatNum(resultante)} ${item.unidad}`;
    document.getElementById('btn-submit-mov').textContent =
      movTipo === 'Salida' ? 'Registrar salida' : 'Registrar entrada';
  }
  document.getElementById('stock-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderStockList();
  });

  document.querySelectorAll('.pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderStockList();
    });
  });

  document.getElementById('btn-back-stock').addEventListener('click', () => {
    detailPanel.style.display = 'none';
    listPanel.style.display = 'block';
    renderStockList();
  });

  document.getElementById('btn-open-mov').addEventListener('click', openMovimientoForm);

  document.getElementById('btn-cancel-mov').addEventListener('click', () => {
    openInsumoDetail(selectedInsumoId);
  });

  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      movTipo = btn.dataset.tipo;
      document.getElementById('mov-destino-label').textContent =
        movTipo === 'Salida' ? 'Destino' : 'Origen / Proveedor';
      const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
      const item = insumos.find(i => i.id === selectedInsumoId);
      if (item) updateMovPreview(item);
    });
  });

  document.getElementById('mov-cantidad').addEventListener('input', () => {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const item = insumos.find(i => i.id === selectedInsumoId);
    if (item) updateMovPreview(item);
  });

  document.getElementById('btn-submit-mov').addEventListener('click', () => {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const item = insumos.find(i => i.id === selectedInsumoId);
    if (!item) return;

    const cant = parseFloat(document.getElementById('mov-cantidad').value);
    const errEl = document.getElementById('mov-error');
    if (!cant || cant <= 0) {
      errEl.textContent = 'Ingresa una cantidad válida mayor a 0.';
      return;
    }
    if (movTipo === 'Salida' && cant > item.stock) {
      errEl.textContent = 'La salida no puede superar el stock actual.';
      return;
    }
    errEl.textContent = '';

    const loteCod = document.getElementById('mov-lote').value;
    const destino = document.getElementById('mov-destino').value;
    const today = new Date();
    const fechaStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;

    if (movTipo === 'Salida') {
      item.stock = Number((item.stock - cant).toFixed(2));
      const loteObj = item.lotes.find(l => l.codigo === loteCod);
      if (loteObj) loteObj.cantidad = Math.max(0, Number((loteObj.cantidad - cant).toFixed(2)));
      item.movimientos.unshift({
        tipo: `Salida - ${destino.toLowerCase()}`,
        fecha: fechaStr,
        delta: `-${formatNum(cant)} ${item.unidad}`
      });
    } else {
      item.stock = Number((item.stock + cant).toFixed(2));
      const loteObj = item.lotes.find(l => l.codigo === loteCod);
      if (loteObj) loteObj.cantidad = Number((loteObj.cantidad + cant).toFixed(2));
      item.movimientos.unshift({
        tipo: `Entrada - ${destino.toLowerCase()}`,
        fecha: fechaStr,
        delta: `+${formatNum(cant)} ${item.unidad}`
      });
    }

    localStorage.setItem('egm_insumos', JSON.stringify(insumos));
    openInsumoDetail(selectedInsumoId);
  });

  renderStockList();
});