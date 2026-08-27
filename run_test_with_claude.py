#!/usr/bin/env python3
"""
Test runner con integración Claude CLI
Ejecuta tests y si fallan, envía errores a Claude para sugerencias
"""

import subprocess
import sys
from pathlib import Path
from typing import List, Tuple
import json
import tempfile

class TestRunner:
    def __init__(self):
        self.tests_dir = Path(__file__).parent / "tests"
        self.results = {}

    def find_test_files(self, pattern: str = None) -> List[str]:
        """Encuentra archivos .spec.ts"""
        spec_files = sorted(self.tests_dir.glob("*.spec.ts"))

        if pattern and pattern != "--all":
            spec_files = [f for f in spec_files if pattern.lower() in f.name.lower()]

        return [f.name for f in spec_files]

    def run_test(self, test_file: str) -> Tuple[int, str, str]:
        """Ejecuta test específico y captura output"""
        print(f"\n{'='*60}")
        print(f"▶ Ejecutando: {test_file}")
        print(f"{'='*60}\n")

        project_root = Path(__file__).parent
        cmd = f"npm test -- tests/{test_file}"
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            cwd=project_root,
            shell=True
        )

        return result.returncode, result.stdout, result.stderr

    def extract_errors(self, output: str) -> str:
        """Extrae errores del output de Playwright"""
        errors = []
        lines = output.split('\n')

        for i, line in enumerate(lines):
            if 'Error' in line or 'FAILED' in line or 'AssertionError' in line or '✗' in line:
                start = max(0, i - 1)
                end = min(len(lines), i + 2)
                context = '\n'.join(lines[start:end])
                errors.append(context)

        return '\n'.join(errors) if errors else None

    def analyze_with_claude(self, test_file: str, stdout: str, stderr: str) -> bool:
        """Envía errores a Claude CLI y recibe análisis"""
        errors = self.extract_errors(stdout) or self.extract_errors(stderr)
        if not errors:
            print("✓ Tests pasaron. No hay errores.")
            return True

        prompt = f"""Eres QA Automation Engineer. Analiza estos errores de test Playwright y sugiere correcciones.

TEST: {test_file}

ERRORES:
{errors}

ÚLTIMAS LÍNEAS DEL OUTPUT:
{(stdout + stderr)[-1000:]}

Responde con:
1. Problema: [descripción corta]
2. Causa: [por qué]
3. Solución: [pasos específicos]
4. Archivos a cambiar: [cuáles]"""

        print("\n📤 Enviando a Claude CLI para análisis...\n")

        # Usar claude -p para enviar prompt
        result = subprocess.run(
            ["claude", "-p", prompt],
            capture_output=False,
            text=True
        )

        return result.returncode == 0

    def print_report(self):
        """Imprime reporte final"""
        print("\n" + "="*60)
        print("📊 REPORTE FINAL")
        print("="*60)

        passed = sum(1 for v in self.results.values() if v['status'] == 'PASS')
        failed = sum(1 for v in self.results.values() if v['status'] == 'FAIL')
        total = len(self.results)

        for test_name, data in self.results.items():
            status_icon = "✓" if data['status'] == 'PASS' else "✗"
            print(f"{status_icon} {test_name}: {data['status']}")

        print(f"\nTotal: {total} | Pasados: {passed} | Fallidos: {failed}")
        print("="*60 + "\n")

        if failed > 0:
            print(f"❌ {failed} test(s) fallaron. Ejecuta con --fix para análisis.\n")

    def run_all(self, test_files: List[str], analyze: bool = False):
        """Ejecuta todos los tests"""
        for test_file in test_files:
            returncode, stdout, stderr = self.run_test(test_file)

            if returncode == 0:
                self.results[test_file] = {'status': 'PASS'}
                print(f"✓ {test_file} PASÓ")
            else:
                self.results[test_file] = {'status': 'FAIL', 'stdout': stdout, 'stderr': stderr}
                print(f"✗ {test_file} FALLÓ")

                if analyze:
                    self.analyze_with_claude(test_file, stdout, stderr)

        self.print_report()

    def run_single(self, test_file: str, analyze: bool = False):
        """Ejecuta un test específico"""
        test_path = self.tests_dir / test_file

        if not test_path.exists():
            matches = self.find_test_files(test_file)
            if not matches:
                print(f"❌ No encontrado: {test_file}")
                print(f"Archivos disponibles:")
                for f in self.find_test_files():
                    print(f"  - {f}")
                sys.exit(1)
            test_file = matches[0]

        returncode, stdout, stderr = self.run_test(test_file)

        if stdout:
            print(stdout)
        if stderr:
            print(stderr, file=sys.stderr)

        if returncode != 0:
            print("\n" + "="*60)
            print("❌ Test falló")
            print("="*60)

            if analyze:
                self.analyze_with_claude(test_file, stdout, stderr)
        else:
            print("\n✓ Test pasó!")

        sys.exit(returncode)

def main():
    runner = TestRunner()

    analyze = "--fix" in sys.argv
    run_all = "--all" in sys.argv

    args = [arg for arg in sys.argv[1:] if not arg.startswith("--")]

    if run_all:
        test_files = runner.find_test_files()
        runner.run_all(test_files, analyze)
    elif args:
        runner.run_single(args[0], analyze)
    else:
        print("Test Runner con Claude CLI")
        print("\nUso:")
        print("  python run_test_with_claude.py                        # Todos")
        print("  python run_test_with_claude.py guardarProducto        # Específico")
        print("  python run_test_with_claude.py guardarProducto --fix  # + análisis")
        print("  python run_test_with_claude.py --all --fix            # Todos + análisis")
        print("\nArchivos:")
        for f in runner.find_test_files():
            print(f"  - {f}")

if __name__ == "__main__":
    main()
