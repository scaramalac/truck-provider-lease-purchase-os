from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'contract-generation-relanding-queue-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — product-engineer contract-generation re-landing queue plan',
    'eb1d406053224b353b4f42bf2ccce81b02261dcd',
    'f27c5e03',
    '39f4e05574c4c278cd0bbaac2a3a460c05290a67679b46d0130a737f3827ee8b',
    '5,997 canonical LF bytes, 54 lines, zero CR bytes',
    'procedural freeze/queue discipline PASS, but substantive re-landing execution-plan sufficiency HOLD pending CGQ-R1 through CGQ-R4',
    '51/51 checks passed',
    'the plan commit touches zero controlled product/legal surfaces',
    'eligibility for post-certification re-landing is correctly distinguished from authorization',
    'violation migration numbers 0248–0254 are not reserved',
    'Procedural canon fit — PASS',
    'CGQ-R1 — the plan does not incorporate the binding exact-shape nonconformance determination',
    'CGQ-R2 — canonical serialization and artifact-reference corrections are absent from the unit design',
    'CGQ-R3 — financing-election and related-party matrix exact logical shapes are absent',
    'CGQ-R4 — validation mapping is not the Compliance closure-probe matrix',
    'not byte-identical closure candidates',
    'CG-CANON-JSON-1',
    'canonicalizationVersion',
    'localeCompare',
    'contractor_owned',
    'independent_third_party_financing',
    'equipment_group_in_house',
    'tp-lp-040-financing-election-v1',
    'structured related-party matrix facts, basis-point ownership',
    'HASH-CG-CANON-REPRO',
    'HASH-CG-KEY-ORDER-STABLE',
    'HASH-CG-SELF-EXCLUSION',
    'HASH-CG-MANIFEST-RECOMPUTE',
    'REL-H0-UNKNOWN-BLOCKS',
    'GEN-C2A-HARDFAIL',
    'prior validation is historical context only',
    'Compliance probes flipping at the remediated tip plus Viktor adversarial review',
    'This is a queue-plan sufficiency requirement, not a demand to violate the freeze',
    'CTO pin ratification `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`',
    'software-factory\'s G1 acceptance-probe v0.8 queue notice',
    'None of those artifacts authorizes product-canon re-landing',
    'Legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'contract-generation-relanding-queue-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=51/51' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 51/51')
exit_file = base / 'contract-generation-relanding-queue-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'contract-generation-relanding-queue-review-validation.txt'
errout = base / 'contract-generation-relanding-queue-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'), end='')
