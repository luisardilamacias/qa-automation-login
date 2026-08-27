import { test, expect } from '@playwright/test';

test.describe('Login Regression Tests', () => {
    test.beforeEach(async ({ page }) => {
        // Cambia a tu URL localhost cuando tengas servidor corriendo
        await page.goto('http://localhost:3000');
        //await page.goto('file:///C:/Users/lardila/Desktop/Plan de estudio c%23/pruebasQA/index.html');
    });

    test('should login with valid email and password', async ({ page }) => {
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const successMsg = page.locator('.success-message');
        await expect(successMsg).toBeVisible();
        await expect(successMsg).toContainText('Login exitoso');
    });

    test('should login with valid username', async ({ page }) => {
        await page.fill('#email', 'testuser');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const successMsg = page.locator('.success-message');
        await expect(successMsg).toBeVisible();
    });

    test('should login with admin credentials', async ({ page }) => {
        await page.fill('#email', 'admin@test.com');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const successMsg = page.locator('.success-message');
        await expect(successMsg).toBeVisible();
    });

    test('should show error with invalid credentials', async ({ page }) => {
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', 'wrongpassword');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const errorMsg = page.locator('.error-message-box');
        await expect(errorMsg).toBeVisible();
        await expect(errorMsg).toContainText('Email/usuario o contraseña incorrectos');
    });

    test('should show error with non-existent user', async ({ page }) => {
        await page.fill('#email', 'nobody@test.com');
        await page.fill('#password', 'anypassword');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const errorMsg = page.locator('.error-message-box');
        await expect(errorMsg).toBeVisible();
    });

    test('should disable button without robot checkbox', async ({ page }) => {
        const loginBtn = page.locator('#loginBtn');
        await expect(loginBtn).toBeDisabled();

        await page.check('#notRobot');
        await expect(loginBtn).toBeEnabled();

        await page.uncheck('#notRobot');
        await expect(loginBtn).toBeDisabled();
    });

    test('should validate email format', async ({ page }) => {
        await page.fill('#email', 'ab');
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const emailError = page.locator('#emailError');
        await expect(emailError).toContainText('Usuario debe tener mínimo 3 caracteres');
    });

    test('should validate password minimum length', async ({ page }) => {
        await page.fill('#email', 'test@test.com');
        await page.fill('#password', '123');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const passwordError = page.locator('#passwordError');
        await expect(passwordError).toContainText('Contraseña debe tener al menos 6 caracteres');
    });

    test('should require email or username', async ({ page }) => {
        await page.locator('#email').clear();
        await page.fill('#password', '123456');
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const emailError = page.locator('#emailError');
        await expect(emailError).toContainText('Email o usuario requerido');
    });

    test('should require password', async ({ page }) => {
        await page.fill('#email', 'test@test.com');
        await page.locator('#password').clear();
        await page.check('#notRobot');
        await page.click('#loginBtn');

        const passwordError = page.locator('#passwordError');
        await expect(passwordError).toContainText('Contraseña requerida');
    });
});
