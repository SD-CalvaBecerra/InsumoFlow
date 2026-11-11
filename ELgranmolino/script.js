document.addEventListener('DOMContentLoaded', () => {
const loginScreen = document.getElementById('login-screen');
const registerScreen = document.getElementById('register-screen');
const forgotScreen = document.getElementById('forgot-screen');
const mainScreen = document.getElementById('main-screen');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const forgotForm = document.getElementById('forgotForm');

const toRegisterLink = document.getElementById('to-register');
const toForgotLink = document.getElementById('to-forgot');
const toLoginLinks = document.querySelectorAll('.to-login');

const logoutBtn = document.getElementById('logoutBtn');
const welcomeUser = document.getElementById('welcome-user');

setupRoleSelector('#login-screen');
setupRoleSelector('#register-screen');
setupRoleSelector('#forgot-screen');

const activeSession = JSON.parse(localStorage.getItem('activeSession'));
if (activeSession && activeSession.isLoggedIn) {
    showScreen(mainScreen);
    welcomeUser.textContent = `${activeSession.username} (${activeSession.role})`;
} else {
    showScreen(loginScreen);
}

toRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(registerScreen);
});

toForgotLink.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(forgotScreen);
});

toLoginLinks.forEach(link => {
    link.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(loginScreen);
    });
});

registerForm.addEventListener('submit', (e) => {e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    const role = getSelectedRole(registerScreen);
    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    const userExists = users.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (userExists) {alert('¡El nombre de usuario ya está registrado! Por favor elige otro.');
        return;
    }
    if (password.length < 8) {alert('La contraseña debe tener un mínimo de 8 caracteres.');
        return;
    }
    if (!/[A-Z]/.test(password)) {alert('La contraseña debe contener al menos una letra mayúscula.');
        return;
    }
    if (!/[a-z]/.test(password)) {alert('La contraseña debe contener al menos una letra minúscula.');
        return;
    }
    if (!/\d/.test(password)) {alert('La contraseña debe contener al menos un número.');
        return;
    }
    if (!/[@$!%*?&._#]/.test(password)) {alert('La contraseña debe contener al menos un carácter especial (por ejemplo, @, # o !).');
        return;
    }
    users.push({ username, password, role });
    localStorage.setItem('registeredUsers', JSON.stringify(users));
    alert('¡Registro exitoso! Ahora puedes iniciar sesión con tu usuario y rol.');
    registerForm.reset();
    showScreen(loginScreen);
});

document.getElementById('reg-username').addEventListener('input', () => {
    document.getElementById('reg-username-error').textContent = '';
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const role = getSelectedRole(loginScreen);

    const users = JSON.parse(localStorage.getItem('registeredUsers')) || [];

    const registeredUser = users.find(
        u => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!registeredUser) {
        alert('Usuario no registrado. Verifica el nombre de usuario.');
        return;
    }

    if (registeredUser.password !== password) {
        alert('Contraseña incorrecta. Inténtalo nuevamente.');
        return;
    }

    if (registeredUser.role !== role) {
        alert('El rol seleccionado no corresponde al usuario.');
        return;
    }

    const sessionData = {
        username: registeredUser.username,
        role: registeredUser.role,
        isLoggedIn: true
    };

    localStorage.setItem('activeSession', JSON.stringify(sessionData));
    welcomeUser.textContent = `${registeredUser.username} (${registeredUser.role})`;
    showScreen(mainScreen);
    loginForm.reset();

});
forgotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('forgot-username').value.trim();
    const newPassword = document.getElementById('forgot-new-password').value.trim();
    const role = getSelectedRole(forgotScreen);

    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];

    const userIndex = users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());

    if (userIndex === -1) {
        alert('Error: El usuario no existe.');
        return;
    }

    if (users[userIndex].role !== role) {
        alert('Error: El rol seleccionado no corresponde al usuario.');
        return;
    }

    if (newPassword.length < 6) {
        alert('Error: La nueva contraseña es muy débil (debe tener al menos 6 caracteres).');
        return;
    }

    users[userIndex].password = newPassword;
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    alert('¡Éxito! Contraseña actualizada correctamente.');
    forgotForm.reset();
    showScreen(loginScreen);
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('activeSession');
    showScreen(loginScreen);
});
function validarUsuario(username, users) {
    if (username === '') {
        return 'Escribe un usuario';
    }
    if (username.length < 4 || username.length > 20) {
        return 'Debe tener entre 4 y 20 caracteres';
    }
    if (!/^[A-Za-z0-9_]+$/.test(username)) {
        return 'Solo letras, números y _';
    }
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        return 'Ese usuario ya existe';
    }
    return '';
}
  
function showScreen(screenToShow) {
    loginScreen.style.display = 'none';
    registerScreen.style.display = 'none';
    forgotScreen.style.display = 'none';
    mainScreen.style.display = 'none';

    screenToShow.style.display = 'flex';
}

function setupRoleSelector(containerSelector) {
    const container = document.querySelector(containerSelector);
    const roleButtons = container.querySelectorAll('.role-btn');

    roleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        roleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
    });
}

function getSelectedRole(container) {
    const activeRoleBtn = container.querySelector('.role-btn.active');
    return activeRoleBtn ? activeRoleBtn.getAttribute('data-role') : 'Administrador';
}
});