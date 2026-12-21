from pathlib import Path
import sys

p = Path(__file__).resolve().parent / 'primary-batch-claim-boundary-compliance-input-2026-12-17.md'
errors = []
text = p.read_text(encoding='utf-8') if p.exists() else ''
if not p.exists():
    errors.append('artifact missing')
required = [
    'primary-batch certification claim boundary and OBS-1 legal-template restriction',
    '692145282ed2648b1d72a26337609787a15c7226',
    'de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0',
    'a13f302e605d38a4e5112cdba0d459b07c2d3503e1687975dd070bf1285e3cbb',
    'c966db04da73d53d6c8802f02771b50a5aaebe7d5e95447d4f667392c283595e',
    'c0515894b98ceed6ee26184ef661233a0dc3d7aac526c2d5b1054ceb9277c802',
    '07194a121d1cdeb1e25917a7f317172a2bebde727a3cb4494c0607579fecb352',
    '62dae5ee756f76d4bede24ea122762a3cc7a23e4fddec7775ed8f49e9e9843e8',
    '4e9d3ef12024a55e702698d9476c7528060a6dc9b76829b2eec48ee03e34fea9',
    '03aec4ea156f0648ee75f9715f7ecc9f1b043304650d116560fd97a035db7793',
    '2321626f7a1eeaaa4574ed5fef3ca3d4bee52eaa1111fb5beb3a3c896c82e0dc',
    '85525767ebaadbd1b65ecefb334df55ce92fe779c099a14893d5fba6b4dd2e83',
    '7f7559d2bb5f84d71fc707182364ec92309eb4be99b25fc5aaf99c8eba0df6f4',
    'c858d8f396dd6327af3e6dee3d0da0aa5e3ed4953b41189450104d1cdff864db',
    'LEGAL-CANON-NON-GOAL',
    'CONTRACT-CANON-C1-C2-C2A-H0-OPEN',
    'LEGAL-REVISION-AND-DOCUMENT-GENERATION-HOLD',
    'VALIDATION-SCOPE-EXACT-CANDIDATE-SYNTHETIC',
    'HYBRID-G1-DESIGN-NOT-IMPLEMENTATION-APPROVAL',
    'certified_exact_candidate_synthetic_validation',
    'open_precondition',
    'pending_not_preclaimable',
    'No legal compliance, canon compliance in the legal-readiness sense, legal enforceability, counsel approval',
    'C-1/C-2/C-2A/H-0 contract-generation canon defects remain open',
    'No Illinois/V5 legal redline, authoritative source edit, generated HTML/DOCX/PDF',
    'exact-candidate, synthetic-validation-scope claims only',
    'pin-restrictions draft v3',
    'Windows-local scanner CLI green is vacuous non-evidence',
    'auditor v1/v2 are non-certifying preparation telemetry',
    '05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e',
    'synthetic-validation oracle identity',
    '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
    '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
    '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737',
    'machinery-first order',
    'FIXTURE-ORACLE-PIN',
    'FIXTURE-MONEY-UNITS',
    'exploratory/infrastructure evidence only and are not binding oracle-pinned certification evidence',
    'V5-F01..V5-F12',
    'V4-G01..V4-G12',
    'first V5 domain handler with golden-fixture reliance',
    'LEGAL-CARRIER-FACT-SUBSTITUTION-FAST-FOLLOW',
    'OUTBOUND-RECIPIENT-GUARDRAIL-EXACT-SCOPE',
    'legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe',
    '81 times across 43 `legal-package/documents/*.html` files',
    '81 times in `legal-package/documents-data.json`',
    '12 times under `legal-package/redlines/`',
    'No notification, dispatch, invitation, or outbound-communication flow may source recipient addresses from legal document content or template configuration',
    'zero outbound transmission mechanisms and zero legal-content recipient sourcing',
    'static enumeration at the reviewed product-code state, not future-proof runtime proof',
    'batch sequencing, not relaxation of the claim boundary',
    'exactly one staging commit, dual independent composed-tree pre-landing PASS, then exact-SHA heavy validation',
    'no new staging branch, base-capture/lock record, or staging commit exists and batch assembly has not begun',
    'carrier identity as a bundle, not a lone email literal: legal name, notice address, email, USDOT/MC, representative, and party role',
    'The CTO assigned Compliance ownership of the deployment-time controlled carrier-fact substitution design',
    'carrier identity as a bundle, not a lone email literal',
    'signed/approved environment-specific carrier-fact manifest',
    'canonical source, imported runtime DB content, generated artifacts/direct library/export surfaces, and redlines',
    'patch-level green is not composed-tree or final-candidate certification',
    'PIN-CLAIM-EXPLICIT-RESTRICTIONS',
    'PIN-CLAIM-NO-LEGAL-READINESS',
    'PIN-CLAIM-C123H0-OPEN',
    'PIN-CLAIM-VALIDATION-SCOPE',
    'PIN-CLAIM-DRAFT-V3-NO-DILUTION',
    'PIN-CLAIM-ORACLE-SCOPE-COHERENCE',
    'PIN-CLAIM-OBS1-GUARDRAIL-AND-SUBSTITUTION',
    'PIN-CLAIM-SYNTHETIC-ESTATE-SCOPE',
    'PIN-CLAIM-NO-PRECLAIMED-FINAL-EVIDENCE',
    'PIN-CLAIM-EVIDENCE-HASH-BINDING',
    'legal redline/document regeneration remains prohibited',
]
for needle in required:
    if needle not in text:
        errors.append('missing required text: ' + needle)
for forbidden in ['TODO', 'FIXME', '5,995', '8,750', '3,450', '12,500']:
    if forbidden in text:
        errors.append('forbidden/confidential text present: ' + forbidden)
out = Path(__file__).resolve().parent / 'primary-batch-claim-boundary-validation.txt'
errout = Path(__file__).resolve().parent / 'primary-batch-claim-boundary-validation-stderr.txt'
if errors:
    out.write_text('validation failed\nerrors=' + str(len(errors)) + '\n' + '\n'.join(errors) + '\n', encoding='utf-8')
    errout.write_text('', encoding='utf-8')
    print(out.read_text(encoding='utf-8'), end='')
    sys.exit(1)
out.write_text('validation passed\nerrors=0\nrequired_needles=' + str(len(required)) + '\n', encoding='utf-8')
errout.write_text('', encoding='utf-8')
print(out.read_text(encoding='utf-8'), end='')
