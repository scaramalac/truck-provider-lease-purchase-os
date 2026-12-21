from pathlib import Path
import sys

base = Path(__file__).resolve().parent
p = base / 'fixture-anticircularity-doctrine-canon-review-2026-12-18.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('review artifact missing')
required = [
    'Compliance canon review — fixture-hallucination audit and golden-harness anti-circularity doctrine boundary',
    '6d4d4f289b7cc1ef7bfcd52f175b31e3cc7629e3',
    'd73a82ce3aa1b9142ebd999cfd66c2385263435e',
    'ade7807995bc7eb8bacd4f6e36155251374eb042',
    '933f732ec6388bc63650113d8d184170fdd8bcbc',
    '7be455dd646d843e87f60a1c20c3039d2f2b1ae0',
    '2b74df50913f5c934fec1116f9363581aa877832',
    'audit and anti-circularity analysis PASS; Compliance adopts the conjunctive machine-verification/consumer-citation doctrine and issues the exact V5/G1 monetary representation boundary; AC-1/AC-2 remain operationally open only because the exact already-canon-reviewed oracle/money hardening pair is still unlanded',
    '4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8',
    '0141e77ea9b90b1208cfc170c41ab17920cd59203cf0be7acd78378b5397a11b',
    '38cea9cf8e2150476a0e1154ced246654942676013b44ce597c8f980a91d3f88',
    '301c25dc6f32c5935b24e71e8327849e2a410267589984f5b546dc5c00629dca',
    'f9642e83d3ac7a06d6a241a63b8327e43236186514215f9f072bc600093b4bba',
    '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
    '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
    '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737',
    '34691e8c7913addda79b175f8a8aa6982a7c3a6a1034e528306d0a25dfa45724',
    '191/191 checks',
    'machine-produced by a real emitter or machine-verified against one',
    'consumer-citation discipline binds the validation result',
    'Honest `fixtureNonBinding` labels prevent misrepresentation, but they do not break circular fixture/producer agreement',
    'Class A input-specification fixtures',
    'Class D machinery-output-shaped artifacts',
    'independence does not come merely from the fact that the fixtures predate the implementation',
    '`canonicalGoldenExpectation` copies `expected` objects and `expected_*` fields verbatim',
    'JavaScript number equality cannot distinguish exact integer arithmetic from floating-point arithmetic',
    'AC-1 is therefore real in the landed harness',
    'AC-2 is also real',
    '{ "unit": "usd_cents", "cents": 123456 }',
    'String-encoded integer cents are **not** an alternative authoritative representation',
    '`annual_usd`, `monthly_usd`, `addon_mrr`, `blended_monthly`',
    'That is 22 controlled keys',
    'Counts, statuses, booleans, lists, and `cumulative` are not money',
    'not a general license for future money oracles to rely on unitless JSON numbers',
    'exact already-canon-reviewed oracle/money hardening pair',
    'permanent negative-space harness witness',
    'operational closure open because the pair is unlanded',
    'V5_REQUIRE_ORACLE_MANIFEST=1',
    'V5_ORACLE_MANIFEST_VERSION=2026-12-17.compliance-pin.v1',
    'R2** remains the first-domain-handler integration-level witness',
    'golden-harness PASS will prove only exact reproduction of doctrine-specified synthetic arithmetic',
    'It will not prove production financial correctness',
    '`JSON.parse("1")` and `JSON.parse("1.0")` are the same double',
    'exact lexical decimal strings in USD major units',
    "Exact answers to QA's three enforcement-mechanics questions",
    'JavaScript does not expose distinct integer and floating-point numeric subtypes for integral values',
    'no golden harness can — prove that a handler used exact integer arithmetic internally for all inputs',
    'fixture-hallucination audit canon PASS',
    'golden-harness AC-1/AC-2 analysis PASS',
    'no implementation, freeze bypass, batch landing, finance-engine certification',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
probe = base / 'fixture-anticircularity-doctrine-probe.txt'
if not probe.exists():
    errors.append('probe output missing')
elif 'checks_passed=191/191' not in probe.read_text(encoding='utf-8'):
    errors.append('probe output does not record 191/191')
exit_file = base / 'fixture-anticircularity-doctrine-probe-exit.txt'
if not exit_file.exists() or exit_file.read_text(encoding='utf-8').strip() != '0':
    errors.append('probe exit code is not recorded as zero')
out = base / 'fixture-anticircularity-doctrine-review-validation.txt'
errout = base / 'fixture-anticircularity-doctrine-review-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8', newline='\n')
    errout.write_text('', encoding='utf-8', newline='\n')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8', newline='\n')
errout.write_text('', encoding='utf-8', newline='\n')
print(out.read_text(encoding='utf-8'), end='')
