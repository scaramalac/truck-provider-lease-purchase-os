from pathlib import Path
import html
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'lane-evidence' / 'compliance'


def read_lines(rel):
    return (ROOT / rel).read_text(encoding='utf-8').splitlines()


def snippet(rel, start, end, title=None):
    lines = read_lines(rel)
    start = max(1, start)
    end = min(len(lines), end)
    header = f"\n## {title or rel}:{start}-{end}\n"
    body = '\n'.join(f"{i}: {lines[i - 1]}" for i in range(start, end + 1))
    return header + body + "\n"


def html_text(rel):
    raw = (ROOT / rel).read_text(encoding='utf-8')
    raw = re.sub(r'<(script|style)[\s\S]*?</\1>', ' ', raw, flags=re.I)
    raw = re.sub(r'<[^>]+>', ' ', raw)
    return re.sub(r'\s+', ' ', html.unescape(raw)).strip()


def canon_snippet(file, needle, before=180, after=520, occurrence=1):
    text = html_text('legal-package/documents/' + file)
    matches = list(re.finditer(re.escape(needle), text, flags=re.I))
    if len(matches) < occurrence:
        return f"\n## {file} needle={needle!r}\nNO MATCH\n"
    match = matches[occurrence - 1]
    return (
        f"\n## {file} needle={needle!r} occurrence={occurrence}\n"
        + text[max(0, match.start() - before):match.end() + after]
        + "\n"
    )


def write_file(name, content):
    (OUT / name).write_text(content, encoding='utf-8', newline='\n')


def run_search(name, commands):
    chunks = []
    for command in commands:
        proc = subprocess.run(command, cwd=ROOT, shell=True, text=True, capture_output=True)
        chunks.append(
            f"\n$ {command}\nexit={proc.returncode}\n--- stdout ---\n{proc.stdout.rstrip() or '(no output)'}\n--- stderr ---\n{proc.stderr.rstrip() or '(no output)'}\n"
        )
    write_file(name, '\n'.join(chunks))


def write_canon_extracts():
    parts = [
        '# Canonical legal-template extracts used by the compliance audit\n',
        'Generated mechanically from legal-package/documents/*.html. HTML is presentation-only; quoted text is authoritative for this audit.\n',
        canon_snippet('equipment-schedule.html', 'Documented acquisition cost'),
        canon_snippet('equipment-schedule.html', 'exactly 25 percent'),
        canon_snippet('equipment-schedule.html', 'Purchase-option amount at completion: $0'),
        canon_snippet('equipment-schedule.html', 'Finance-charge equivalent: $0'),
        canon_snippet('equipment-schedule.html', 'transparent residual or purchase-option structure'),
        canon_snippet('equipment-schedule.html', 'the first two weekly truck payments'),
        canon_snippet('equipment-purchase-financial-disclosure.html', 'Finance-charge equivalent: $0'),
        canon_snippet('equipment-purchase-financial-disclosure.html', 'Financing return embedded in the transaction'),
        canon_snippet('walk-away-lease-option-addendum.html', 'mutually exclusive'),
        canon_snippet('walk-away-lease-option-addendum.html', 'Maximum lease term'),
        canon_snippet('driver-facing-total-cost-disclosure.html', 'Maximum program term (both'),
        canon_snippet('driver-facing-total-cost-disclosure.html', 'Finance-charge equivalent: $0'),
        canon_snippet('compensation-accessorial-addendum.html', 'Linehaul gross revenue means'),
        canon_snippet('compensation-accessorial-addendum.html', 'Accessorials are limited'),
        canon_snippet('compensation-accessorial-addendum.html', 'Required proof: arrival/departure'),
        canon_snippet('compensation-accessorial-addendum.html', 'minimum cash settlement distribution'),
        canon_snippet('compensation-accessorial-addendum.html', 'capped at 25%'),
        canon_snippet('compensation-accessorial-addendum.html', 'total miles multiplied by the per-mile rate'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'exact cost pass-through'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'Fuel card purchases'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'Tolls: actual transaction cost'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'Cash advances'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'Cargo and auto liability are included'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'carryforward ledger must show'),
        canon_snippet('maintenance-reserve-agreement.html', '$0.12 per total mile'),
        canon_snippet('maintenance-reserve-agreement.html', 'negative settlement balance'),
        canon_snippet('maintenance-reserve-agreement.html', '$10,000'),
        canon_snippet('tire-reserve-agreement.html', '$0.018 per total mile'),
        canon_snippet('tire-reserve-agreement.html', 'always-on'),
        canon_snippet('tire-reserve-agreement.html', 'Every disbursement must identify tire position'),
        canon_snippet('maintenance-reserve-agreement.html', 'interest shall be paid at least quarterly'),
        canon_snippet('maintenance-reserve-agreement.html', 'Repair estimate, vendor, invoice, equipment VIN'),
        canon_snippet('maintenance-reserve-agreement.html', 'Undisputed reserve and escrow excess'),
        canon_snippet('tire-reserve-agreement.html', 'Unused funds are targeted for refund within 30 calendar days'),
        canon_snippet('tire-reserve-agreement.html', 'negative settlement balance'),
        canon_snippet('security-escrow-agreement.html', 'NOT USED — the program does not use a security escrow'),
        canon_snippet('optional-services-election-disclosure.html', 'pricing-version reference'),
        canon_snippet('optional-services-election-disclosure.html', 'no ancillary service charge may be imposed'),
        canon_snippet('optional-services-election-disclosure.html', 'Contractor may cancel according'),
        canon_snippet('ancillary-tax-permit-maintenance-rental-terms.html', 'no charge is valid'),
        canon_snippet('ancillary-tax-permit-maintenance-rental-terms.html', 'For each elected filing service'),
        canon_snippet('ancillary-tax-permit-maintenance-rental-terms.html', 'Maintenance services may include'),
        canon_snippet('ancillary-tax-permit-maintenance-rental-terms.html', 'Rental equipment may include'),
        canon_snippet('ancillary-tax-permit-maintenance-rental-terms.html', 'Upon return, the responsible owner'),
        canon_snippet('ifta-administration-service-addendum.html', 'modeling inputs only'),
        canon_snippet('ifta-administration-service-addendum.html', 'not Carrier revenue or profit'),
        canon_snippet('supplemental-insurance-participation-disclosure.html', 'other lawful supplemental insurance'),
        canon_snippet('supplemental-insurance-participation-disclosure.html', 'Before any enrollment or charge'),
        canon_snippet('supplemental-insurance-participation-disclosure.html', 'no charge is valid'),
        canon_snippet('insurance-elections-certificates.html', 'exact Contractor cost'),
        canon_snippet('fuel-card-toll-advance-agreement.html', 'settlement must show each transaction'),
        canon_snippet('fuel-card-toll-advance-agreement.html', '$[0.15]/gallon'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', '$65/week'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', '$150 annual'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', '$200/month'),
        canon_snippet('settlement-deduction-chargeback-authorization.html', 'Contractor has [7] business days'),
        canon_snippet('equipment-group-tri-party-lease-consent.html', 'Contractor must select one structure in writing'),
        canon_snippet('contractor-equipment-financing-election-acknowledgment.html', 'Attach the actual ownership'),
        canon_snippet('related-party-disclosure-attachment.html', 'Rows for Truck Provider LLC and Equipment Group LLC are mandatory'),
        canon_snippet('related-party-disclosure-attachment.html', 'artifact hash'),
        canon_snippet('equipment-default-cure-repossession-disposition-procedure.html', 'Cure periods are fixed minimums'),
        canon_snippet('equipment-default-cure-repossession-disposition-procedure.html', 'Every notice and cure event generates'),
        canon_snippet('equipment-default-cure-repossession-disposition-procedure.html', 'inventory and condition report'),
        canon_snippet('equipment-default-cure-repossession-disposition-procedure.html', 'Proceeds are applied in this fixed order'),
        canon_snippet('equipment-default-cure-repossession-disposition-procedure.html', 'no double recovery is permitted'),
        canon_snippet('lease-purchase-agreement.html', 'Every payment made after signing counts toward ownership'),
        canon_snippet('lease-purchase-agreement.html', 'Purchase-credit forfeiture on early exit'),
        canon_snippet('final-settlement-statement.html', 'silent stranding of accrued credit is prohibited'),
        canon_snippet('final-settlement-statement.html', 'Purchase credit accrued from payments made'),
        canon_snippet('independent-contractor-1099-onboarding-certification.html', 'completed IRS Form W-9'),
        canon_snippet('independent-contractor-1099-onboarding-certification.html', 'Illinois independence certification'),
        canon_snippet('independent-contractor-1099-onboarding-certification.html', 'At least annually and at termination'),
        canon_snippet('independent-contractor-1099-onboarding-certification.html', 'must not impose employee-like shifts'),
        canon_snippet('equipment-lease-part-376-addendum.html', 'compensation document shall be delivered before commencement'),
        canon_snippet('equipment-lease-part-376-addendum.html', 'copy of the rated freight bill'),
        canon_snippet('equipment-lease-part-376-addendum.html', 'documents necessary to determine the validity of each charge'),
        canon_snippet('equipment-lease-part-376-addendum.html', 'copy shall be carried on the equipment'),
        snippet('docs/counsel-decision-matrix-rr026.md', 29, 49, 'CDM-001 purchase-credit counsel posture'),
    ]
    write_file('canon-extracts.txt', '\n'.join(parts))


def write_manifest_inventory():
    manifest = json.loads((ROOT / 'legal-package/phase11-legal-document-manifest.json').read_text(encoding='utf-8'))
    lines = [
        '# Legal manifest inventory',
        f"manifestVersion={manifest.get('manifestVersion')}",
        f"generationMode={manifest.get('generationMode')}",
        f"deterministicGeneratedFrom={json.dumps(manifest.get('deterministicGeneratedFrom'), sort_keys=True)}",
        f"documentCount={len(manifest['documents'])}",
        ''
    ]
    for doc in manifest['documents']:
        rule = doc.get('applicabilityRule') or {}
        lines.append(
            f"{doc['documentId']} | {doc['slug']} | required={doc['requiredStatus']} | rule={rule.get('ruleType')} | trigger={rule.get('triggerEvent')} | services={','.join(rule.get('optionalServiceSlugs') or []) or '-'}"
        )
    write_file('manifest-inventory.txt', '\n'.join(lines) + '\n')


def write_contract_applicability():
    parts = [
        '# Contract applicability, election, and generation evidence\n',
        snippet('lib/contracts/document-selection.ts', 28, 75),
        snippet('app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx', 135, 166),
        snippet('lib/actions/contracts.ts', 77, 84),
        snippet('lib/actions/contracts.ts', 143, 166),
        snippet('lib/actions/contracts.ts', 180, 200),
        snippet('lib/contracts/generation.ts', 123, 155),
        snippet('lib/contracts/generation.ts', 160, 249),
        snippet('lib/contracts/generation.ts', 243, 303),
        snippet('db/migrations/0140_legal_generation_immutability.sql', 1, 70),
        snippet('tests/unit/contract-generation.test.ts', 420, 428),
    ]
    write_file('contract-applicability-evidence.txt', '\n'.join(parts))


def write_economics():
    parts = [
        '# Equipment economics canon/machine evidence\n',
        snippet('app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx', 135, 143),
        snippet('lib/contracts/field-dictionary.ts', 9, 52),
        snippet('lib/contracts/field-dictionary.ts', 130, 148),
        snippet('lib/contracts/field-dictionary.ts', 193, 228),
        snippet('lib/contracts/rendering.ts', 33, 68),
        snippet('lib/contracts/rendering.ts', 201, 206),
        snippet('lib/contracts/rendering.ts', 254, 259),
        snippet('lib/contracts/rendering.ts', 309, 323),
        snippet('lib/lifecycle.ts', 76, 92),
        snippet('lib/lifecycle.ts', 220, 244),
        snippet('lib/actions/lifecycle.ts', 271, 323),
        snippet('lib/actions/equipment-group.ts', 22, 75),
        snippet('lib/actions/equipment-group.ts', 79, 125),
        snippet('db/migrations/0092_equipment_group_financing_portfolio.sql', 70, 127),
        snippet('app/(authenticated)/equipment-financing/page.tsx', 132, 180),
        snippet('lib/finance/equipment-group-accounting.ts', 1, 52),
        snippet('lib/finance/equipment-group-accounting.ts', 55, 72),
        snippet('lib/finance/equipment-group.ts', 45, 105),
    ]
    write_file('economics-canon-machine-evidence.txt', '\n'.join(parts))


def write_settlement():
    parts = [
        '# Settlement calculation, deduction, approval, correction, and posting evidence\n',
        snippet('app/(authenticated)/settlements/page.tsx', 93, 145),
        snippet('app/(authenticated)/settlements/page.tsx', 177, 195),
        snippet('app/(authenticated)/settlements/[id]/page.tsx', 7, 35),
        snippet('app/portal/settlements/[id]/page.tsx', 7, 35),
        snippet('components/settlement-statement.tsx', 20, 62),
        snippet('lib/actions/settlements.ts', 35, 65),
        snippet('lib/actions/settlements.ts', 68, 110),
        snippet('lib/actions/settlements.ts', 112, 230),
        snippet('lib/actions/settlements.ts', 232, 321),
        snippet('lib/actions/settlements.ts', 323, 377),
        snippet('lib/actions/settlements.ts', 387, 473),
        snippet('lib/actions/settlements.ts', 694, 850),
        snippet('lib/actions/settlements.ts', 930, 1025),
        snippet('lib/actions/settlements.ts', 1047, 1201),
        snippet('lib/actions/settlements.ts', 1203, 1282),
        snippet('lib/actions/settlements.ts', 1284, 1500),
        snippet('lib/integrations/datatruck-import.ts', 318, 436),
        snippet('lib/integrations/datatruck-import.ts', 489, 574),
        snippet('lib/settlements.ts', 1, 113),
        snippet('lib/settlements.ts', 127, 243),
        snippet('lib/settlements.ts', 245, 311),
        snippet('lib/settlements.ts', 324, 335),
        snippet('lib/form-data-validation.ts', 34, 40),
        snippet('db/migrations/0001_foundation.sql', 223, 240),
        snippet('db/migrations/0001_foundation.sql', 864, 904),
        snippet('scripts/seed.ts', 245, 258),
        snippet('db/migrations/0041_settlement_freight_contract_reconciliation.sql', 12, 36),
        snippet('db/migrations/0047_supplemental_settlement_lines_and_accounts.sql', 1, 44),
        snippet('db/migrations/0234_purchase_settlement_payment_linkage.sql', 203, 375),
        snippet('db/migrations/0235_purchase_credit_deferred_application.sql', 19, 51),
        snippet('db/migrations/0242_protected_floor_waterfall.sql', 1, 99),
        snippet('db/migrations/0242_protected_floor_waterfall.sql', 100, 175),
        snippet('db/migrations/0242_protected_floor_waterfall.sql', 176, 270),
        snippet('db/migrations/0242_protected_floor_waterfall.sql', 271, 425),
        snippet('db/migrations/0242_protected_floor_waterfall.sql', 427, 475),
        snippet('db/migrations/0243_reconciliation_exception_disposition.sql', 1, 112),
        snippet('db/migrations/0244_protected_floor_lifecycle_repair.sql', 1, 120),
        snippet('db/migrations/0244_protected_floor_lifecycle_repair.sql', 122, 307),
        snippet('db/migrations/0245_pf_res_posting_activation_lifecycle_repair.sql', 1, 308),
        snippet('tests/unit/settlement-protected-floor-waterfall.test.ts', 34, 225),
        snippet('tests/unit/settlement-protected-floor-waterfall-db.test.ts', 53, 236),
        snippet('tests/unit/settlement-reconciliation-approval.test.ts', 88, 227),
        snippet('tests/unit/settlement-floor-lifecycle-actions.test.ts', 138, 360),
        snippet('tests/unit/settlement-floor-lifecycle-actions.test.ts', 488, 670),
        snippet('tests/unit/settlement-floor-lifecycle-repair-db.test.ts', 79, 180),
        snippet('tests/unit/settlement-floor-lifecycle-repair-db.test.ts', 282, 480),
        snippet('db/migrations/0023_ledger_actor_permissions.sql', 65, 94),
        snippet('db/migrations/0018_approved_batch_posting_controls.sql', 1, 90),
        snippet('docs/fee-deduction-taxonomy.md', 1, 105),
        snippet('scripts/release-candidate-audit.ts', 560, 625),
    ]
    write_file('settlement-deduction-evidence.txt', '\n'.join(parts))


def write_ancillary():
    parts = [
        '# Ancillary election, pricing-version, charge, coverage, and settlement-linkage evidence\n',
        snippet('lib/actions/ancillary.ts', 119, 237),
        snippet('lib/actions/ancillary.ts', 240, 401),
        snippet('lib/actions/ancillary.ts', 492, 538),
        snippet('lib/actions/ancillary.ts', 540, 604),
        snippet('lib/actions/ancillary.ts', 632, 700),
        snippet('lib/actions/ancillary.ts', 701, 787),
        snippet('lib/actions/ancillary.ts', 788, 817),
        snippet('app/portal/page.tsx', 145, 170),
        snippet('lib/actions/settlements.ts', 171, 187),
        snippet('lib/actions/settlements.ts', 236, 243),
        snippet('db/migrations/0208_ancillary_charge_fact_immutability.sql', 1, 65),
        snippet('db/migrations/0215_ancillary_charge_ledger_links.sql', 448, 577),
        snippet('db/migrations/0222_pass_through_correction_governance.sql', 136, 191),
        snippet('db/migrations/0223_role_derived_actor_identity.sql', 197, 405),
        snippet('db/migrations/0053_ancillary_revenue_optional_services.sql', 279, 306),
        snippet('db/migrations/0130_contractor_ancillary_disclosure_projections.sql', 1, 78),
        snippet('db/migrations/0131_contractor_projection_publication_reconciliation.sql', 1, 19),
        snippet('db/migrations/0131_contractor_projection_publication_reconciliation.sql', 21, 88),
        snippet('db/migrations/0131_contractor_projection_publication_reconciliation.sql', 128, 235),
    ]
    write_file('ancillary-consent-evidence.txt', '\n'.join(parts))


def write_insurance_fuel():
    parts = [
        '# Insurance, fuel, IFTA, and supplemental-service input/binding evidence\n',
        snippet('lib/contracts/field-dictionary.ts', 9, 52),
        snippet('lib/actions/ancillary.ts', 788, 817),
        snippet('db/migrations/0053_ancillary_revenue_optional_services.sql', 279, 306),
        snippet('lib/actions/supplemental.ts', 1, 120),
        snippet('lib/integrations/mock-providers.ts', 298, 362),
        snippet('lib/integrations/contract-runner.ts', 35, 114),
        snippet('scripts/seed.ts', 170, 211),
        snippet('scripts/seed.ts', 231, 284),
        snippet('scripts/seed.ts', 569, 607),
    ]
    write_file('insurance-fuel-evidence.txt', '\n'.join(parts))


def write_escrow_accounting():
    parts = [
        '# Escrow/reserve subledger, interest, refund, disbursement, reconciliation, and reversal evidence\n',
        snippet('lib/actions/escrow.ts', 38, 84),
        snippet('lib/actions/escrow.ts', 137, 222),
        snippet('lib/actions/escrow.ts', 224, 309),
        snippet('lib/actions/escrow.ts', 311, 418),
        snippet('lib/actions/escrow.ts', 420, 525),
        snippet('lib/actions/escrow.ts', 526, 570),
        snippet('app/(authenticated)/escrow-reserves/page.tsx', 104, 124),
        snippet('app/(authenticated)/escrow-reserves/page.tsx', 139, 153),
        snippet('db/migrations/0001_foundation.sql', 907, 978),
        snippet('db/migrations/0001_foundation.sql', 980, 1040),
        snippet('db/migrations/0040_settlement_escrow_operational_accounting.sql', 87, 150),
        snippet('db/migrations/0068_escrow_interest_end_exclusive_ranges.sql', 1, 38),
    ]
    write_file('escrow-accounting-evidence.txt', '\n'.join(parts))


def write_signature_consent():
    parts = [
        '# Electronic consent, package intent, artifact-hash binding, and synthetic execution evidence\n',
        snippet('lib/actions/legal-workflow.ts', 66, 84),
        snippet('lib/actions/legal-workflow.ts', 87, 123),
        snippet('lib/actions/legal-documents.ts', 1, 35),
        snippet('db/migrations/0029_legal_document_lifecycle.sql', 24, 44),
        snippet('db/migrations/0029_legal_document_lifecycle.sql', 95, 112),
        snippet('lib/contracts/rendering.ts', 265, 285),
        snippet('lib/contracts/generation.ts', 24, 37),
        snippet('lib/contracts/generation.ts', 198, 224),
        snippet('lib/legal-workflow/signature-service.ts', 24, 64),
        snippet('lib/legal-workflow/signature-service.ts', 105, 123),
        snippet('lib/legal-workflow/signature-service.ts', 125, 197),
        snippet('lib/legal-workflow/signature-service.ts', 237, 287),
        snippet('lib/legal-workflow/signature-service.ts', 315, 327),
        snippet('lib/legal-workflow/signature-service.ts', 362, 407),
        snippet('lib/legal-workflow/signature-service.ts', 474, 478),
        snippet('db/migrations/0106_legal_workflow_foundation.sql', 232, 304),
        snippet('db/migrations/0114_legal_execution_operational_gates.sql', 15, 45),
        snippet('db/migrations/0114_legal_execution_operational_gates.sql', 113, 304),
        snippet('db/migrations/0115_synthetic_gate_execution_boundary.sql', 1, 40),
    ]
    write_file('signature-consent-evidence.txt', '\n'.join(parts))


def write_lifecycle():
    parts = [
        '# Lifecycle-triggered document derivation and operational event evidence\n',
        snippet('lib/legal-workflow/fact-derivation.ts', 32, 44),
        snippet('lib/legal-workflow/fact-derivation.ts', 101, 145),
        snippet('lib/contracts/generation.ts', 284, 303),
        snippet('lib/actions/legal-workflow.ts', 26, 51),
        snippet('db/migrations/0033_contractor_equipment_ownership_lifecycle.sql', 13, 80),
        snippet('db/migrations/0033_contractor_equipment_ownership_lifecycle.sql', 97, 117),
        snippet('db/migrations/0050_kpi_governance_workflow_notifications.sql', 160, 163),
        snippet('db/migrations/0098_performance_intelligence_foundation.sql', 4, 35),
        snippet('db/migrations/0098_performance_intelligence_foundation.sql', 296, 349),
        snippet('lib/actions/performance-operations.ts', 100, 125),
        snippet('app/(authenticated)/disputes/page.tsx', 1, 35),
        snippet('lib/actions/lifecycle.ts', 79, 180),
        snippet('lib/actions/lifecycle.ts', 182, 229),
        snippet('lib/actions/lifecycle.ts', 399, 475),
        snippet('lib/actions/master-data.ts', 69, 103),
        snippet('lib/lifecycle/purchase-credit.ts', 1, 130),
        snippet('lib/lifecycle/purchase-payment-allocation.ts', 141, 235),
        snippet('lib/actions/settlements.ts', 307, 349),
        snippet('lib/actions/settlements.ts', 1111, 1128),
        snippet('db/migrations/0235_purchase_credit_deferred_application.sql', 52, 130),
        snippet('db/migrations/0235_purchase_credit_deferred_application.sql', 177, 310),
        snippet('scripts/seed.ts', 990, 1022),
        snippet('scripts/simulate-lifecycle.ts', 280, 292),
    ]
    write_file('lifecycle-trigger-evidence.txt', '\n'.join(parts))


def write_audit_chain():
    parts = [
        '# Audit chain, export, direct-write classification, and ledger actor evidence\n',
        snippet('lib/audit.ts', 1, 93),
        snippet('lib/actions/lifecycle.ts', 232, 269),
        snippet('app/api/audit/export/route.ts', 14, 40),
        snippet('app/(authenticated)/settlements/[id]/page.tsx', 7, 35),
        snippet('components/settlement-statement.tsx', 20, 62),
        snippet('scripts/verify-audit-chain.ts', 52, 118),
        snippet('package.json', 24, 34),
        snippet('db/migrations/0001_foundation.sql', 1083, 1113),
        snippet('db/migrations/0064_audit_chain_sequence.sql', 1, 22),
        snippet('db/migrations/0065_audit_chain_sequence_ordering.sql', 1, 54),
        snippet('db/migrations/0066_audit_chain_verification_state_backfill.sql', 1, 7),
        snippet('db/migrations/0060_integration_infrastructure_security_hardening.sql', 74, 119),
        snippet('db/migrations/0223_role_derived_actor_identity.sql', 153, 195),
        snippet('db/migrations/0226_scoped_audit_native_fields.sql', 11, 80),
        snippet('db/migrations/0023_ledger_actor_permissions.sql', 65, 94),
        snippet('lib/actions/launch-gates.ts', 1, 87),
        snippet('db/migrations/0239_launch_gate_approval_identity.sql', 1, 48),
        snippet('db/migrations/0221_runtime_privilege_governance.sql', 300, 323),
        snippet('db/migrations/0225_auth_control_plane_foundation.sql', 1, 50),
        snippet('db/migrations/0225_auth_control_plane_foundation.sql', 176, 226),
        snippet('db/migrations/0225_auth_control_plane_foundation.sql', 1360, 1451),
        snippet('docs/INDEPENDENT_ASSURANCE_REGISTER.md', 52, 70),
    ]
    write_file('audit-chain-evidence.txt', '\n'.join(parts))


def write_operator_drift():
    parts = [
        '# Operator handbook / SOP requirements relevant to machine drift\n',
        snippet('docs/operator-handbook.md', 27, 52),
        snippet('docs/operator-handbook.md', 62, 68),
        snippet('docs/operator-handbook.md', 108, 120),
        snippet('docs/settlement-processing-sop.md', 27, 64),
        snippet('docs/settlement-processing-sop.md', 106, 132),
        snippet('docs/runbooks/settlement-operations.md', 54, 90),
        snippet('docs/runbooks/settlement-operations.md', 145, 174),
        snippet('docs/runbooks/contractor-onboarding-offboarding.md', 81, 116),
        snippet('docs/runbooks/contractor-onboarding-offboarding.md', 191, 205),
        snippet('lane-evidence/product-engineer/product-completeness-audit.md', 53, 82),
        snippet('lane-evidence/product-engineer/product-completeness-audit.md', 109, 146),
    ]
    write_file('operator-handbook-drift-evidence.txt', '\n'.join(parts))


def scan_paths(paths):
    for rel in paths:
        base = ROOT / rel
        if base.is_file():
            yield base
        elif base.is_dir():
            for path in sorted(base.rglob('*')):
                if not path.is_file():
                    continue
                if any(part in {'node_modules', '.next', '.git', 'lane-evidence'} for part in path.parts):
                    continue
                if path.suffix.lower() in {'.ts', '.tsx', '.js', '.sql', '.json', '.md'}:
                    yield path


def regex_scan(pattern, paths, limit):
    compiled = re.compile(pattern, re.I)
    matches = []
    for path in scan_paths(paths):
        try:
            lines = path.read_text(encoding='utf-8', errors='ignore').splitlines()
        except OSError:
            continue
        for number, line in enumerate(lines, 1):
            if compiled.search(line):
                matches.append(f"{path.relative_to(ROOT).as_posix()}:{number}:{line[:500]}")
                if len(matches) >= limit:
                    return matches
    return matches


def write_scan_file(name, searches):
    chunks = []
    for pattern, paths, limit in searches:
        matches = regex_scan(pattern, paths, limit)
        chunks.append(
            f"\n$ python-regex-scan pattern={pattern!r} paths={paths!r} limit={limit}\nexit=0\n--- stdout ---\n"
            + ('\n'.join(matches) if matches else '(no output)')
            + "\n--- stderr ---\n(no output)\n"
        )
    write_file(name, '\n'.join(chunks))


def write_negative_searches():
    searches = [
        (r'acquisition|recondition|markup|appraisal', ['lib/contracts/field-dictionary.ts', 'lib/actions/contracts.ts', 'app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx'], 120),
        (r'supporting_document_id|authorization_document_id', ['lib/actions', 'lib/contracts', 'app', 'db/migrations'], 120),
        (r'0\.12|0\.018|1000000|10000.*cap|maintenance.*mile|tire.*mile|milesPer|totalMiles', ['lib/actions/settlements.ts', 'lib/settlements.ts', 'app/(authenticated)/settlements/page.tsx', 'lib/actions/escrow.ts', 'app/(authenticated)/escrow-reserves/page.tsx'], 160),
        (r'protected.*floor|minimum.*cash.*settlement|deferral.*ledger|recoup|25%.*above|good-standing|good standing', ['lib', 'app', 'db/migrations'], 160),
        (r'ancillary_insurance_coverage_details', ['lib/contracts', 'lib/actions/contracts.ts', 'app/(authenticated)/lease-agreements'], 80),
        (r'separate.*purchase.*option|purchaseOptionSchedule|purchase_option_schedule', ['lib/contracts', 'lib/actions/contracts.ts', 'app/(authenticated)/lease-agreements'], 80),
        (r'relatedParty.*(artifact|document|hash|matrix)|ownership.*percent|guarantee.*matrix|control.*matrix', ['lib/contracts', 'lib/actions/contracts.ts', 'app/(authenticated)/lease-agreements'], 100),
        (r'tire.*disbursement|disbursement.*tire', ['lib/actions', 'app/(authenticated)/escrow-reserves'], 80),
        (r'auctionDate.*periodStart|periodStart.*auctionDate|security term must|must be 13-week|91-day', ['lib/actions/escrow.ts', 'app/(authenticated)/escrow-reserves/page.tsx', 'db/migrations'], 100),
        (r'interest.*paid at least quarterly|pay.*interest.*quarterly|quarterly_interest', ['lib/actions/escrow.ts', 'app/(authenticated)/escrow-reserves/page.tsx', 'db/migrations'], 100),
        (r'deriveAncillaryUnitPriceCents|calculateAncillaryServiceCharge', ['lib/actions', 'lib/integrations', 'app', 'db/migrations'], 120),
        (r'price_version_id|priceVersionId|terms_hash|pricing.version', ['lib/actions/settlements.ts', 'lib/actions/ancillary.ts', 'app/(authenticated)/settlements/page.tsx'], 140),
        (r'contract_transaction_inputs|escrowReserveElections|maintenanceReserve|tireReserve|securityEscrow', ['lib/actions/settlements.ts', 'lib/settlements.ts'], 100),
        (r'irp_registration_service|eld_service|fuel_administration|ifta_administration|inclusion_key|service_key', ['lib/actions/settlements.ts', 'lib/settlements.ts'], 100),
        (r'createIfta\w*Action|insert into ifta_service_enrollments|createSupplemental\w*Action|insert into supplemental_insurance_enrollments', ['lib', 'app'], 160),
        (r'cargo_chargeback|cash_advance|toll_transaction|lumper_receipt|scale_receipt', ['lib/actions', 'app/(authenticated)', 'db/migrations'], 100),
        (r'corrects_settlement|corrected_settlement|correctsSettlementId|correctedSettlementId|replacement_settlement', ['lib/actions', 'app/(authenticated)', 'db/migrations'], 100),
        (r'insert into purchase_payment_method_elections|recordPurchasePaymentMethodElection|paymentMethodElection', ['lib/actions', 'app/(authenticated)', 'app/portal', 'scripts'], 120),
        (r'1099-NEC|IRS Form W-9|w9_reconciliation|annual.*tax.*reconciliation|driver_qualification_file|separate_business_identity', ['lib/actions', 'app/(authenticated)', 'app/portal', 'db/migrations'], 140),
        (r'update purchase_schedules set status|purchase_schedules.*status\s*=\s*.completed', ['lib/actions', 'app/(authenticated)', 'app/portal'], 100),
        (r'cancelSettlement|voidSettlement|deleteSettlement|settlement.*draft.*(cancel|void)', ['lib/actions', 'app/(authenticated)', 'app/portal'], 120),
        (r'disputed_frozen|dispute_status', ['lib/actions', 'app/(authenticated)', 'app/portal'], 120),
        (r"update settlement_floor_deferrals|dispute_status\s*=\s*'disputed_frozen'|dispute_status\s*=\s*'finally_determined'", ['lib/actions', 'app/(authenticated)', 'app/portal'], 120),
        (r'transitionFloorDeferralDisputeAction', ['app/(authenticated)', 'app/portal'], 80),
        (r'actor_user_id', ['db/migrations/0244_protected_floor_lifecycle_repair.sql'], 80),
        (r'voluntary.*repay|repay.*voluntary|deferral_waiver|waiver.*deferral', ['lib/actions', 'app/(authenticated)', 'app/portal'], 120),
        (r'supporting_document_id', ['lib/actions/settlements.ts', 'app/(authenticated)/settlements', 'app/portal/settlements'], 100),
        (r'overlap.*settlement|settlement.*overlap|period_start.*period_end|whole.*week|seven.*day', ['lib/actions/settlements.ts', 'db/migrations/0242_protected_floor_waterfall.sql', 'db/migrations/0244_protected_floor_lifecycle_repair.sql', 'db/migrations/0245_pf_res_posting_activation_lifecycle_repair.sql'], 160),
        (r'protected_floor_waterfall_proof|cash_before_recoupment|protected_floor_recoupment_cap', ['lib/actions/settlements.ts'], 160),
        (r'recompute.*waterfall|waterfall.*recompute|sum.*settlement_lines.*protected_floor|protected_floor.*sum.*settlement_lines', ['lib/actions/settlements.ts', 'db/migrations/0242_protected_floor_waterfall.sql'], 120),
        (r'reverses_event_id|event_seq|neutralization|neutralize', ['db/migrations/0245_pf_res_posting_activation_lifecycle_repair.sql', 'db/migrations/0242_protected_floor_waterfall.sql', 'lib/actions/settlements.ts'], 120),
        (r'statement_row\.status', ['db/migrations/0245_pf_res_posting_activation_lifecycle_repair.sql'], 80),
        (r'week-scoped|capacity.*advisory|advisory.*capacity', ['db/migrations/0245_pf_res_posting_activation_lifecycle_repair.sql', 'lib/actions/settlements.ts'], 100),
    ]
    write_scan_file('negative-search-evidence.txt', searches)


def write_event_searches():
    searches = [
        (r'equipment_delivery|voluntary_or_walkaway_exit|equipment_return|final_settlement|payoff_or_title_transfer|settlement_dispute', ['lib', 'app', 'db/migrations', 'scripts'], 180),
        (r'insert into contractor_lifecycle_events|recordLifecycleEvent', ['lib', 'app', 'scripts', 'db/migrations'], 180),
        (r'syncTransactionChecklist|syncLifecycleDocuments|deriveLegalTransactionFacts', ['lib', 'app'], 140),
        (r'signature_amendment_records|amendment/correction workflow', ['lib', 'app', 'db/migrations'], 100),
    ]
    write_scan_file('event-generation-search.txt', searches)


def write_product_corroboration():
    parts = [
        '# Cross-lane corroborating evidence index (not primary proof; primary proof is static/mechanical evidence in this lane)\n',
        '# Historical product-engineer rendered evidence below predates migrations 0242/0243 and is retained only as remediation-delta context.\n',
        snippet('lane-evidence/product-engineer/product-completeness-audit.md', 53, 82),
        snippet('lane-evidence/product-engineer/product-completeness-audit.md', 109, 146),
        snippet('lane-evidence/product-engineer/product-completeness-audit.md', 150, 177),
        snippet('lane-evidence/alva/item6-protected-floor-waterfall-evidence.md', 89, 108),
        snippet('lane-evidence/viktor/reconciliation-approval-gate-review-2026-12-16.md', 7, 48),
        snippet('lane-evidence/arsen/pf-res-repair-implementation-2026-12-16.md', 1, 70),
        snippet('lane-evidence/noe/pf-res-implementation-targeted-review-2026-12-16.md', 5, 76),
        snippet('lane-evidence/pluto/pf-res-targeted-mismatch-corroboration-2026-12-16.md', 8, 62),
        snippet('lane-evidence/viktor/pf-res-arsen-repair-adversarial-review-2026-12-16.md', 7, 97),
        snippet('lane-evidence/alva/pf-res-landed-repair-independent-verification-2026-12-16.md', 22, 49),
        snippet('lane-evidence/cto/pf-res-doctrine-race-reconciliation-2026-12-16.md', 1, 42),
        snippet('lane-evidence/pluto/pf-res-blueprint-erratum-2026-12-16.md', 7, 57),
        snippet('lane-evidence/pluto/pf-res-minimum-repair-blueprint-2026-12-16.md', 43, 85),
        snippet('lane-evidence/pluto/pf-res-minimum-repair-blueprint-2026-12-16.md', 231, 248),
        '# Post-157ba88 repair verification: partial positives and remaining erratum-mandatory omissions.\n',
        snippet('lane-evidence/noe/pf-res-157ba88-targeted-review-2026-12-16.md', 1, 41),
        snippet('lane-evidence/angel/queue4-continuous-verification.md', 341, 388),
        snippet('lane-evidence/viktor/pf-res-157ba88-adversarial-rereview-2026-12-16.md', 1, 58),
        snippet('lane-evidence/alva/pf-res-frozen-packet-repair-verification-2026-12-16.md', 1, 73),
        snippet('lane-evidence/pluto/pf-res-157ba88-residual-methodology-review-2026-12-16.md', 1, 47),
        snippet('lane-evidence/qa-engineer/legal-fact-derivation-validation.md', 7, 35),
        snippet('lane-evidence/qa-engineer/ancillary-terms-validation.md', 7, 33),
    ]
    write_file('product-corroboration-index.txt', '\n'.join(parts))


def main():
    write_canon_extracts()
    write_manifest_inventory()
    write_contract_applicability()
    write_economics()
    write_settlement()
    write_ancillary()
    write_insurance_fuel()
    write_escrow_accounting()
    write_signature_consent()
    write_lifecycle()
    write_audit_chain()
    write_operator_drift()
    write_negative_searches()
    write_event_searches()
    write_product_corroboration()
    print('compliance evidence files generated')


if __name__ == '__main__':
    main()
