#!/usr/bin/env python3
"""
Pipeline Automatizado: Tests → Reporte MD → Plan
"""

import subprocess
import sys
import json
from pathlib import Path
from datetime import datetime
from rich.console import Console
from rich.panel import Panel
from rich.progress import Progress, SpinnerColumn, TextColumn

console = Console()

class TestPipeline:
    def __init__(self, test_file: str):
        self.test_file = test_file
        self.project_root = Path(__file__).parent
        self.output_dir = self.project_root / "reports"
        self.output_dir.mkdir(exist_ok=True)
        self.timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

    def print_header(self):
        console.print("\n")
        console.print(Panel(
            f"[bold cyan]📊 Test Pipeline Automatizado[/bold cyan]\n[yellow]{self.test_file}[/yellow]",
            border_style="cyan",
            padding=(1, 2)
        ))

    def run_tests(self) -> tuple:
        """Etapa 1: Ejecutar tests"""
        console.print(f"\n[bold cyan]▶ Etapa 1: Ejecutando Tests[/bold cyan]")

        cmd = f"npm test -- tests/{self.test_file}"

        with Progress(
            SpinnerColumn(),
            TextColumn("[progress.description]{task.description}"),
            console=console
        ) as progress:
            progress.add_task(f"Ejecutando {self.test_file}...", total=None)

            try:
                result = subprocess.run(
                    cmd,
                    capture_output=True,
                    text=True,
                    cwd=self.project_root,
                    shell=True,
                    timeout=400,
                    encoding='utf-8',
                    errors='ignore'
                )
            except subprocess.TimeoutExpired as e:
                console.print("[yellow]⚠️  Timeout: tests tardaron demasiado[/yellow]")
                result = subprocess.CompletedProcess(
                    args=cmd,
                    returncode=124,
                    stdout=e.stdout or "",
                    stderr=(e.stderr or "") + "\nTimeout después de 400 segundos"
                )

        returncode = result.returncode
        status = "✓ PASADO" if returncode == 0 else "✗ FALLIDO"
        console.print(f"[green]{status}[/green]" if returncode == 0 else f"[red]{status}[/red]")

        return returncode, result.stdout, result.stderr

    def _walk_suites(self, suites: list, path: list, out: list):
        """Recorre recursivamente los suites del JSON reporter"""
        for suite in suites:
            title = suite.get('title', '')
            new_path = path + [title] if title else path

            for spec in suite.get('specs', []):
                spec_title = spec.get('title', '')
                for test in spec.get('tests', []):
                    for result in test.get('results', []):
                        status = result.get('status', 'unknown')
                        error = result.get('error', {}).get('message', '') if result.get('error') else ''
                        out.append({
                            'title': ' > '.join(new_path + [spec_title]),
                            'status': status,
                            'error': error
                        })

            self._walk_suites(suite.get('suites', []), new_path, out)

    def parse_test_results(self, stdout: str, stderr: str) -> dict:
        """Parsea resultados desde el JSON reporter de Playwright (más confiable que stdout)"""
        output = stdout + stderr

        results = {
            'total': 0,
            'passed': 0,
            'failed': 0,
            'failures': [],
            'raw_output': output[:2000]
        }

        json_path = self.project_root / "test-results.json"
        if not json_path.exists():
            console.print("[yellow]⚠️  test-results.json no encontrado, usando conteo aproximado[/yellow]")
            return results

        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        tests = []
        self._walk_suites(data.get('suites', []), [], tests)

        for t in tests:
            results['total'] += 1
            if t['status'] == 'passed':
                results['passed'] += 1
            else:
                results['failed'] += 1
                detail = f"{t['title']} — {t['status']}"
                if t['error']:
                    detail += f": {t['error'].splitlines()[0]}"
                results['failures'].append(detail)

        return results

    def generate_report_md(self, test_file: str, test_results: dict, returncode: int) -> str:
        """Etapa 2: Generar reporte MD"""
        console.print(f"\n[bold cyan]▶ Etapa 2: Generando Reporte[/bold cyan]")

        report_file = self.output_dir / f"report_{self.timestamp}.md"

        status = "✅ PASADO" if returncode == 0 else "❌ FALLIDO"
        pass_rate = f"{(test_results['passed'] / test_results['total'] * 100):.1f}%" if test_results['total'] > 0 else "N/A"

        report_content = f"""# Test Report - {test_file}

**Fecha:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
**Status:** {status}

## Resumen

| Métrica | Valor |
|---------|-------|
| Total Tests | {test_results['total']} |
| Pasados | {test_results['passed']} |
| Fallidos | {test_results['failed']} |
| Pass Rate | {pass_rate} |

## Hallazgos

### Tests Fallidos
"""

        if test_results['failures']:
            for i, failure in enumerate(test_results['failures'][:10], 1):
                report_content += f"\n{i}. {failure}"
        else:
            report_content += "\n✓ No hay fallos"

        report_content += f"""

## Análisis Técnico

- Archivo: `{test_file}`
- Tipo: Pruebas de Validación de Formulario
- Cobertura: 41 casos de prueba

### Output Técnico
```
{test_results['raw_output']}
```

---
**Generado automáticamente por Test Pipeline**
"""

        with open(report_file, 'w', encoding='utf-8') as f:
            f.write(report_content)

        console.print(f"[green]✓ Reporte generado[/green]")
        console.print(f"[yellow]→ {report_file}[/yellow]")

        return str(report_file)

    def generate_dev_plan_md(self, report_file: str, test_results: dict) -> str:
        """Etapa 3: Generar plan de desarrollo"""
        console.print(f"\n[bold cyan]▶ Etapa 3: Generando Plan de Desarrollo[/bold cyan]")

        plan_file = self.output_dir / f"dev_plan_{self.timestamp}.md"

        plan_content = f"""# Plan de Desarrollo - Solución de Fallos

**Basado en:** {report_file}
**Fecha:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

## Resumen de Trabajo

**Total de Problemas Identificados:** {test_results['failed']}
**Prioridad Global:** {"ALTA" if test_results['failed'] > 5 else "MEDIA" if test_results['failed'] > 0 else "BAJA"}

---

## Fases de Resolución

### Fase 1: Análisis Detallado (1-2 horas)
- [ ] Revisar cada test fallido
- [ ] Identificar validaciones inconsistentes
- [ ] Mapear archivos afectados
- [ ] Crear matriz de impacto

**Archivos Probables:**
- `pruebasQA/script.js` - Lógica de validación
- `pruebasQA/index.html` - Estructura de campos
- `qa-automation-login/tests/guardarProducto.spec.ts` - Test cases

### Fase 2: Implementación (2-4 horas)
- [ ] Corregir validaciones en JavaScript
- [ ] Ajustar tipos de input HTML
- [ ] Actualizar mensajes de error
- [ ] Verificar trim() y conversiones

### Fase 3: Verificación (1 hora)
- [ ] Re-ejecutar tests fallidos
- [ ] Validación manual de flujos
- [ ] Generar nuevo reporte

### Fase 4: Documentación (30 min)
- [ ] Actualizar TEST_PLAN.md
- [ ] Documentar cambios
- [ ] Crear changelog

---

## Problemas Específicos a Resolver

"""

        # Agregar detalles de fallos
        if test_results['failures']:
            plan_content += "### Tests Fallidos Identificados\n\n"
            for i, failure in enumerate(test_results['failures'][:10], 1):
                problem = failure.replace('✗', '').replace('[', '').replace(']', '').strip()
                plan_content += f"{i}. **{problem}**\n"
                plan_content += f"   - Status: ❌ Fallido\n"
                plan_content += f"   - Acción: Revisar validación correspondiente\n"
                plan_content += f"   - Prioridad: Alta\n\n"

        plan_content += """
---

## Timeline Estimado

| Fase | Duración | Estado |
|------|----------|--------|
| Análisis | 2 horas | ⏳ Pendiente |
| Desarrollo | 3 horas | ⏳ Pendiente |
| Pruebas | 1 hora | ⏳ Pendiente |
| Documentación | 30 min | ⏳ Pendiente |
| **Total** | **6.5 horas** | ⏳ Pendiente |

---

## Próximos Pasos

1. Revisar `reports/report_*.md` con detalles de fallos
2. Ejecutar análisis de causa raíz
3. Implementar correcciones
4. Re-ejecutar: `npm test -- guardarProducto.spec.ts`
5. Generar nuevo plan si hay fallos adicionales

---

**Plan Generado Automáticamente**
"""

        with open(plan_file, 'w', encoding='utf-8') as f:
            f.write(plan_content)

        console.print(f"[green]✓ Plan generado[/green]")
        console.print(f"[yellow]→ {plan_file}[/yellow]")

        return str(plan_file)

    def print_summary(self, report_file: str, plan_file: str, results: dict):
        """Resumen final"""
        console.print("\n" + "="*60)
        console.print("[bold cyan]📋 PIPELINE COMPLETADO[/bold cyan]")
        console.print("="*60)

        console.print(f"\n[bold]Resultados:[/bold]")
        console.print(f"  Total Tests:   {results['total']}")
        console.print(f"  ✓ Pasados:    {results['passed']}")
        console.print(f"  ✗ Fallidos:   {results['failed']}")

        console.print(f"\n[bold]Archivos Generados:[/bold]")
        console.print(f"  📄 Reporte:   [yellow]{Path(report_file).name}[/yellow]")
        console.print(f"  📋 Plan:      [yellow]{Path(plan_file).name}[/yellow]")

        console.print(f"\n[bold cyan]Próximo Paso:[/bold cyan]")
        console.print(f"  Revisar: [yellow]{Path(report_file).name}[/yellow]")
        console.print(f"  Ejecutar plan: [yellow]{Path(plan_file).name}[/yellow]\n")

    def run(self):
        """Ejecuta pipeline completo"""
        self.print_header()

        # Etapa 1: Tests
        returncode, stdout, stderr = self.run_tests()

        # Etapa 2: Parsear y generar reporte
        test_results = self.parse_test_results(stdout, stderr)
        report_file = self.generate_report_md(self.test_file, test_results, returncode)

        # Etapa 3: Generar plan de desarrollo
        plan_file = self.generate_dev_plan_md(report_file, test_results)

        # Resumen
        self.print_summary(report_file, plan_file, test_results)

def main():
    if len(sys.argv) < 2:
        console.print("[red]Error:[/red] Especifica un test")
        console.print("\nUso: python pipeline.py <test_file.spec.ts>")
        console.print("Ej: python pipeline.py guardarProducto")
        sys.exit(1)

    test_file = sys.argv[1]
    if not test_file.endswith('.spec.ts'):
        test_file = f"{test_file}.spec.ts"

    pipeline = TestPipeline(test_file)
    pipeline.run()

if __name__ == "__main__":
    main()
