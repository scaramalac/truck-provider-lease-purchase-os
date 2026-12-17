from pathlib import Path
import re, subprocess, sys

errors = []
review_path = Path('lane-evidence/compliance/hybrid-operating-model-canon-review-2026-12-17.md')
scan_path = Path('lane-evidence/compliance/hybrid-domain-canon-scan-2026-12-17.txt')
contract_path = Path('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md')
plan_path = Path('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md')

for path in [review_path, scan_path, contract_path, plan_path]:
    if not path.exists():
        errors.append(f'missing required file: {path}')

if errors:
    for error in errors:
        print('ERROR:', error)
    sys.exit(1)

review = review_path.read_text(encoding='utf-8')
scan = scan_path.read_text(encoding='utf-8')
contract_lines = contract_path.read_text(encoding='utf-8').splitlines()
plan_lines = plan_path.read_text(encoding='utf-8').splitlines()
contract = '\n'.join(contract_lines)
plan = '\n'.join(plan_lines)

required_review_text = [
    'independent evidence-only legal/canon review',
    'strong and substantially canon-aligned architecture baseline',
    'not yet sufficient legal/canon evidence',
    'HDC-R1 — party relationship/control evidence is absent',
    'HDC-R2 — classification/review artifacts are not hash/version bound',
    'HDC-R3 — snapshot `complete` can be misread as legal readiness',
    'HDC-R4 — activation vocabulary is underspecified',
    'HYB-H0-RELATED-PARTY-MATRIX',
    'HYB-REVIEW-ARTIFACT-HASH-BIND',
    'HYB-LEGAL-READINESS-NO-DEFAULT',
    'HYB-ACTIVATION-VOCABULARY-SEPARATION',
    'prohibition on legal redline regeneration remains active',
    'domain-design readiness only, not legal/canon readiness'
]
for needle in required_review_text:
    if needle not in review:
        errors.append(f'review missing required statement: {needle}')

current_head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip()
if f'reviewed_head: {current_head}' not in scan:
    errors.append('mechanical scan reviewed_head does not match current pre-commit checkout')
if current_head not in review:
    errors.append('review does not cite current integration head')

def line_contains(lines, line_no, needle, label):
    if len(lines) < line_no or needle not in lines[line_no - 1]:
        errors.append(f'{label}: line {line_no} does not contain expected needle {needle!r}')

# Positive-control citations used by the review.
line_contains(contract_lines, 6, 'design-only', 'domain contract design-only posture')
line_contains(contract_lines, 39, 'observed worker-relationship evidence states', 'operating model/classification distinction')
line_contains(contract_lines, 63, 'never proof of legal classification', 'tax-form non-classification canon')
line_contains(contract_lines, 68, 'No global 1099 default', 'no global 1099 canon')
line_contains(contract_lines, 69, 'W-2 percentage pay is wages', 'W-2 wage canon')
line_contains(contract_lines, 70, 'Observed 1099 is not authorization', 'observed-1099 activation canon')
line_contains(contract_lines, 90, 'payloadHash: string | null', 'nullable source payload hash')
line_contains(contract_lines, 98, 'termsHash: string', 'terms hash positive control')
line_contains(contract_lines, 227, 'reviewArtifactId: string | null', 'classification review artifact identifier field')
line_contains(contract_lines, 360, 'Exact affirmative signed election/version/hash lineage', 'optional-service consent hash canon')
line_contains(contract_lines, 387, 'without deciding classification', 'classification register non-decision boundary')
line_contains(contract_lines, 424, 'compliance-controlled remediation path', 'legal workflow remediation dependency')
line_contains(plan_lines, 7, 'authorizes no implementation by itself', 'implementation plan non-authorization posture')
line_contains(plan_lines, 93, 'immutable correction/supersession lineage', 'immutable review artifact lineage requirement')
line_contains(plan_lines, 96, 'preventing company-fleet observed-1099 activation', 'observed-1099 database guard requirement')
line_contains(plan_lines, 174, 'Strict dependency', 'G1-DOM-07 strict dependency')
line_contains(plan_lines, 183, 'Acceptance', 'G1-DOM-07 acceptance')
line_contains(plan_lines, 264, 'not a competing workstream', 'single applicability path note')

# Negative-space checks supporting the residuals. These are architecture-vocabulary checks,
# not claims that the words can never appear for other reasons.
for forbidden in ['family-proxy-nominee', 'decision-independence', 'ownership/control matrix', 'reviewArtifactHash', 'artifact_hash']:
    if re.search(re.escape(forbidden), contract, flags=re.I) or re.search(re.escape(forbidden), plan, flags=re.I):
        errors.append(f'negative-space residual term unexpectedly present in hybrid docs: {forbidden}')
if re.search(r'legalReadiness|contractCanonReadiness', contract):
    errors.append('legal readiness dimension unexpectedly already present in contract')

# Mechanical scan must capture the three scan families and the empty controlled diffs.
for section in [
    'related-party/control vocabulary scan',
    'artifact hash/version binding vocabulary scan',
    'legal readiness/applicability vocabulary scan',
    'contract-generation controlled scope diff',
    'controlled legal-package diff',
    'C-1/C-2/C-2A/H-0 implementation-code surface scan'
]:
    if section not in scan:
        errors.append(f'mechanical scan missing section: {section}')
for endline in [
    'no path lines means no controlled contract-generation scope changes',
    'no path lines means no controlled legal/generation scope changes',
    'no path lines means no product-engineer canon-compliance implementation has landed'
]:
    if endline not in scan:
        errors.append(f'mechanical scan missing empty-diff interpretation: {endline}')

# The compliance review itself must not copy concrete commercial pricing or confidential fixture values.
if re.search(r'\$\s*\d[\d,.]*', review):
    errors.append('concrete dollar amount detected in compliance review')
if re.search(r'(?<![\w\[])(\d+(?:\.\d+)?)%', review):
    errors.append('concrete percentage detected in compliance review')

print(f'hybrid operating-model canon review validation: errors={len(errors)} residuals=4 probes=4 head={current_head[:12]}')
if errors:
    for error in errors:
        print('ERROR:', error)
    sys.exit(1)
print('PASS: hybrid operating-model canon review structure, citations, negative space, and boundary controls validated')
