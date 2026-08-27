import { test, expect } from '@playwright/test';

test.describe('Guardar Producto - Validaciones Completas', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000');
        // Login automático para cada test
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');
        await page.waitForSelector('#dashboardScreen');
        // Abrir formulario de producto
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');
    });

    // ===== HAPPY PATH - CASOS EXITOSOS =====
    test('Guardar producto con datos válidos completos', async ({ page }) => {
        await page.fill('#productName', 'Café Premium');
        await page.fill('#productWeight', '0.5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Colombia');
        await page.fill('#productDescription', 'Café tostado oscuro con notas de chocolate y caramelo');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
        await expect(successMsg).toContainText('Producto guardado exitosamente');
    });

    test('Guardar producto con peso en libras', async ({ page }) => {
        await page.fill('#productName', 'Harina de Trigo');
        await page.fill('#productWeight', '5');
        await page.selectOption('#productUnit', 'lb');
        await page.fill('#productOrigin', 'Importado');
        await page.fill('#productDescription', 'Harina de trigo blanca refinada de excelente calidad');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    test('Guardar múltiples productos en sesión', async ({ page }) => {
        // Producto 1
        await page.fill('#productName', 'Producto 1');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Primer producto de prueba completo');
        await page.click('#saveProductBtn');

        await page.waitForSelector('#productSuccessMessage');
        await page.waitForTimeout(2500);

        // Debería estar de vuelta en dashboard
        const dashboard = page.locator('#dashboardScreen');
        await expect(dashboard).toBeVisible();

        // Volver a abrir formulario
        await page.click('#option1');
        await page.waitForSelector('#productFormScreen');

        // Producto 2
        await page.fill('#productName', 'Producto 2');
        await page.fill('#productWeight', '2.5');
        await page.selectOption('#productUnit', 'lb');
        await page.fill('#productOrigin', 'Importado');
        await page.fill('#productDescription', 'Segundo producto de prueba con descripción más larga');
        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    // ===== VALIDACION DE NOMBRE =====
    test('Nombre producto requerido', async ({ page }) => {
        await page.locator('#productName').clear();
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const nameError = page.locator('#productNameError');
        await expect(nameError).toContainText('Nombre del producto es requerido');
    });

    test('Nombre con espacios en blanco se rechaza', async ({ page }) => {
        await page.fill('#productName', '   ');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const nameError = page.locator('#productNameError');
        await expect(nameError).toContainText('Nombre del producto es requerido');
    });

    test('Nombre con caracteres especiales se acepta', async ({ page }) => {
        await page.fill('#productName', 'Café & Té Premium ™');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    // ===== VALIDACION DE PESO =====
    test('Peso requerido', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.locator('#productWeight').clear();
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const weightError = page.locator('#productWeightError');
        await expect(weightError).toContainText('Peso es requerido');
    });

    test('Peso negativo se rechaza', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '-5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const weightError = page.locator('#productWeightError');
        await expect(weightError).toContainText('Peso debe ser un número mayor a 0');
    });

    test('Peso cero se rechaza', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '0');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const weightError = page.locator('#productWeightError');
        await expect(weightError).toContainText('Peso debe ser un número mayor a 0');
    });

    test('Peso texto se rechaza', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', 'abc');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const weightError = page.locator('#productWeightError');
        await expect(weightError).toContainText('Peso debe ser un número mayor a 0');
    });

    test('Peso decimal válido se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '0.25');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    test('Peso muy grande se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '9999.99');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    // ===== VALIDACION DE UNIDAD DE MEDIDA =====
    test('Unidad de medida requerida', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        // No seleccionar unidad
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const unitError = page.locator('#productUnitError');
        await expect(unitError).toContainText('Selecciona una unidad de medida');
    });

    test('Kg es opción válida', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    test('Lb es opción válida', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '11');
        await page.selectOption('#productUnit', 'lb');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    // ===== VALIDACION DE ORIGEN =====
    test('Origen requerido', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.locator('#productOrigin').clear();
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const originError = page.locator('#productOriginError');
        await expect(originError).toContainText('Local origen es requerido');
    });

    test('Origen con espacios en blanco se rechaza', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', '   ');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const originError = page.locator('#productOriginError');
        await expect(originError).toContainText('Local origen es requerido');
    });

    test('Origen con caracteres especiales se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Eje Cafetero - Colombia/2024');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    // ===== VALIDACION DE DESCRIPCION =====
    test('Descripción requerida', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.locator('#productDescription').clear();

        await page.click('#saveProductBtn');

        const descError = page.locator('#productDescriptionError');
        await expect(descError).toContainText('Descripción es requerida');
    });

    test('Descripción menor a 10 caracteres se rechaza', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Corta');

        await page.click('#saveProductBtn');

        const descError = page.locator('#productDescriptionError');
        await expect(descError).toContainText('Descripción debe tener mínimo 10 caracteres');
    });

    test('Descripción exactamente 10 caracteres se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', '1234567890'); // Exactamente 10

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    test('Descripción con 11 caracteres se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', '12345678901'); // 11 caracteres

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    test('Descripción muy larga se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        const longDesc = 'Este es un producto de excelente calidad con muchas características especiales. Contiene ingredientes premium seleccionados cuidadosamente para garantizar la mejor experiencia al usuario.';
        await page.fill('#productDescription', longDesc);

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    test('Descripción con saltos de línea se acepta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Línea 1\nLínea 2 para completar');

        await page.click('#saveProductBtn');

        const successMsg = page.locator('#productSuccessMessage');
        await expect(successMsg).toBeVisible();
    });

    // ===== ERRORES MULTIPLES =====
    test('Validar todos los campos vacíos simultáneamente', async ({ page }) => {
        await page.click('#saveProductBtn');

        const nameError = page.locator('#productNameError');
        const weightError = page.locator('#productWeightError');
        const unitError = page.locator('#productUnitError');
        const originError = page.locator('#productOriginError');
        const descError = page.locator('#productDescriptionError');

        await expect(nameError).toContainText('Nombre del producto es requerido');
        await expect(weightError).toContainText('Peso es requerido');
        await expect(unitError).toContainText('Selecciona una unidad de medida');
        await expect(originError).toContainText('Local origen es requerido');
        await expect(descError).toContainText('Descripción es requerida');
    });

    test('Validar múltiples errores: peso negativo y descripción corta', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '-10');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Corto');

        await page.click('#saveProductBtn');

        const weightError = page.locator('#productWeightError');
        const descError = page.locator('#productDescriptionError');

        await expect(weightError).toContainText('Peso debe ser un número mayor a 0');
        await expect(descError).toContainText('Descripción debe tener mínimo 10 caracteres');
    });

    // ===== LIMPIEZA DE ERRORES =====
    test('Error de nombre se limpia al escribir', async ({ page }) => {
        await page.fill('#productWeight', '1');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        let nameError = page.locator('#productNameError');
        await expect(nameError).toContainText('Nombre del producto es requerido');

        // Escribir en nombre
        await page.fill('#productName', 'Producto');

        nameError = page.locator('#productNameError');
        await expect(nameError).toHaveText('');
    });

    test('Error de peso se limpia al escribir', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '-5');
        await page.selectOption('#productUnit', 'kg');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        let weightError = page.locator('#productWeightError');
        await expect(weightError).toContainText('Peso debe ser un número mayor a 0');

        // Corregir peso
        await page.fill('#productWeight', '5');

        weightError = page.locator('#productWeightError');
        await expect(weightError).toHaveText('');
    });

    test('Error de unidad se limpia al seleccionar', async ({ page }) => {
        await page.fill('#productName', 'Producto Test');
        await page.fill('#productWeight', '1');
        await page.fill('#productOrigin', 'Local');
        await page.fill('#productDescription', 'Descripción válida con 10 caracteres');

        await page.click('#saveProductBtn');

        let unitError = page.locator('#productUnitError');
        await expect(unitError).toContainText('Selecciona una unidad de medida');

        // Seleccionar unidad
        await page.selectOption('#productUnit', 'kg');

        unitError = page.locator('#productUnitError');
        await expect(unitError).toHaveText('');
    });
});
