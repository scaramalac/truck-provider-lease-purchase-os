import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import ts from 'typescript';

// SCRIPTS-TRANSPILE probes: CLI entry points under scripts/ are never imported by
// the test corpus — they are the exact blind spot of the host typecheck impossibility
// (tsc --noEmit is heap-infeasible on the lane host; see CONFORMANCE-RUNBOOK constraints).
// Syntax-level breakage in a script is invisible to every behavioral suite — proven
// 2026-12-22 when verify-audit-chain.ts carried an unterminated string literal
// (raw newline inside single quotes, introduced by patch-script escape mangling)
// while the R-6 audit-chain suite stayed green through the lib import path.
// Transpile-only checking catches syntax/structure errors at trivial memory cost;
// type-level verification remains CI/Linux typecheck at push.

function transpileErrors(file: string): string[] {
  const src = fs.readFileSync(file, 'utf8');
  const out = ts.transpileModule(src, {
    compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    reportDiagnostics: true,
    fileName: file
  });
  return (out.diagnostics ?? [])
    .filter((d) => d.category === ts.DiagnosticCategory.Error)
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' '));
}

describe('SCRIPTS-TRANSPILE: every CLI entry point under scripts/ is syntax-clean', () => {
  const scriptsDir = path.join(process.cwd(), 'scripts');
  const scripts = fs.readdirSync(scriptsDir).filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'));

  it('SCRIPTS-TRANSPILE-P1-CORPUS-NONEMPTY', () => {
    expect(scripts.length).toBeGreaterThan(0);
  });

  it('SCRIPTS-TRANSPILE-P2-ALL-CLEAN', () => {
    const failures: string[] = [];
    for (const script of scripts) {
      const errors = transpileErrors(path.join(scriptsDir, script));
      for (const e of errors) failures.push(`${script}: ${e.slice(0, 120)}`);
    }
    expect(failures, failures.join(' | ')).toEqual([]);
  });

  it('SCRIPTS-TRANSPILE-P3-AUDIT-CHAIN-ENTRY-CLEAN — R-6 CLI pin', () => {
    // the exact regression pin for the 2026-12-22 defect: the audit-chain verifier
    // CLI must never again rot while the lib-level suite stays green
    const errors = transpileErrors(path.join(scriptsDir, 'verify-audit-chain.ts'));
    expect(errors).toEqual([]);
    const src = fs.readFileSync(path.join(scriptsDir, 'verify-audit-chain.ts'), 'utf8');
    expect(src).not.toContain("join('\n')".replace('\n', '\n'));
  });
});
