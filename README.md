# QA Automation - Login Regression Tests

Proyecto de automatización de pruebas para validar regresión en el módulo de login.

## Estructura

```
qa-automation-login/
├── tests/
│   └── login.spec.ts          ← Tests de regresión del login
├── playwright.config.ts        ← Configuración de Playwright
├── package.json                ← Dependencias
└── README.md                   ← Este archivo
```

## Instalación

```bash
cd qa-automation-login
npm install
```

## Configuración

Abre `login.spec.ts` y actualiza la URL según tu ambiente:

```typescript
// Para archivo local (actual)
await page.goto('file:///C:/Users/lardila/Desktop/Plan de estudio c%23/pruebasQA/index.html');

// Para servidor local
await page.goto('http://localhost:3000');
```

## Ejecutar Tests

**Modo terminal (headless):**
```bash
npm test
```

**Modo visual (ver navegador):**
```bash
npm run test:ui
```

**Modo debug (paso a paso):**
```bash
npm run test:debug
```

**Ver reporte HTML:**
```bash
npm run test:report
```

## Casos de Regresión Incluidos

- ✓ Login con email válido
- ✓ Login con usuario válido
- ✓ Login con admin
- ✗ Error con credenciales inválidas
- ✗ Error con usuario no existente
- ✓ Botón deshabilitado sin checkbox
- ✗ Validación de formato email/usuario
- ✗ Validación de longitud contraseña
- ✗ Email/usuario requerido
- ✗ Contraseña requerida

## CI/CD

Para ejecutar en GitHub Actions / GitLab CI / Jenkins:

```bash
npm install
npm test
```

## Notas

- Tests son independientes (cada uno hace setUp con `beforeEach`)
- HTML report se genera automáticamente en `playwright-report/`
- Screenshots de fallos en `test-results/`
