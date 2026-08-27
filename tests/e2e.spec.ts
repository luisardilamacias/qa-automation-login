import { test, expect } from '@playwright/test';

test.describe('E2E - Dashboard y Producto', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000');
    });

    // ===== TESTS DE DASHBOARD =====
    test('E2E: login exitoso redirige a dashboard', async ({ page }) => {
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');
        const dashboard = page.locator('#dashboardScreen');
        await expect(dashboard).toBeVisible();
    });

    test('E2E: logout desde dashboard vuelve a login', async ({ page }) => {
        // Login
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Logout
        await page.click('#logoutBtn');

        const loginScreen = page.locator('#loginScreen');
        await expect(loginScreen).toBeVisible();
    });

    test('E2E: click en "Crear Producto" abre formulario', async ({ page }) => {
        // Login
        await page.fill('#email', 'testuser');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Click en opción crear producto
        await page.click('#option1');

        const productForm = page.locator('#productFormScreen');
        await expect(productForm).toBeVisible();
    });

    // ===== TESTS DE FORMULARIO DE PRODUCTO =====
    test('E2E: crear producto con datos válidos', async ({ page }) => {
        // Login
        await page.fill('#email', 'admin@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Llenar formulario
        await page.fill('#productName', 'Arroz Integral');
        await page.fill('#productWeight', '2.5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Colombiano');
        await page.fill('#productDescription', 'Arroz integral de alta calidad, rico en fibra y nutrientes');

        // Guardar
        await page.click('#saveProductBtn');

        // Verificar mensaje de éxito
        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
        await expect(successMsg).toContainText('Producto guardado exitosamente');
    });

    test('E2E: validar campos requeridos en producto', async ({ page }) => {
        // Login
        await page.fill('#email', 'john_doe');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Intentar guardar sin llenar nada
        await page.click('#saveProductBtn');

        // Verificar errores
        const nameError = page.locator('#productNameError');
        const weightError = page.locator('#productWeightError');
        const unitError = page.locator('#productUnitError');

        await expect(nameError).toContainText('Nombre del producto es requerido');
        await expect(weightError).toContainText('Peso es requerido');
        await expect(unitError).toContainText('Selecciona una unidad de medida');
    });

    test('E2E: validar peso número positivo', async ({ page }) => {
        // Login
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Llenar con peso inválido
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '-5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción con mínimo 10 caracteres');

        // Intentar guardar
        await page.click('#saveProductBtn');

        // Verificar error de peso
        const weightError = page.locator('#productWeightError');
        await expect(weightError).toContainText('Peso debe ser un número mayor a 0');
    });

    test('E2E: validar descripción mínimo 10 caracteres', async ({ page }) => {
        // Login
        await page.fill('#email', 'admin@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Llenar con descripción muy corta
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'lb');
        await page.fill('#productOrigin', 'Importado');
        await page.fill('#productDescription', 'Corta');

        // Intentar guardar
        await page.click('#saveProductBtn');

        // Verificar error de descripción
        const descError = page.locator('#productDescriptionError');
        await expect(descError).toContainText('Descripción debe tener mínimo 10 caracteres');
    });

    test('E2E: botón volver regresa al dashboard', async ({ page }) => {
        // Login
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Click en volver
        await page.click('#backBtn');

        // Verificar que está en dashboard
        const dashboard = page.locator('#dashboardScreen');
        await expect(dashboard).toBeVisible();

        const productForm = page.locator('#productFormScreen');
        await expect(productForm).toBeHidden();
    });

    test('E2E: guardar producto redirige a dashboard', async ({ page }) => {
        // Login
        await page.fill('#email', 'john_doe');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Llenar y guardar
        await page.fill('#productName', 'Café Colombiano');
        await page.fill('#productWeight', '0.5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Eje Cafetero');
        await page.fill('#productDescription', 'Café tostado de excelente calidad con aroma intenso');

        await page.click('#saveProductBtn');

        // Esperar a que aparezca el mensaje de éxito
        await page.waitForSelector('#productSuccessMessage');

        // Esperar a que redirija al dashboard (2 segundos delay)
        await page.waitForTimeout(2500);

        const dashboard = page.locator('#dashboardScreen');
        await expect(dashboard).toBeVisible();

        const productForm = page.locator('#productFormScreen');
        await expect(productForm).toBeHidden();
    });

    test('E2E: unidades de medida (kg y lb) funcionan correctamente', async ({ page }) => {
        // Login
        await page.fill('#email', 'admin@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');

        // Abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Test con kg
        await page.fill('#productName', 'Producto kg');
        await page.fill('#productWeight', '10');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Producto en kilogramos para prueba');

        await page.click('#saveProductBtn');
        await page.waitForSelector('#productSuccessMessage');

        // Volver al formulario
        await page.goto('http://localhost:3000');
        await page.fill('#email', 'admin@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        await page.waitForSelector('#dashboardScreen');
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Test con lb
        await page.fill('#productName', 'Producto lb');
        await page.fill('#productWeight', '22');
        await page.selectOption('#productUnit', 'lb');
        await page.fill('#productOrigin', 'Importado');
        await page.fill('#productDescription', 'Producto en libras para prueba');

        await page.click('#saveProductBtn');
        await page.waitForSelector('#productSuccessMessage');
        await expect(page.locator('#productSuccessMessage')).toContainText('Producto guardado exitosamente');
    });
});
