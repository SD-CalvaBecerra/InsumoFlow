document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session || session.rol !== 'Administrador') {
    window.location.href = 'index.html';
    return;
  }

  const mainPanel = document.getElementById('prov-main-panel');
  const createPanel = document.getElementById('prov-create-panel');
  const summaryPanel = document.getElementById('prov-summary-panel');
  let showAllRecent = false;

  function formatMoney(n) {
    return 'S/ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderPedidos() {
    const pedidos = JSON.parse(localStorage.getItem('egm_pedidos') || '[]');
    const activos = pedidos.filter(p => p.estado === 'En camino');
    const entregados = pedidos.filter(p => p.estado === 'Entregado');

    const activosList = document.getElementById('pedidos-activos-list');
    activosList.innerHTML = activos.map(p => `
      <div class="card">
        <div class="order-header">
          <span class="order-title">${p.id} · ${p.proveedor}</span>
          <span class="badge-pill badge-way">${p.estado}</span>
        </div>
        <div class="muted-sub">${p.insumo} - ${p.cantidad} kg</div>
        <div class="muted-sub">Entrega prevista: ${p.entregaEstimada}</div>
        <div class="order-footer">
          <span class="price-bold">${formatMoney(p.total)}</span>
          <button type="button" class="btn-soft-sm" data-receive-id="${p.id}">Recibir pedido</button>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('[data-receive-id]').forEach(btn => {
      btn.addEventListener('click', () => recibirPedido(btn.dataset.receiveId));
    });

    const recientesToShow = showAllRecent ? entregados : entregados.slice(0, 2);
    const recientesList = document.getElementById('pedidos-recientes-list');
    recientesList.innerHTML = recientesToShow.map(p => `
      <div class="card">
        <div class="order-header">
          <span class="order-title">${p.id} · ${p.proveedor}</span>
          <span class="badge-pill badge-done">${p.estado}</span>
        </div>
        <div class="muted-sub" style="margin-top:4px;">${p.insumo} · ${p.cantidad} kg</div>
        <div class="order-footer" style="margin-top:8px;">
          <span class="muted-sub">${p.entregaEstimada}</span>
          <strong>${formatMoney(p.total)}</strong>
        </div>
      </div>
    `).join('');
  }

  function recibirPedido(orderId) {
    const pedidos = JSON.parse(localStorage.getItem('egm_pedidos') || '[]');
    const order = pedidos.find(p => p.id === orderId);
    if (!order || order.estado === 'Entregado') return;

    order.estado = 'Entregado';
    localStorage.setItem('egm_pedidos', JSON.stringify(pedidos));

    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const targetInsumo = insumos.find(i => i.nombre.toLowerCase() === order.insumo.toLowerCase());
    const today = new Date();
    const fechaHoy = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;

    if (targetInsumo) {
      targetInsumo.stock = Number((targetInsumo.stock + Number(order.cantidad)).toFixed(2));
      const newLoteCode = String(Math.floor(1000 + Math.random() * 9000));
      const diasVenc = (targetInsumo.nombre.toLowerCase().includes('levadura') || targetInsumo.nombre.toLowerCase().includes('mantequilla')) ? 4 : 30;
      const venceDate = new Date(today.getTime() + diasVenc * 86400000);
      const venceStr = `${String(venceDate.getDate()).padStart(2, '0')}/${String(venceDate.getMonth() + 1).padStart(2, '0')}`;

      targetInsumo.lotes.push({
        codigo: newLoteCode,
        cantidad: Number(order.cantidad),
        vence: venceStr,
        diasRestantes: diasVenc,
        estado: diasVenc <= 5 ? `Vence en ${diasVenc} d` : 'Vigente'
      });

      targetInsumo.movimientos.unshift({
        tipo: `Entrada - recepción (${order.proveedor})`,
        fecha: fechaHoy,
        delta: `+${order.cantidad} ${targetInsumo.unidad}`
      });

      localStorage.setItem('egm_insumos', JSON.stringify(insumos));
    }

    renderPedidos();
  }

  function renderProveedores(filterText = '') {
    const proveedores = JSON.parse(localStorage.getItem('egm_proveedores') || '[]');
    const dirList = document.getElementById('proveedores-directory-list');

    const filtered = proveedores.filter(pr =>
      pr.nombre.toLowerCase().includes(filterText.toLowerCase()) ||
      pr.rubro.toLowerCase().includes(filterText.toLowerCase())
    );

    dirList.innerHTML = filtered.map(pr => `
      <div class="card prov-card">
        <div>
          <div class="order-title">${pr.nombre}</div>
          <div class="muted-sub">${pr.rubro}</div>
          <div class="muted-sub" style="font-size:11.5px;">Tel: ${pr.telefono}</div>
        </div>
        <button type="button" class="btn-soft-sm" data-order-prov="${pr.nombre}">Contactar</button>
      </div>
    `).join('');

    document.querySelectorAll('[data-order-prov]').forEach(btn => {
      btn.addEventListener('click', () => {
        openCreatePedidoModal(btn.dataset.orderProv);
      });
    });
  }

  function openCreatePedidoModal(preselectedProv = null) {
    const proveedores = JSON.parse(localStorage.getItem('egm_proveedores') || '[]');
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');

    const provSel = document.getElementById('ped-proveedor');
    provSel.innerHTML = proveedores.map(pr =>
      `<option value="${pr.nombre}" ${preselectedProv === pr.nombre ? 'selected' : ''}>${pr.nombre}</option>`
    ).join('');

    const insSel = document.getElementById('ped-insumo');
    insSel.innerHTML = insumos.map(i =>
      `<option value="${i.nombre}">${i.nombre}</option>`
    ).join('');

    if (preselectedProv) {
      const pObj = proveedores.find(p => p.nombre === preselectedProv);
      if (pObj && pObj.insumoDefault) {
        insSel.value = pObj.insumoDefault;
        document.getElementById('ped-precio').value = pObj.precioDefault.toFixed(2);
      }
    }

    updateTotalPedido();
    mainPanel.style.display = 'none';
    summaryPanel.style.display = 'none';
    createPanel.style.display = 'block';
    window.scrollTo(0, 0);
  }

  function updateTotalPedido() {
    const cant = parseFloat(document.getElementById('ped-cantidad').value) || 0;
    const precio = parseFloat(document.getElementById('ped-precio').value) || 0;
    document.getElementById('ped-total-display').textContent = formatMoney(cant * precio);
  }
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      document.getElementById('tab-pedidos').style.display = tab === 'pedidos' ? 'block' : 'none';
      document.getElementById('tab-proveedores').style.display = tab === 'proveedores' ? 'block' : 'none';
      if (tab === 'proveedores') renderProveedores();
    });
  });

  document.getElementById('prov-search').addEventListener('input', (e) => {
    renderProveedores(e.target.value);
  });

  document.getElementById('btn-toggle-all-pedidos').addEventListener('click', (e) => {
    showAllRecent = !showAllRecent;
    e.target.textContent = showAllRecent ? 'Ver menos' : 'Ver todos';
    renderPedidos();
  });

  document.getElementById('btn-open-crear-pedido').addEventListener('click', () => openCreatePedidoModal());
  document.getElementById('btn-cancel-pedido').addEventListener('click', () => {
    createPanel.style.display = 'none';
    mainPanel.style.display = 'block';
  });

  document.getElementById('ped-cantidad').addEventListener('input', updateTotalPedido);
  document.getElementById('ped-precio').addEventListener('input', updateTotalPedido);

  document.getElementById('btn-submit-pedido').addEventListener('click', () => {
    const proveedor = document.getElementById('ped-proveedor').value;
    const insumo = document.getElementById('ped-insumo').value;
    const cantidad = parseFloat(document.getElementById('ped-cantidad').value);
    const precioKg = parseFloat(document.getElementById('ped-precio').value);
    const entregaEstimada = document.getElementById('ped-entrega').value.trim() || '03/11';
    const observacion = document.getElementById('ped-obs').value.trim();
    const errEl = document.getElementById('ped-error');

    if (!cantidad || cantidad <= 0 || !precioKg || precioKg <= 0) {
      errEl.textContent = 'Ingresa una cantidad y precio válidos.';
      return;
    }
    errEl.textContent = '';

    const pedidos = JSON.parse(localStorage.getItem('egm_pedidos') || '[]');
    const nextNum = 72 + pedidos.filter(p => parseInt(p.id.replace('#', ''), 10) >= 72).length;
    const newId = '#' + String(nextNum).padStart(4, '0');
    const total = Number((cantidad * precioKg).toFixed(2));

    const newOrder = {
      id: newId,
      proveedor,
      insumo,
      cantidad,
      precioKg,
      total,
      entregaEstimada,
      observacion,
      estado: 'En camino',
      responsable: 'Administrador'
    };

    pedidos.unshift(newOrder);
    localStorage.setItem('egm_pedidos', JSON.stringify(pedidos));

    document.getElementById('sum-order-id').textContent = newId;
    document.getElementById('sum-order-card').innerHTML = `
      <h3 style="font-size:17px;font-weight:800;margin-bottom:8px;">${proveedor}</h3>
      <div class="summary-line"><span>Insumo</span><strong>${insumo}</strong></div>
      <div class="summary-line"><span>Cantidad</span><strong>${cantidad} kg</strong></div>
      <div class="summary-line"><span>Precio por kg</span><strong>${formatMoney(precioKg)}</strong></div>
      <div class="summary-line"><span>Entrega estimada</span><strong>${entregaEstimada}</strong></div>
      <div class="summary-line"><span>Total estimado</span><strong>${formatMoney(total)}</strong></div>
    `;

    createPanel.style.display = 'none';
    summaryPanel.style.display = 'block';
    window.scrollTo(0, 0);
  });

  document.getElementById('btn-back-pedidos').addEventListener('click', () => {
    summaryPanel.style.display = 'none';
    mainPanel.style.display = 'block';
    renderPedidos();
  });

  renderPedidos();
});