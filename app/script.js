// Base de datos de usuarios válidos
const validUsers = [
    { email: 'test@test.com', username: 'testuser', password: '123456' },
    { email: 'admin@test.com', username: 'admin', password: '123456' },
    { email: 'user@example.com', username: 'john_doe', password: '123456' }
];

// Base de datos de productos (en memoria)
let products = [];

// Pantallas
const loginScreen = document.getElementById('loginScreen');
const dashboardScreen = document.getElementById('dashboardScreen');
const productFormScreen = document.getElementById('productFormScreen');

// Elementos de Login
const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const robotCheckbox = document.getElementById('notRobot');
const loginBtn = document.getElementById('loginBtn');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const robotError = document.getElementById('robotError');

// Elementos de Dashboard
const logoutBtn = document.getElementById('logoutBtn');
const option1 = document.getElementById('option1');
const option2 = document.getElementById('option2');

// Elementos de Producto
const productForm = document.getElementById('productForm');
const backBtn = document.getElementById('backBtn');
const productNameInput = document.getElementById('productName');
const productWeightInput = document.getElementById('productWeight');
const productUnitInput = document.getElementById('productUnit');
const productOriginInput = document.getElementById('productOrigin');
const productDescriptionInput = document.getElementById('productDescription');
const saveProductBtn = document.getElementById('saveProductBtn');
const productSuccessMessage = document.getElementById('productSuccessMessage');
const productErrorMessage = document.getElementById('productErrorMessage');
const productErrorText = document.getElementById('productErrorText');

// Errores de Producto
const productNameError = document.getElementById('productNameError');
const productWeightError = document.getElementById('productWeightError');
const productUnitError = document.getElementById('productUnitError');
const productOriginError = document.getElementById('productOriginError');
const productDescriptionError = document.getElementById('productDescriptionError');

// Estado global
let currentUser = null;

// ===== FUNCIONES DE LOGIN =====
form.addEventListener('submit', (e) => {
    e.preventDefault();

    emailError.textContent = '';
    passwordError.textContent = '';
    robotError.textContent = '';
    successMessage.style.display = 'none';
    errorMessage.style.display = 'none';

    const input = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const userRegex = /^[a-zA-Z0-9_-]{3,}$/;

    if (!input) {
        emailError.textContent = 'Email o usuario requerido';
        return;
    }

    if (input.includes('@')) {
        if (!emailRegex.test(input)) {
            emailError.textContent = 'Email inválido';
            return;
        }
    } else {
        if (!userRegex.test(input)) {
            emailError.textContent = 'Usuario debe tener mínimo 3 caracteres (letras, números, _ o -)';
            return;
        }
    }

    const password = passwordInput.value;
    if (!password) {
        passwordError.textContent = 'Contraseña requerida';
        return;
    }
    if (password.length < 6) {
        passwordError.textContent = 'Contraseña debe tener al menos 6 caracteres';
        return;
    }

    if (!robotCheckbox.checked) {
        robotError.textContent = 'Debes confirmar que no eres un robot';
        return;
    }

    const user = validUsers.find(u =>
        (u.email === input || u.username === input) && u.password === password
    );

    if (!user) {
        showError('Email/usuario o contraseña incorrectos');
        return;
    }

    showLoginSuccess(input, user);
});

function showLoginSuccess(username, user) {
    currentUser = user;
    successMessage.style.display = 'block';
    successMessage.textContent = `✓ Login exitoso para ${username}`;

    setTimeout(() => {
        loginScreen.style.display = 'none';
        dashboardScreen.style.display = 'block';
        resetLoginForm();
    }, 1500);
}

function showError(message) {
    errorMessage.style.display = 'block';
    errorText.textContent = message;
}

function resetLoginForm() {
    form.reset();
    successMessage.style.display = 'none';
    errorMessage.style.display = 'none';
    loginBtn.disabled = true;
}

emailInput.addEventListener('input', () => {
    emailError.textContent = '';
});

passwordInput.addEventListener('input', () => {
    passwordError.textContent = '';
});

robotCheckbox.addEventListener('change', () => {
    robotError.textContent = '';
    if (robotCheckbox.checked) {
        loginBtn.disabled = false;
    } else {
        loginBtn.disabled = true;
    }
});

// ===== FUNCIONES DE DASHBOARD =====
logoutBtn.addEventListener('click', () => {
    currentUser = null;
    dashboardScreen.style.display = 'none';
    productFormScreen.style.display = 'none';
    loginScreen.style.display = 'block';
});

option1.addEventListener('click', () => {
    dashboardScreen.style.display = 'none';
    productFormScreen.style.display = 'block';
    resetProductForm();
});

option2.addEventListener('click', () => {
    alert('Funcionalidad de ver productos en desarrollo');
});

// ===== FUNCIONES DE PRODUCTO =====
backBtn.addEventListener('click', () => {
    productFormScreen.style.display = 'none';
    dashboardScreen.style.display = 'block';
    resetProductForm();
});

productForm.addEventListener('submit', (e) => {
    e.preventDefault();

    clearProductErrors();
    productSuccessMessage.style.display = 'none';
    productErrorMessage.style.display = 'none';

    const name = productNameInput.value.trim();
    const weight = productWeightInput.value.trim();
    const unit = productUnitInput.value;
    const origin = productOriginInput.value.trim();
    const description = productDescriptionInput.value.trim();

    let isValid = true;

    if (!name) {
        productNameError.textContent = 'Nombre del producto es requerido';
        isValid = false;
    }

    if (!weight) {
        productWeightError.textContent = 'Peso es requerido';
        isValid = false;
    } else if (isNaN(weight) || weight <= 0) {
        productWeightError.textContent = 'Peso debe ser un número mayor a 0';
        isValid = false;
    }

    if (!unit) {
        productUnitError.textContent = 'Selecciona una unidad de medida';
        isValid = false;
    }

    if (!origin) {
        productOriginError.textContent = 'Local origen es requerido';
        isValid = false;
    }

    if (!description) {
        productDescriptionError.textContent = 'Descripción es requerida';
        isValid = false;
    } else if (description.length < 10) {
        productDescriptionError.textContent = 'Descripción debe tener mínimo 10 caracteres';
        isValid = false;
    }

    if (!isValid) return;

    const product = {
        id: Date.now(),
        name,
        weight: parseFloat(weight),
        unit,
        origin,
        description,
        createdBy: currentUser.email,
        createdAt: new Date().toISOString()
    };

    products.push(product);
    showProductSuccess();
});

function clearProductErrors() {
    productNameError.textContent = '';
    productWeightError.textContent = '';
    productUnitError.textContent = '';
    productOriginError.textContent = '';
    productDescriptionError.textContent = '';
}

function showProductSuccess() {
    productSuccessMessage.style.display = 'block';
    productSuccessMessage.textContent = '✓ Producto guardado exitosamente';

    setTimeout(() => {
        productFormScreen.style.display = 'none';
        dashboardScreen.style.display = 'block';
        resetProductForm();
    }, 2000);
}

function resetProductForm() {
    productForm.reset();
    clearProductErrors();
    productSuccessMessage.style.display = 'none';
    productErrorMessage.style.display = 'none';
}

// Event listeners para limpiar errores
productNameInput.addEventListener('input', () => {
    productNameError.textContent = '';
});

productWeightInput.addEventListener('input', () => {
    productWeightError.textContent = '';
});

productUnitInput.addEventListener('change', () => {
    productUnitError.textContent = '';
});

productOriginInput.addEventListener('input', () => {
    productOriginError.textContent = '';
});

productDescriptionInput.addEventListener('input', () => {
    productDescriptionError.textContent = '';
});
