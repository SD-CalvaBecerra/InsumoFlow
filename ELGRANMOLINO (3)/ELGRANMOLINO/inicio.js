document.addEventListener('DOMContentLoaded', () => {
  const session = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('header-role').textContent = `Rol: ${session.rol}`;
  const bottomNav = document.getElementById('bottom-nav');

  function formatNum(n) {
    return Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2 });
  }
  if (session.rol === 'Administrador') {
    bottomNav.innerHTML = `
      <a href="inicio.html" class="nav-item active">Inicio</a>
      <a href="stock.html" class="nav-item">Stock</a>
      <a href="proveerores.html" class="nav-item">Proveedores</a>
      <a href="avisos.html" class="nav-item">Avisos</a>
      <a href="reporte.html" class="nav-item">Reporte</a>
    `;

    const logoutBtn = document.getElementById('btn-logout-top');
    logoutBtn.style.display = 'inline-block';
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('egm_session');
      window.location.href = 'index.html';
    });

    document.getElementById('admin-inicio-view').style.display = 'block';
    renderAdminDashboard();
  } else {
    bottomNav.innerHTML = `
      <a href="inicio.html" class="nav-item active">Inicio</a>
      <a href="misregistros.html" class="nav-item">Mis registros</a>
      <a href="merma.html" class="nav-item">Merma</a>
      <a href="perfil.html" class="nav-item">Mi perfil</a>
    `;

    document.getElementById('baker-inicio-view').style.display = 'block';
    initBakerDashboard(session);
  }

  function renderAdminDashboard() {
    const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
    const mermas = JSON.parse(localStorage.getItem('egm_mermas') || '[]');
    const proveedores = JSON.parse(localStorage.getItem('egm_proveedores') || '[]');
    const producciones = JSON.parse(localStorage.getItem('egm_producciones') || '[]');

    const totalKg = insumos.reduce((acc, item) => acc + Number(item.stock || 0), 0);
    document.getElementById('admin-total-stock').textContent = `${formatNum(totalKg)} kg`;
    document.getElementById('admin-insumos-count').textContent = `${insumos.length} insumos en almacén`;
    document.getElementById('admin-avisos-count').textContent = `${mermas.length} avisos`;
    document.getElementById('admin-prov-count').textContent = `${proveedores.length} proveedores`;

    const lastMermaBox = document.getElementById('admin-last-merma-box');
    if (mermas.length > 0) {
      const m = mermas[0];
      lastMermaBox.innerHTML = `
        <div class="merma-top-line">
          <span>${m.insumo}</span>
          <span class="merma-kg-red">${formatNum(m.cantidad)} kg</span>
        </div>
        <p class="muted-sub">${m.motivo} · lote ${m.lote}</p>
        <p class="muted-sub" style="margin-top:4px;">${m.responsable} · ${m.rolResponsable || 'Panadero'} · ${m.fecha}</p>
      `;
    } else {
      lastMermaBox.innerHTML = `<p class="muted-sub">Sin mermas registradas.</p>`;
    }
    const totalMermaKg = mermas.reduce((acc, m) => acc + Number(m.cantidad || 0), 0);
    let extraUsado = 0;
    producciones.slice(1).forEach(p => {
      Object.values(p.insumos || {}).forEach(v => extraUsado += Number(v || 0));
    });
    const totalUsado = 95 + extraUsado;
    document.getElementById('admin-weekly-summary').textContent =
      `${formatNum(totalUsado)} kg usados · ${formatNum(totalMermaKg)} kg perdidos`;
  }

  function initBakerDashboard(user) {
    const firstName = user.nombreCompleto ? user.nombreCompleto.split(' ')[0] : user.usuario;
    document.getElementById('baker-greeting').textContent = `Hola, ${firstName}`;

    const homePanel = document.getElementById('baker-home-panel');
    const formPanel = document.getElementById('baker-prod-form-panel');
    const reviewPanel = document.getElementById('baker-prod-review-panel');
    const donePanel = document.getElementById('baker-prod-done-panel');

    function showPanel(panel) {
      [homePanel, formPanel, reviewPanel, donePanel].forEach(p => p.style.display = 'none');
      panel.style.display = 'block';
      window.scrollTo(0, 0);
    }

    document.getElementById('btn-open-prod-form').addEventListener('click', () => {
      showPanel(formPanel);
    });

    document.getElementById('btn-cancel-prod').addEventListener('click', () => {
      showPanel(homePanel);
    });
    let exampleFilled = false;
    const btnExample = document.getElementById('btn-toggle-example');
    btnExample.addEventListener('click', () => {
      if (!exampleFilled) {
        document.getElementById('prod-nombre').value = 'Pan francés';
        document.getElementById('prod-turno').value = 'Turno mañana';
        document.getElementById('prod-cantidad').value = '100';
        document.getElementById('ins-harina').value = '4';
        document.getElementById('ins-mantequilla').value = '0.5';
        document.getElementById('ins-levadura').value = '0.25';
        document.getElementById('ins-azucar').value = '0.5';
        btnExample.textContent = 'Vaciar ejemplo';
        exampleFilled = true;
      } else {
        document.getElementById('prod-cantidad').value = '';
        document.getElementById('ins-harina').value = '';
        document.getElementById('ins-mantequilla').value = '';
        document.getElementById('ins-levadura').value = '';
        document.getElementById('ins-azucar').value = '';
        btnExample.textContent = 'Completar ejemplo';
        exampleFilled = false;
      }
    });

    let pendingRecord = null;

    document.getElementById('btn-review-prod').addEventListener('click', () => {
      const producto = document.getElementById('prod-nombre').value.trim() || 'Pan francés';
      const turno = document.getElementById('prod-turno').value;
      const panes = parseInt(document.getElementById('prod-cantidad').value, 10);
      const harina = parseFloat(document.getElementById('ins-harina').value) || 0;
      const mantequilla = parseFloat(document.getElementById('ins-mantequilla').value) || 0;
      const levadura = parseFloat(document.getElementById('ins-levadura').value) || 0;
      const azucar = parseFloat(document.getElementById('ins-azucar').value) || 0;
      const errEl = document.getElementById('prod-form-error');

      if (!panes || panes <= 0) {
        errEl.textContent = 'Ingresa la cantidad de panes elaborados.';
        return;
      }
      if (harina + mantequilla + levadura + azucar <= 0) {
        errEl.textContent = 'Ingresa al menos un insumo utilizado.';
        return;
      }
      errEl.textContent = '';

      const today = new Date();
      const fechaStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;

      pendingRecord = {
        id: 'PR-' + String(Date.now()).slice(-4),
        producto,
        turno,
        panesElaborados: panes,
        insumos: {
          'Harina panadera': harina,
          'Mantequilla sin sal': mantequilla,
          'Levadura fresca': levadura,
          'Azúcar rubia': azucar
        },
        fecha: fechaStr,
        responsable: user.nombreCompleto || user.usuario,
        usuario: user.usuario
      };

      const summaryHtml = `
        <h3 style="font-size:18px;font-weight:800;">${pendingRecord.producto}</h3>
        <p class="muted-sub mb-12">${pendingRecord.turno} · ${pendingRecord.responsable}</p>
        <div class="summary-line"><span>Panes elaborados</span><strong>${pendingRecord.panesElaborados} unid.</strong></div>
        <div class="summary-line"><span>Harina panadera</span><strong>${formatNum(harina)} kg</strong></div>
        <div class="summary-line"><span>Mantequilla sin sal</span><strong>${formatNum(mantequilla)} kg</strong></div>
        <div class="summary-line"><span>Levadura fresca</span><strong>${formatNum(levadura)} kg</strong></div>
        <div class="summary-line"><span>Azúcar rubia</span><strong>${formatNum(azucar)} kg</strong></div>
      `;

      document.getElementById('review-summary-card').innerHTML = summaryHtml;
      document.getElementById('review-responsable-text').textContent = `Responsable: ${pendingRecord.responsable}`;
      showPanel(reviewPanel);
    });

    document.getElementById('btn-edit-prod').addEventListener('click', () => {
      showPanel(formPanel);
    });

    document.getElementById('btn-confirm-prod').addEventListener('click', () => {
      if (!pendingRecord) return;
      const producciones = JSON.parse(localStorage.getItem('egm_producciones') || '[]');
      producciones.unshift(pendingRecord);
      localStorage.setItem('egm_producciones', JSON.stringify(producciones));
      const insumos = JSON.parse(localStorage.getItem('egm_insumos') || '[]');
      Object.entries(pendingRecord.insumos).forEach(([nombreIns, cantUsada]) => {
        if (cantUsada > 0) {
          const item = insumos.find(i => i.nombre.toLowerCase() === nombreIns.toLowerCase());
          if (item) {
            item.stock = Math.max(0, Number((item.stock - cantUsada).toFixed(2)));
            if (item.lotes && item.lotes.length > 0) {
              item.lotes[0].cantidad = Math.max(0, Number((item.lotes[0].cantidad - cantUsada).toFixed(2)));
            }
            item.movimientos.unshift({
              tipo: `Salida - producción (${pendingRecord.producto})`,
              fecha: pendingRecord.fecha,
              delta: `-${formatNum(cantUsada)} kg`
            });
          }
        }
      });
      localStorage.setItem('egm_insumos', JSON.stringify(insumos));
      const reporteDiario = JSON.parse(localStorage.getItem('egm_reporte_diario') || '[]');
      if (reporteDiario.length > 0) {
        const totalInsumosRegistro = Object.values(pendingRecord.insumos).reduce((a, b) => a + b, 0);
        reporteDiario[reporteDiario.length - 1].usado = Number(
          (reporteDiario[reporteDiario.length - 1].usado + totalInsumosRegistro).toFixed(2)
        );
        localStorage.setItem('egm_reporte_diario', JSON.stringify(reporteDiario));
      }

      document.getElementById('done-subtitle').textContent = `${pendingRecord.producto} · ${pendingRecord.turno.toLowerCase()}`;
      document.getElementById('done-summary-card').innerHTML = `
        <div class="summary-line"><span>Panes elaborados</span><strong>${pendingRecord.panesElaborados} unid.</strong></div>
        <div class="summary-line"><span>Harina panadera</span><strong>${formatNum(pendingRecord.insumos['Harina panadera'])} kg</strong></div>
        <div class="summary-line"><span>Mantequilla sin sal</span><strong>${formatNum(pendingRecord.insumos['Mantequilla sin sal'])} kg</strong></div>
        <div class="summary-line"><span>Levadura fresca</span><strong>${formatNum(pendingRecord.insumos['Levadura fresca'])} kg</strong></div>
        <div class="summary-line"><span>Azúcar rubia</span><strong>${formatNum(pendingRecord.insumos['Azúcar rubia'])} kg</strong></div>
      `;
      document.getElementById('done-responsable-text').textContent = `Responsable: ${pendingRecord.responsable}`;
      showPanel(donePanel);
    });

    document.getElementById('btn-done-home').addEventListener('click', () => {
      showPanel(homePanel);
    });
  }
});