(function initSeedData() {
  if (!localStorage.getItem('egm_initialized')) {
    const defaultUsers = [];

    const defaultInsumos = [
      {
        id: 'INS-001',
        nombre: 'Harina panadera',
        categoria: 'Materia prima',
        unidad: 'kg',
        stock: 18,
        minimo: 50,
        precioKg: 4.50,
        lotes: [
          { codigo: '0380', cantidad: 18, vence: '28/10', diasRestantes: 12, estado: 'Vigente' }
        ],
        movimientos: [
          { tipo: 'Entrada - recepción', fecha: '15/10', delta: '+40 kg' },
          { tipo: 'Salida - producción', fecha: '19/10', delta: '-20,6 kg' },
          { tipo: 'Merma - error producción', fecha: '15/10', delta: '-1,4 kg' }
        ]
      },
      {
        id: 'INS-002',
        nombre: 'Mantequilla sin sal',
        categoria: 'Materia prima',
        unidad: 'kg',
        stock: 6,
        minimo: 8,
        precioKg: 25.00,
        lotes: [
          { codigo: '0412', cantidad: 2, vence: '24/10', diasRestantes: 3, estado: 'Usar primero' },
          { codigo: '0455', cantidad: 4, vence: '18/11', diasRestantes: 25, estado: 'Vigente' }
        ],
        movimientos: [
          { tipo: 'Entrada - recepción', fecha: '17/10', delta: '+6 kg' },
          { tipo: 'Salida - producción', fecha: '20/10', delta: '-0,5 kg' },
          { tipo: 'Merma - vencimiento', fecha: '19/10', delta: '-1,2 kg' }
        ]
      },
      {
        id: 'INS-003',
        nombre: 'Levadura fresca',
        categoria: 'Insumo perecible',
        unidad: 'kg',
        stock: 3,
        minimo: 2,
        precioKg: 14.00,
        lotes: [
          { codigo: '0501', cantidad: 3, vence: '24/10', diasRestantes: 5, estado: 'Vence en 5 d' }
        ],
        movimientos: [
          { tipo: 'Entrada - recepción', fecha: '16/10', delta: '+5 kg' },
          { tipo: 'Salida - producción', fecha: '19/10', delta: '-2 kg' }
        ]
      },
      {
        id: 'INS-004',
        nombre: 'Azúcar rubia',
        categoria: 'Materia prima',
        unidad: 'kg',
        stock: 64,
        minimo: 30,
        precioKg: 3.80,
        lotes: [
          { codigo: '0290', cantidad: 64, vence: '15/02', diasRestantes: 90, estado: 'Vigente' }
        ],
        movimientos: [
          { tipo: 'Entrada - recepción', fecha: '12/10', delta: '+74 kg' },
          { tipo: 'Salida - producción', fecha: '19/10', delta: '-10 kg' }
        ]
      }
    ];

    const defaultProveedores = [
      { id: 'PROV-01', nombre: 'Molicentro', rubro: 'Harina panadera', telefono: '987 654 321', insumoDefault: 'Harina panadera', precioDefault: 5.00 },
      { id: 'PROV-02', nombre: 'Puratos Perú', rubro: 'Levadura y masa madre', telefono: '945 112 334', insumoDefault: 'Levadura fresca', precioDefault: 14.00 },
      { id: 'PROV-03', nombre: 'Lácteos Lima', rubro: 'Leche en polvo y suero de leche', telefono: '912 889 445', insumoDefault: 'Mantequilla sin sal', precioDefault: 25.00 },
      { id: 'PROV-04', nombre: 'Azúcares', rubro: 'Azúcar y endulzantes', telefono: '998 331 776', insumoDefault: 'Azúcar rubia', precioDefault: 3.80 }
    ];

    const defaultPedidos = [
      {
        id: '#0071',
        proveedor: 'Molicentro',
        insumo: 'Harina panadera',
        cantidad: 100,
        precioKg: 5.00,
        total: 500.00,
        entregaEstimada: '02/11',
        fechaRegistro: '19/10',
        observacion: 'Entrega en almacén principal',
        estado: 'En camino',
        responsable: 'Administrador'
      },
      {
        id: '#0070',
        proveedor: 'Puratos Perú',
        insumo: 'Levadura fresca',
        cantidad: 50,
        precioKg: 16.00,
        total: 800.00,
        entregaEstimada: '15/10',
        fechaRegistro: '12/10',
        observacion: '',
        estado: 'Entregado',
        responsable: 'Administrador'
      },
      {
        id: '#0068',
        proveedor: 'Azúcares',
        insumo: 'Azúcar rubia',
        cantidad: 100,
        precioKg: 4.50,
        total: 450.00,
        entregaEstimada: '12/10',
        fechaRegistro: '09/10',
        observacion: '',
        estado: 'Entregado',
        responsable: 'Administrador'
      }
    ];

    const defaultMermas = [
      {
        id: 'MR-0001',
        insumo: 'Mantequilla sin sal',
        lote: '0410',
        cantidad: 1.2,
        motivo: 'Vencimiento',
        costo: 30.00,
        fecha: '19/10',
        observacion: 'Lote vencido en cámara fría',
        responsable: 'Usuario',
        rolResponsable: 'Panadero'
      },
      {
        id: 'MR-0002',
        insumo: 'Harina panadera',
        lote: '0380',
        cantidad: 1.4,
        motivo: 'Error de producción',
        costo: 6.30,
        fecha: '15/10',
        observacion: 'Exceso de hidratación en amasado',
        responsable: 'Usuario',
        rolResponsable: 'Panadero'
      }
    ];

    const defaultProducciones = [
      {
        id: 'PR-0001',
        producto: 'Pan francés',
        turno: 'Turno mañana',
        panesElaborados: 100,
        insumos: {
          'Harina panadera': 4,
          'Mantequilla sin sal': 0.5,
          'Levadura fresca': 0.25,
          'Azúcar rubia': 0.5
        },
        fecha: '19/10',
        responsable: 'Usuario',
        usuario: ''
      }
    ];

    const defaultReporteDiario = [
      { dia: '13', usado: 11, perdido: 0 },
      { dia: '14', usado: 14, perdido: 0 },
      { dia: '15', usado: 16, perdido: 1.4 },
      { dia: '16', usado: 11, perdido: 0 },
      { dia: '17', usado: 14, perdido: 0 },
      { dia: '18', usado: 14, perdido: 0 },
      { dia: '19', usado: 15, perdido: 1.2 }
    ];

    localStorage.setItem('egm_users', JSON.stringify(defaultUsers));
    localStorage.setItem('egm_insumos', JSON.stringify(defaultInsumos));
    localStorage.setItem('egm_proveedores', JSON.stringify(defaultProveedores));
    localStorage.setItem('egm_pedidos', JSON.stringify(defaultPedidos));
    localStorage.setItem('egm_mermas', JSON.stringify(defaultMermas));
    localStorage.setItem('egm_producciones', JSON.stringify(defaultProducciones));
    localStorage.setItem('egm_reporte_diario', JSON.stringify(defaultReporteDiario));
    localStorage.setItem('egm_initialized', 'true');
  }
})();

function validarUsuario(username, users) {
  if (!username) {
    return 'Escribe un usuario.';
  }
  if (username.length < 4 || username.length > 20) {
    return 'El usuario debe tener entre 4 y 20 caracteres.';
  }
  if (!/^[A-Za-z0-9_]+$/.test(username)) {
    return 'El usuario solo puede contener letras, números y guion bajo (_).';
  }
  if (users.some(u => u.usuario.toLowerCase() === username.toLowerCase())) {
    return 'Ese nombre de usuario ya existe. Elige otro.';
  }
  return '';
}

function validarPassword(password) {
  if (password.length <= 8) {
    return 'La contraseña debe tener más de 8 caracteres (mínimo 9).';
  }
  if (!/[A-Z]/.test(password)) {
    return 'La contraseña debe incluir al menos una letra mayúscula.';
  }
  if (!/\d/.test(password)) {
    return 'La contraseña debe incluir al menos un número.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'La contraseña debe incluir al menos un carácter especial.';
  }
  return '';
}

function esValidaClave(user, passVal) {
  return user.password === passVal;
}

document.addEventListener('DOMContentLoaded', () => {
  const activeSession = JSON.parse(localStorage.getItem('egm_session') || 'null');
  if (activeSession && activeSession.usuario) {
    window.location.href = 'inicio.html';
    return;
  }

  const views = {
    staff: document.getElementById('view-staff-login'),
    admin: document.getElementById('view-admin-login'),
    recover: document.getElementById('view-recover'),
    register: document.getElementById('view-register')
  };

  function switchView(target) {
    Object.values(views).forEach(v => v.classList.remove('active'));
    if (views[target]) {
      views[target].classList.add('active');
    }
  }

  document.getElementById('btn-go-recover')?.addEventListener('click', () => switchView('recover'));
  document.getElementById('btn-recover-back')?.addEventListener('click', () => switchView('staff'));
  document.getElementById('btn-go-admin')?.addEventListener('click', () => switchView('admin'));
  document.getElementById('btn-back-staff')?.addEventListener('click', () => switchView('staff'));
  document.getElementById('btn-go-register')?.addEventListener('click', () => switchView('register'));
  document.getElementById('btn-reg-back')?.addEventListener('click', () => switchView('staff'));

  const staffUserInp = document.getElementById('staff-user');
  const staffPassInp = document.getElementById('staff-pass');
  const btnStaffSubmit = document.getElementById('btn-staff-submit');

  function updateStaffButtonState() {
    if (!staffUserInp || !staffPassInp || !btnStaffSubmit) return;
    if (staffUserInp.value.trim() && staffPassInp.value.trim()) {
      btnStaffSubmit.classList.remove('disabled-look');
      btnStaffSubmit.classList.add('ready');
    } else {
      btnStaffSubmit.classList.add('disabled-look');
      btnStaffSubmit.classList.remove('ready');
    }
  }

  staffUserInp?.addEventListener('input', updateStaffButtonState);
  staffPassInp?.addEventListener('input', updateStaffButtonState);

  document.getElementById('staff-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const userVal = staffUserInp.value.trim();
    const passVal = staffPassInp.value.trim();
    const errEl = document.getElementById('staff-error');

    const users = JSON.parse(localStorage.getItem('egm_users') || '[]');
    const found = users.find(
      u => u.usuario.toLowerCase() === userVal.toLowerCase() && esValidaClave(u, passVal)
    );

    if (found) {
      localStorage.setItem('egm_session', JSON.stringify(found));
      window.location.href = 'inicio.html';
    } else if (errEl) {
      errEl.textContent = 'Usuario o contraseña incorrectos.';
    }
  });

  document.getElementById('admin-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const userVal = document.getElementById('admin-user').value.trim();
    const passVal = document.getElementById('admin-pass').value.trim();
    const errEl = document.getElementById('admin-error');

    const users = JSON.parse(localStorage.getItem('egm_users') || '[]');
    const foundAdmin = users.find(
      u => u.rol === 'Administrador' && u.usuario.toLowerCase() === userVal.toLowerCase() && esValidaClave(u, passVal)
    );

    if (foundAdmin) {
      localStorage.setItem('egm_session', JSON.stringify(foundAdmin));
      window.location.href = 'inicio.html';
    } else if (errEl) {
      errEl.textContent = 'Credenciales de administrador inválidas.';
    }
  });

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('reg-fullname').value.trim();
      const username = document.getElementById('reg-user').value.trim();
      const password = document.getElementById('reg-pass').value;
      const role = document.getElementById('reg-role').value;
      const msgEl = document.getElementById('reg-msg');

      if (fullName.length < 2) {
        msgEl.style.color = '#c62828';
        msgEl.textContent = 'Ingresa tu nombre completo.';
        return;
      }

      const users = JSON.parse(localStorage.getItem('egm_users') || '[]');

      const userError = validarUsuario(username, users);
      if (userError) {
        msgEl.style.color = '#c62828';
        msgEl.textContent = userError;
        return;
      }

      const passError = validarPassword(password);
      if (passError) {
        msgEl.style.color = '#c62828';
        msgEl.textContent = passError;
        return;
      }

      const parts = fullName.split(/\s+/);
      const initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();

      const newUser = {
        id: 'USR-' + String(users.length + 1).padStart(2, '0'),
        usuario: username,
        password: password,
        nombreCompleto: fullName,
        iniciales: initials,
        rol: role,
        funcion: role === 'Panadero'
          ? 'Registrar producción y mermas, y consultar tus propios registros.'
          : 'Stock, proveedores, avisos y reportes.'
      };

      users.push(newUser);
      localStorage.setItem('egm_users', JSON.stringify(users));

      msgEl.style.color = '#216e3c';
      msgEl.textContent = `Cuenta "${username}" (${role}) creada con éxito. Iniciando sesión...`;

      setTimeout(() => {
        localStorage.setItem('egm_session', JSON.stringify(newUser));
        window.location.href = 'inicio.html';
      }, 900);
    });
  }
});