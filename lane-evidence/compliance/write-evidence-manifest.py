from pathlib import Path
import hashlib
import subprocess
from datetime import datetime, timezone

out_dir = Path(__file__).resolve().parent

def git(args):
    return subprocess.check_output(['git'] + args, cwd=out_dir.parents[1], text=True).strip()

def read_exit(name):
    path = out_dir / name
    return path.read_text(encoding='utf-8').strip() if path.exists() else 'missing'

lines = [
    'Compliance evidence command manifest',
    f"generated_utc: {datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z')}",
    f"branch: {git(['branch', '--show-current'])}",
    f"local_head_before_evidence_commit: {git(['rev-parse', 'HEAD'])}",
    f"audited_integration_head: {git(['rev-parse', 'origin/devin/phase11-ancillary-election-consent'])}",
    'probe command: node node_modules/tsx/dist/cli.mjs lane-evidence/compliance/compliance-probe.ts > lane-evidence/compliance/compliance-probe-output.txt 2> lane-evidence/compliance/compliance-probe-stderr.txt',
    f"probe observed exit code: {read_exit('compliance-probe-exit.txt')}",
    'audit scan command: node node_modules/tsx/dist/cli.mjs lane-evidence/compliance/audit-coverage-scan.ts > lane-evidence/compliance/audit-coverage-scan.txt 2> lane-evidence/compliance/audit-coverage-scan-stderr.txt',
    f"audit scan observed exit code: {read_exit('audit-coverage-scan-exit.txt')}",
    'protected-floor test command: npx vitest run tests/unit/settlement-protected-floor-waterfall.test.ts > lane-evidence/compliance/protected-floor-test-output.txt 2> lane-evidence/compliance/protected-floor-test-stderr.txt',
    f"protected-floor test observed exit code: {read_exit('protected-floor-test-exit.txt')}",
    'evidence generation command: python lane-evidence/compliance/generate-compliance-evidence.py > lane-evidence/compliance/evidence-generator-output.txt 2> lane-evidence/compliance/evidence-generator-stderr.txt',
    f"evidence generation observed exit code: {read_exit('evidence-generator-exit.txt')}",
    'citation validation command: python lane-evidence/compliance/validate-compliance-citations.py > lane-evidence/compliance/citation-validation.txt 2> lane-evidence/compliance/citation-validation-stderr.txt',
    f"citation validation observed exit code: {read_exit('citation-validation-exit.txt')}",
    'contract remediation baseline probe command: node node_modules/tsx/dist/cli.mjs lane-evidence/compliance/compliance-probe.ts > lane-evidence/compliance/contract-generation-remediation-baseline-probe.txt 2> lane-evidence/compliance/contract-generation-remediation-baseline-probe-stderr.txt',
    f"contract remediation baseline probe observed exit code: {read_exit('contract-generation-remediation-baseline-probe-exit.txt')}",
    'contract remediation citation validation command: python lane-evidence/compliance/validate-contract-remediation-citations.py > lane-evidence/compliance/contract-remediation-citation-validation.txt 2> lane-evidence/compliance/contract-remediation-citation-validation-stderr.txt',
    f"contract remediation citation validation observed exit code: {read_exit('contract-remediation-citation-validation-exit.txt')}",
    'illinois legal-scope currentness diff command: git diff --name-status f4d2204f530616172eab46234a6bc1f57e53f5d9..HEAD -- legal-package scripts/generate-legal-package-documents.ts scripts/validate-legal-package.ts lib/legal-package.ts tests/unit/legal-parity.test.ts > lane-evidence/compliance/illinois-analysis-scope-diff-current.txt',
    f"illinois legal-scope currentness diff observed exit code: {read_exit('illinois-analysis-scope-diff-exit.txt')}",
    'illinois/V5 analysis generation command: python lane-evidence/compliance/generate-illinois-v5-analysis.py > lane-evidence/compliance/illinois-analysis-generator-output.txt 2> lane-evidence/compliance/illinois-analysis-generator-stderr.txt',
    f"illinois/V5 analysis generation observed exit code: {read_exit('illinois-analysis-generator-exit.txt')}",
    'illinois/V5 artifact validation command: python lane-evidence/compliance/validate-illinois-v5-artifacts.py > lane-evidence/compliance/illinois-v5-artifact-validation.txt 2> lane-evidence/compliance/illinois-v5-artifact-validation-stderr.txt',
    f"illinois/V5 artifact validation observed exit code: {read_exit('illinois-v5-artifact-validation-exit.txt')}",
    'compliance currentness diff command series: recorded with exact commands in lane-evidence/compliance/compliance-currentness-diff-2026-12-17.txt',
    f"compliance currentness diff observed exit code: {read_exit('compliance-currentness-diff-exit.txt')}",
    'v5 official fixture validation command: V5_REFERENCE_FIXTURES_PATH=<host-local oracle> V4_GOLDEN_FIXTURE_SPEC_PATH=<host-local oracle> npm run validate:v5-reference-fixtures > lane-evidence/compliance/v5-reference-fixture-official-validation.txt 2> lane-evidence/compliance/v5-reference-fixture-official-validation-stderr.txt',
    f"v5 official fixture validation observed exit code: {read_exit('v5-reference-fixture-official-validation-exit.txt')}",
    'v5 independent fixture canon probe command: python lane-evidence/compliance/probe-v5-golden-fixture-canon.py > lane-evidence/compliance/v5-golden-fixture-canon-probe.txt 2> lane-evidence/compliance/v5-golden-fixture-canon-probe-stderr.txt',
    f"v5 independent fixture canon probe observed exit code: {read_exit('v5-golden-fixture-canon-probe-exit.txt')}",
    'v5 harness focused-test attempted command: npx vitest run tests/unit/v5-golden-fixture-harness.test.ts > lane-evidence/compliance/v5-golden-fixture-harness-test.txt 2> lane-evidence/compliance/v5-golden-fixture-harness-test-stderr.txt',
    f"v5 harness focused-test observed status: {read_exit('v5-golden-fixture-harness-test-exit.txt')}",
    'v5 fixture canon review validation command: python lane-evidence/compliance/validate-v5-fixture-canon-review.py > lane-evidence/compliance/v5-fixture-canon-review-validation.txt 2> lane-evidence/compliance/v5-fixture-canon-review-validation-stderr.txt',
    f"v5 fixture canon review validation observed exit code: {read_exit('v5-fixture-canon-review-validation-exit.txt')}",
    'signature-envelope currentness command series: recorded with exact commands in lane-evidence/compliance/signature-envelope-review-currentness-2026-12-17.txt',
    f"signature-envelope currentness observed exit code: {read_exit('signature-envelope-review-currentness-exit.txt')}",
    'signature-envelope canon review validation command: python lane-evidence/compliance/validate-signature-envelope-canon-review.py > lane-evidence/compliance/signature-envelope-canon-review-validation.txt 2> lane-evidence/compliance/signature-envelope-canon-review-validation-stderr.txt',
    f"signature-envelope canon review validation observed exit code: {read_exit('signature-envelope-canon-review-validation-exit.txt')}",
    'v5 source-ready addenda generation command: python lane-evidence/compliance/generate-v5-addenda-source-ready-drafts.py > lane-evidence/compliance/v5-addenda-source-ready-generator-output.txt 2> lane-evidence/compliance/v5-addenda-source-ready-generator-stderr.txt',
    f"v5 source-ready addenda generation observed exit code: {read_exit('v5-addenda-source-ready-generator-exit.txt')}",
    'v5 source-ready addenda validation command: python lane-evidence/compliance/validate-v5-addenda-source-ready-drafts.py > lane-evidence/compliance/v5-addenda-source-ready-validation.txt 2> lane-evidence/compliance/v5-addenda-source-ready-validation-stderr.txt',
    f"v5 source-ready addenda validation observed exit code: {read_exit('v5-addenda-source-ready-validation-exit.txt')}",
    'v5 source-ready currentness command series: recorded with exact commands in lane-evidence/compliance/v5-addenda-source-ready-currentness-2026-12-17.txt',
    f"v5 source-ready currentness observed exit code: {read_exit('v5-addenda-source-ready-currentness-exit.txt')}",
    'hybrid-domain canon scan command series: recorded with exact commands in lane-evidence/compliance/hybrid-domain-canon-scan-2026-12-17.txt',
    f"hybrid-domain canon scan observed exit code: {read_exit('hybrid-domain-canon-scan-exit.txt')}",
    'hybrid operating-model canon review validation command: python lane-evidence/compliance/validate-hybrid-operating-model-canon-review.py > lane-evidence/compliance/hybrid-operating-model-canon-review-validation.txt 2> lane-evidence/compliance/hybrid-operating-model-canon-review-validation-stderr.txt',
    f"hybrid operating-model canon review validation observed exit code: {read_exit('hybrid-operating-model-canon-review-validation-exit.txt')}",
    'g1/oracle hardening currentness command series: recorded with exact commands in lane-evidence/compliance/g1-oracle-hardening-currentness-2026-12-17.txt',
    f"g1/oracle hardening currentness observed exit code: {read_exit('g1-oracle-hardening-currentness-exit.txt')}",
    'g1/oracle hardening canon probe command: python lane-evidence/compliance/probe-g1-oracle-hardening-canon.py > lane-evidence/compliance/g1-oracle-hardening-canon-probe-run.txt 2> lane-evidence/compliance/g1-oracle-hardening-canon-probe-stderr.txt',
    f"g1/oracle hardening canon probe observed exit code: {read_exit('g1-oracle-hardening-canon-probe-exit.txt')}",
    'g1/oracle hardening review validation command: python lane-evidence/compliance/validate-g1-dom00-oracle-hardening-review.py > lane-evidence/compliance/g1-dom00-oracle-hardening-review-validation-run.txt 2> lane-evidence/compliance/g1-dom00-oracle-hardening-review-validation-stderr-run.txt',
    f"g1/oracle hardening review validation observed exit code: {read_exit('g1-dom00-oracle-hardening-review-validation-exit.txt')}",
    'g1 source-envelope currentness command series: recorded with exact commands in lane-evidence/compliance/g1-source-envelope-currentness-2026-12-17.txt',
    f"g1 source-envelope currentness observed exit code: {read_exit('g1-source-envelope-currentness-exit.txt')}",
    'g1 source-envelope canon probe command: python lane-evidence/compliance/probe-g1-source-envelope-canon.py > lane-evidence/compliance/g1-source-envelope-canon-probe-run.txt 2> lane-evidence/compliance/g1-source-envelope-canon-probe-stderr.txt',
    f"g1 source-envelope canon probe observed exit code: {read_exit('g1-source-envelope-canon-probe-exit.txt')}",
    'g1 source-envelope review validation command: python lane-evidence/compliance/validate-g1-source-envelope-canon-review.py > lane-evidence/compliance/g1-source-envelope-canon-review-validation-run.txt 2> lane-evidence/compliance/g1-source-envelope-canon-review-validation-stderr-run.txt',
    f"g1 source-envelope review validation observed exit code: {read_exit('g1-source-envelope-canon-review-validation-exit.txt')}",
    'v5 oracle-manifest wiring currentness command series: recorded with exact commands in lane-evidence/compliance/v5-oracle-manifest-wiring-currentness-2026-12-17.txt',
    f"v5 oracle-manifest wiring currentness observed exit code: {read_exit('v5-oracle-manifest-wiring-currentness-exit.txt')}",
    'v5 oracle-manifest wiring probe command: python lane-evidence/compliance/probe-v5-oracle-manifest-wiring.py > lane-evidence/compliance/v5-oracle-manifest-wiring-probe-run.txt 2> lane-evidence/compliance/v5-oracle-manifest-wiring-probe-stderr.txt',
    f"v5 oracle-manifest wiring probe observed exit code: {read_exit('v5-oracle-manifest-wiring-probe-exit.txt')}",
    'v5 oracle-manifest wiring review validation command: python lane-evidence/compliance/validate-v5-oracle-manifest-wiring-review.py > lane-evidence/compliance/v5-oracle-manifest-wiring-review-validation-run.txt 2> lane-evidence/compliance/v5-oracle-manifest-wiring-review-validation-stderr-run.txt',
    f"v5 oracle-manifest wiring review validation observed exit code: {read_exit('v5-oracle-manifest-wiring-review-validation-exit.txt')}",
    'g1 snapshot-resolver probe command: python lane-evidence/compliance/probe-g1-snapshot-resolver-canon.py > lane-evidence/compliance/g1-snapshot-resolver-probe-run.txt 2> lane-evidence/compliance/g1-snapshot-resolver-probe-stderr-run.txt',
    f"g1 snapshot-resolver probe observed exit code: {read_exit('g1-snapshot-resolver-probe-exit.txt')}",
    'g1 snapshot-resolver review validation command: python lane-evidence/compliance/validate-g1-snapshot-resolver-canon-review.py > lane-evidence/compliance/g1-snapshot-resolver-review-validation-run.txt 2> lane-evidence/compliance/g1-snapshot-resolver-review-validation-stderr-run.txt',
    f"g1 snapshot-resolver review validation observed exit code: {read_exit('g1-snapshot-resolver-review-validation-exit.txt')}",
    'g1 entity-contract probe command: python lane-evidence/compliance/probe-g1-entity-contract-canon.py > lane-evidence/compliance/g1-entity-contract-probe-run.txt 2> lane-evidence/compliance/g1-entity-contract-probe-stderr-run.txt',
    f"g1 entity-contract probe observed exit code: {read_exit('g1-entity-contract-probe-exit.txt')}",
    'g1 entity-contract review validation command: python lane-evidence/compliance/validate-g1-entity-contract-canon-review.py > lane-evidence/compliance/g1-entity-contract-review-validation-run.txt 2> lane-evidence/compliance/g1-entity-contract-review-validation-stderr-run.txt',
    f"g1 entity-contract review validation observed exit code: {read_exit('g1-entity-contract-review-validation-exit.txt')}",
    'g1 design-suite currentness command series: recorded with exact commands in lane-evidence/compliance/g1-design-suite-currentness-2026-12-17.txt',
    f"g1 design-suite currentness observed exit code: {read_exit('g1-design-suite-currentness-exit.txt')}",
    'hybrid/G1 design-suite matrix validation command: python lane-evidence/compliance/validate-hybrid-g1-design-suite-matrix.py > lane-evidence/compliance/hybrid-g1-design-suite-matrix-validation-run.txt 2> lane-evidence/compliance/hybrid-g1-design-suite-matrix-validation-stderr-run.txt',
    f"hybrid/G1 design-suite matrix validation observed exit code: {read_exit('hybrid-g1-design-suite-matrix-validation-exit.txt')}",
    'g1 design-suite v0.2 probe command: python lane-evidence/compliance/probe-g1-design-suite-v02.py > lane-evidence/compliance/g1-design-suite-v02-probe-run.txt 2> lane-evidence/compliance/g1-design-suite-v02-probe-stderr-run.txt',
    f"g1 design-suite v0.2 probe observed exit code: {read_exit('g1-design-suite-v02-probe-exit.txt')}",
    'g1 design-suite v0.2 review validation command: python lane-evidence/compliance/validate-g1-design-suite-v02-review.py > lane-evidence/compliance/g1-design-suite-v02-review-validation-run.txt 2> lane-evidence/compliance/g1-design-suite-v02-review-validation-stderr-run.txt',
    f"g1 design-suite v0.2 review validation observed exit code: {read_exit('g1-design-suite-v02-review-validation-exit.txt')}",
    'v5 oracle batch-scope input validation command: python lane-evidence/compliance/validate-v5-oracle-batch-scope-input.py > lane-evidence/compliance/v5-oracle-batch-scope-validation-run.txt 2> lane-evidence/compliance/v5-oracle-batch-scope-validation-stderr-run.txt',
    f"v5 oracle batch-scope input validation observed exit code: {read_exit('v5-oracle-batch-scope-validation-exit.txt')}",
    'g1 acceptance-probe contract probe command: python lane-evidence/compliance/probe-g1-acceptance-probe-contract.py > lane-evidence/compliance/g1-acceptance-probe-contract-probe-run.txt 2> lane-evidence/compliance/g1-acceptance-probe-contract-probe-stderr.txt',
    f"g1 acceptance-probe contract probe observed exit code: {read_exit('g1-acceptance-probe-contract-probe-exit.txt')}",
    'g1 acceptance-probe contract review validation command: python lane-evidence/compliance/validate-g1-acceptance-probe-contract-review.py > lane-evidence/compliance/g1-acceptance-probe-contract-review-validation-run.txt 2> lane-evidence/compliance/g1-acceptance-probe-contract-review-validation-stderr-run.txt',
    f"g1 acceptance-probe contract review validation observed exit code: {read_exit('g1-acceptance-probe-contract-review-validation-exit.txt')}",
    'g1 ds2 hardening probe command: python lane-evidence/compliance/probe-g1-ds2-hardening.py > lane-evidence/compliance/g1-ds2-hardening-probe-run.txt 2> lane-evidence/compliance/g1-ds2-hardening-probe-stderr.txt',
    f"g1 ds2 hardening probe observed exit code: {read_exit('g1-ds2-hardening-probe-exit.txt')}",
    'g1 ds2 hardening review validation command: python lane-evidence/compliance/validate-g1-ds2-hardening-review.py > lane-evidence/compliance/g1-ds2-hardening-review-validation-run.txt 2> lane-evidence/compliance/g1-ds2-hardening-review-validation-stderr-run.txt',
    f"g1 ds2 hardening review validation observed exit code: {read_exit('g1-ds2-hardening-review-validation-exit.txt')}",
    'contract-generation canonical-hash addendum validation command: python lane-evidence/compliance/validate-contract-generation-canonical-hash-addendum.py > lane-evidence/compliance/contract-generation-canonical-hash-addendum-validation-run.txt 2> lane-evidence/compliance/contract-generation-canonical-hash-addendum-validation-stderr-run.txt',
    f"contract-generation canonical-hash addendum validation observed exit code: {read_exit('contract-generation-canonical-hash-addendum-validation-exit.txt')}",
    'contract-generation canonical-hash addendum currentness command series: recorded with exact commands in lane-evidence/compliance/contract-generation-canonical-hash-addendum-currentness-2026-12-17.txt',
    f"contract-generation canonical-hash addendum currentness observed exit code: {read_exit('contract-generation-canonical-hash-addendum-currentness-exit.txt')}",
    'identity-assurance docs canon review validation command: python lane-evidence/compliance/validate-identity-assurance-docs-review.py > lane-evidence/compliance/identity-assurance-docs-review-validation-run.txt 2> lane-evidence/compliance/identity-assurance-docs-review-validation-stderr-run.txt',
    f"identity-assurance docs canon review validation observed exit code: {read_exit('identity-assurance-docs-review-validation-exit.txt')}",
    'note: database-backed protected-floor/reconciliation suites are excerpted as source evidence but were not executed by this audit-only lane because they require fixture database mutation.',
    '',
]

for path in sorted(out_dir.iterdir()):
    if not path.is_file() or path.name == 'evidence-manifest.txt':
        continue
    data = path.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    lines.append(f'lane-evidence/compliance/{path.name}: bytes={len(data)} sha256={digest}')

(out_dir / 'evidence-manifest.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('evidence manifest written')
