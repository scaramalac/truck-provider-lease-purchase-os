from pathlib import Path
import csv
import json
import re
import subprocess
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'lane-evidence' / 'compliance'
V4_REGISTER = Path('C:/Users/scara/v5-docs/v4/02_IL_Legal_Revision_Register.csv')

# Pipe-separated manual compliance mapping. Revision focus is a concise paraphrase,
# not a reproduction of the confidential V4 register row.
MANUAL = r'''
order|slug|c1_applicability|c2_economics|c2a_unresolved|h0_related_party|wave|revision_focus|impact_rationale|blocking_facts|acceptance_focus
1|independent-contractor-1099-onboarding-certification|direct|indirect|direct|direct|wave-1-classification-spine|Replace universal 1099 intent with evidence-backed eligible-contractor routing; 1099 is tax reporting, not status.|Current section 1 says every participating driver/owner-operator is intended as 1099 even while later text says labels do not control; H0 independence facts are embedded in the certification.|Actual worker/payer/equipment/control/jurisdiction facts; reviewer; legal authority; effective date; W-2 versus contractor route.|Observed/unverified 1099 and company-truck cases block activation rather than being papered over; earned pay obligations remain separate.
2|independent-contractor-operating-agreement|direct|indirect|direct|direct|wave-1-classification-spine|Narrow the master agreement to specifically approved LP/eligible-owner-operator use and add employee/managed-OO routing boundaries.|Mandatory all-independent-contractor applicability cannot carry the V4 multi-model structure; sections 4 and 15 preserve LP 77/70 and Illinois independence constraints.|Identity, USDOT/MC, initial term, dispute terms, classification approval, program/version and equipment structure.|Legacy LP fixture still receives the master; W-2 and unreviewed managed-OO fixtures do not.
3|illinois-compliance-structural-addendum|direct|direct|direct|direct|wave-1-classification-spine|Retain narrow 212.1 UI analysis, add W-2/unverified-1099 routes, Illinois intrastate/tax gates, and matrix-backed related-party facts.|This is the core Illinois gate; it already rejects inferred independence but depends on TP-LP-028/040/048 evidence that the generation layer does not bind.|212.1 facts; intrastate/interstate classification; tax/title/UCC facts; counsel/tax approvals; related-party matrix.|Affiliated lessor, unknown facts, missing counsel review, or unsupported Indiana workaround blocks Illinois activation.
4|equipment-lease-part-376-addendum|direct|indirect|direct|direct|wave-1-classification-spine|Identify actual owner/lessor/carrier, term, receipts, compensation, possession, cost allocation and statutory controls without authority rental.|Conditional equipment-use applicability and lessor independence are central; blanks in dates/names and financing-provider facts are signing material.|Actual equipment owner/lessor, carrier possession period, receipts, lease term, compensation/cost allocations, jurisdiction.|LP and eligible OO versions render only after equipment/classification facts exist; employee equipment receipt is separate.
5|compensation-accessorial-addendum|indirect|direct|direct|indirect|wave-1-classification-spine|Version legacy four LP trailer choices while adding approved managed-OO schedules and routing W-2 pay plans outside contractor settlement.|The four-option 77/70 structure is embedded and must be preserved for LP, but exact truck-payment/startup-deferral economics must align with C-2.|Approved program/version, exact revenue base, pass-through/accessorial evidence, OO percentage decision, W-2 payroll route.|Legacy four-program fixtures remain byte-semantics stable; 85-90 managed OO is illustrative only until approved.
6|trailer-program-selection-cost-disclosure|direct|indirect|direct|indirect|wave-1-classification-spine|Retain legacy trailer choices; add voluntary OO rental/discount disclosure and prevent duplicate or forced selections.|Exactly-one-selection behavior is an applicability/election control; current source is LP-specific and must not become a managed-OO default.|Program selection, effective date, trailer provider, included/excluded services, objective newer-trailer criteria.|No preselected option; changing one selection creates a new affirmative versioned election.
7|part-376-schedule-a-operating-cost-allocation|direct|indirect|direct|indirect|wave-1-classification-spine|Make Schedule A program-specific and complete; separate contractor cost allocation from internal employee cost accounting.|Incorporation makes wrong election/economics facts propagate into the Part 376 lease; allocation blanks are material pre-signing facts.|Every revenue/cost allocation, insurance/reserve responsibility, program version, applicable legal jurisdiction.|Incomplete allocation hard-fails generation; employee cost allocation never appears as a contractor deduction.
8|contractor-equipment-financing-election-acknowledgment|direct|indirect|direct|direct|wave-2-equipment-financing|Capture exactly one voluntary contractor financing structure with populated identities and hash-bound related-party disclosure.|This is the canonical H0 election artifact; current options remain unselected with blank names/addresses and no artifact hash binding.|Exactly one affirmative selection, provider/owner identity and address, artifact version/hash, compensation-neutrality evidence.|No-selection, multiple-selection, management-only selection, or tampered hash blocks generation/signing.
9|equipment-group-tri-party-lease-consent|direct|direct|direct|direct|wave-2-equipment-financing|Use only for approved related-party financing after factual ownership/control verification; never assume affiliate independence.|Core H0 artifact; its independence representation, payment routing and default separation all depend on a complete TP-LP-048-style matrix.|Equipment Group/provider identities, ownership/control matrix, guarantees/support evidence, counsel approval, exit/payment routing.|Equipment Group cannot render as independent merely because it is a separate LLC; incomplete matrix blocks use.
10|equipment-schedule|indirect|direct|direct|direct|wave-2-equipment-financing|Make effective title/lessee/lienholder, equipment identity, acquisition cost, markup, cash price and term machine-exact.|C-2 central schedule; current blanks include acquisition/reconditioning/valuation and economics that must exactly equal canonical arithmetic.|Title/lease/lien facts, documented purchase and reconditioning evidence, valuation, exact cents/payment count, fixed two-week deferral.|F-ACC exact $54,080/$13,520/$67,600/104×$650 renders consistently and nonexact arithmetic fails.
11|equipment-purchase-financial-disclosure|direct|direct|direct|direct|wave-2-equipment-financing|Disclose documented acquisition cost, exact 25 percent markup, zero finance charge/residual and actual payoff without routing non-purchase participants here.|Direct C-2 remediation target; generated control text currently can contradict fixed zero-charge template language.|Acquisition evidence, valuation, exact markup/cash price/payment schedule, purchase election, provider identity.|Deleting acquisition facts hard-fails; nonzero financing/residual/rate contamination fails.
12|lease-purchase-agreement|direct|direct|direct|direct|wave-2-equipment-financing|Preserve signed LP terms while correcting applicability, exact economics, startup deferral, title/payoff and related-party choices.|Direct C-1/C-2/H0 target: accelerated/walk-away exclusivity, fixed economics and financing-provider evidence converge here.|Accelerated election, canonical economics hash, equipment/provider identity, title/security facts, counsel characterization.|Canonical accelerated fixture passes; walk-away or independent-OO transactions do not receive this form.
13|walk-away-lease-option-addendum|direct|direct|direct|direct|wave-2-equipment-financing|Keep walk-away no-purchase-right economics separate from ownership/purchase artifacts and preserve exit/cure/statutory rights.|Direct C-1/C-2 target: current accelerated probe includes walk-away and the payload can encode contradictory purchase economics.|Walk-away election, weekly lease payment, max term/end date, lessor identity, no-purchase-right discriminator.|F-WALK renders no purchase price, equity, residual, financing charge, purchase credit or cost-to-own representation.
14|equipment-purchase-agreement|direct|direct|direct|direct|wave-2-equipment-financing|Use only for an actual approved purchase; keep execution gated and never default managed OO/company drivers into purchase.|Applicability and economics are direct; it must consume the same canonical election/economics artifacts as TP-LP-003/005/032.|Actual purchase election, valuation/price/payment/title/lien facts, financing provider, counsel approval.|Managed OO/W-2 fixture without affirmative purchase election produces no purchase agreement.
15|equipment-financing-cost-payment-disclosure|direct|direct|direct|direct|wave-2-equipment-financing|Render exact payment/principal/fees/balloon/alternative disclosures only for approved financing and align with canonical economics.|Direct C-2/H0 target; inconsistent financing charges or related-party blanks propagate into disclosure.|Exact schedule, financing characterization, provider identity/relationship, approval evidence, alternatives disclosure.|Any nonzero charge/rate or residual in canonical zero-charge program fails cross-document consistency.
16|security-interest-ucc-authorization|direct|direct|direct|direct|wave-2-equipment-financing|Limit to verified approved financing; correct debtor/secured-party/authority/title perfection and release linkage.|Selection, collateral economics, blanks and secured-party independence are all direct defect surfaces.|Debtor/secured party authority, collateral description, financing artifact hash, title/lien facts, counsel approval.|No blanket lien; release occurs exactly after verified payoff or required walk-away accounting.
17|equipment-default-cure-repossession-disposition-procedure|direct|direct|direct|direct|wave-2-equipment-financing|Counsel-review defaults, notices, cure, repossession, disposition proceeds, surplus/deficiency and evidence preservation.|Defaults and remedies amplify C-2 arithmetic errors and H0 control conflicts; execution blockers are material.|Default definitions, notice/cure dates, disposition method, surplus/deficiency arithmetic, related-party control evidence.|No automatic repossession; incomplete counsel/fact matrix blocks execution-oriented use.
18|title-transfer-bill-sale-lien-release|direct|direct|direct|direct|wave-2-equipment-financing|Use only after actual completed approved payoff/transfer; align final-zero payoff and lien release facts.|Trigger-dependent applicability, exact payoff and secured-party release all depend on C-1/C-2/H0 remediation.|Payoff completion evidence, title/lienholder facts, transfer authority, government filing details.|No title artifact for managed OO/company driver or incomplete payoff; final balance must be exactly zero.
19|settlement-deduction-chargeback-authorization|direct|direct|direct|indirect|wave-3-deductions-services|Itemize evidence-backed authorized charges only; separate employee deduction law and prevent duplicate/unauthorized charges.|C-1 optional elections determine what may be deducted; C-2 truck-payment amounts and C2A blanks directly affect operative authorization.|Exact service/election lineage, deduction evidence, protected-floor interaction, equipment payment schedule hash.|Ancillary charge without signed exact-version election fails; employee wage deduction language is absent.
20|driver-facing-total-cost-disclosure|indirect|direct|direct|direct|wave-3-deductions-services|Show actual program-specific included/excluded services and costs without guaranteed earnings or misleading ownership economics.|Direct C-2 communication surface; acquisition/markup/payment/exit representations must agree with the canonical schedules.|Actual program, exact economics, optional service elections, scenario assumptions/date, related-party financing facts.|Forbidden legacy defaults such as $45,000/$22,601/$1 residual cannot appear; scenarios remain labeled non-promises.
21|optional-services-election-disclosure|direct|none|direct|none|wave-3-deductions-services|Require affirmative yes/no rows, exact pricing version/hash, cancellation rights and independent vendor choice.|Core C-1 artifact; blanks or management defaults cannot establish consent.|Signed contractor rows, exact price-version IDs/hashes, consent evidence, cancellation/proration facts.|Blank/pre-marked/default/bundled rows are invalid; no ancillary slug enters applicability without signed lineage.
22|maintenance-reserve-agreement|direct|indirect|direct|none|wave-3-deductions-services|Preserve standard $0.12/total-mile program or versioned optional variant only with signed TP-LP-036 election; employee use prohibited.|Core C-1 reserve derivation target; election-mode blank is material.|Program variant, mileage source/reconciliation, escrow accounting, refund/interest facts.|Canonical program includes TP-LP-008; optional variant without affirmative election generates no charge.
23|tire-reserve-agreement|direct|indirect|direct|none|wave-3-deductions-services|Treat tire reserve as always-on where applicable at $0.018/total mile and prevent duplicate tire charges.|Core C-1 target because current accelerated package omitted the always-on reserve.|Covered equipment/program facts, mileage source, accounting/refund evidence.|Canonical accelerated package includes TP-LP-009; no elective boolean can remove it.
24|security-escrow-agreement|direct|indirect|direct|none|wave-3-deductions-services|Treat current form as nonoperative/reference-only unless counsel approves a lawful separate escrow program; never impose employee payroll reserve.|Core C-1 target because erroneous conditional operative inclusion/deduction authority must stop.|Counsel decision whether any operative security escrow exists; accounting/interest/refund facts if ever activated.|Canonical package does not produce operative/signature/deduction TP-LP-010 artifact.
25|insurance-elections-certificates|direct|indirect|direct|none|wave-3-deductions-services|Require exact coverage facts, certificates, licensed provider, actual cost and affirmative elections; W-2 fleet coverage not chargeback.|C-1 currently manufactures insurance service slugs from management checkboxes; blanks include cost/deductible/election facts.|Insurer, policy, named insured, limits, deductibles, dates, exact contractor/carrier cost, election evidence.|No insurance amount chargeable without complete transaction-specific facts and signed election lineage.
26|supplemental-insurance-participation-disclosure|direct|none|direct|none|wave-3-deductions-services|Require voluntary election, licensing, exact cost/compensation, cancellation/proration and claim documentation.|Direct C-1 optional-service applicability surface.|Coverage/provider/policy/cost facts, contractor consent, cancellation terms, licensing review.|No auto-enrollment; exact-version election hash required before generation or charge.
27|fuel-card-toll-advance-agreement|direct|none|direct|none|wave-3-deductions-services|Use only for actual elected fuel/toll/advance services and reconcile actual advances; employee reimbursement separate.|Direct C-1 optional-service applicability surface.|Card/toll/advance election, provider/fees, reconciliation source, repayment terms.|Fuel slug cannot be manufactured from a management checkbox; exact signed election required.
28|trailer-interchange-lease-addendum|direct|indirect|direct|indirect|wave-3-deductions-services|Separate optional rental/interchange contract, ownership/control analysis and return accounting; no forced carrier rental.|Program/interchange applicability and related-party ownership/control interact with V4 and H0-adjacent affiliate analysis.|Trailer identity/provider/term/rent/maintenance/damage/return facts, election evidence.|Optional rental is not a condition of the equipment lease; W-2 equipment use is separate.
29|ifta-administration-service-addendum|direct|none|direct|none|wave-3-deductions-services|Disclose actual tax/pass-through, authorized fee, jurisdiction and cancellation for elected IFTA administration only.|Direct C-1 optional-service applicability surface.|Exact service election, jurisdiction, fee/cost/pass-through evidence, filing authority.|No charge or applicability without signed exact-version service election.
30|ancillary-tax-permit-maintenance-rental-terms|direct|indirect|direct|indirect|wave-3-deductions-services|Separate public fees, lawful services, affiliate shop/rental relationships and tax review across elected ancillary services.|Direct C-1 umbrella applicability surface; affiliate maintenance/rental relationships require disclosure though not the H0 financing matrix itself.|Elected service list, provider entities, government/pass-through amounts, affiliate relationships, cancellation/refund facts.|No service term activates without exact election lineage and entity/jurisdiction review.
31|equipment-delivery-condition-report|direct|indirect|direct|indirect|wave-4-lifecycle-forms|Make role-aware equipment receipt/condition evidence; no automatic liability or wage deduction.|Trigger-dependent form must not be generated before authoritative delivery event; condition facts may support reconditioning/valuation evidence.|Actual delivery event, equipment condition/photos/odometer/accessories, assigning entity/role.|No delivery artifact before event; employee receipt is a separate non-LP form.
32|flatbed-equipment-inventory|direct|none|direct|none|wave-4-lifecycle-forms|Record owner/assignment/source/effective dates without converting imported inventory into a new shop/TMS system.|Trigger-dependent applicability must wait for authoritative delivery/inventory event.|Inventory owner, assignment, condition, source system, effective dates.|No initial package fabrication; imported inventory remains source evidence.
33|cargo-property-damage-chargeback-packet|direct|none|direct|none|wave-4-lifecycle-forms|Require prior itemization/proof and route employees to incident process rather than contractor deduction form.|Trigger-dependent form; chargeback facts are material before any deduction.|Claim event, evidence, responsibility analysis, contractor response, final deduction notice.|No deduction packet without authoritative claim event and evidence completeness.
34|walk-away-voluntary-termination-notice|direct|direct|direct|direct|wave-4-lifecycle-forms|Separate carrier termination, equipment obligations, authority termination, payment and identification removal.|Lifecycle trigger plus C-2 payoff/payment-continuation and H0 provider separation are direct.|Exit event, equipment return logistics, amounts due, financing provider instructions, final settlement deadlines.|Equipment obligation survives only as contractually documented; no automatic penalty or unsupported withholding.
35|equipment-return-checklist|direct|indirect|direct|indirect|wave-4-lifecycle-forms|Separate lessor return from employee equipment return; prohibit automatic withholding.|Trigger-dependent form and affiliated equipment return facts require accurate ownership path.|Return event, joint inspection, ordinary wear/damage evidence, lessor/carrier roles.|No automatic deduction/withholding; employee route uses employment receipt/process.
36|final-settlement-statement|direct|direct|direct|direct|wave-4-lifecycle-forms|Provide statutory final payment and escrow accounting; employee final wages stay in payroll.|Trigger-dependent artifact with direct payoff/reserve/equipment financing reconciliation implications.|Final settlement event, compensation/deduction/payoff/reserve balances, disputes, financing provider reconciliation.|Undisputed amounts not delayed; exact purchase payoff ends at zero and employee final wages are not in contractor settlement.
37|settlement-dispute-form|direct|indirect|direct|none|wave-4-lifecycle-forms|Preserve no-waiver evidence/escalation and route employee payroll disputes separately.|Trigger-dependent applicability; disputed equipment amounts can expose C-2 inconsistency.|Dispute event, settlement line/evidence, reviewer/deadline/resolution.|No waiver or retaliation; employee payroll dispute is separate.
38|business-training-acknowledgment|indirect|indirect|direct|none|wave-5-internal-verification|Keep training optional/program-specific and prevent use as classification proof or waiver.|Not a core machine applicability defect, but training/economics must not reinforce wrong contractor classification or misleading cost model.|Training audience/program, completion facts, break-even assumptions, mandatory safety training distinction.|Form never proves independent-contractor status or waives rights.
39|downtime-repair-market-hardship-policy|indirect|indirect|indirect|indirect|wave-5-internal-verification|Preserve lawful deferrals/disclosure and evaluate employee downtime/pay separately.|Internal policy touches truck-payment deferral and protected-floor economics but is not a signature artifact.|Program/version applicability, deferral/hardship criteria, employee pay review.|LP/OO hardship policy does not alter employee wages or canonical payment arithmetic.
40|same-day-launch-readiness-checklist|indirect|indirect|indirect|direct|wave-5-internal-verification|Use as program-specific activation gate that blocks missing legal facts, classification, insurer, authority, contract version and related-party evidence.|Internal checklist directly operationalizes H0 independence verification and indirectly consumes applicability/economics completeness.|All cross-document approvals, classification/version/election/matrix facts, counsel/go-no-go signoff.|Incomplete checklist blocks affected activation only; it does not fabricate consent or counsel approval.
41|indiana-relocation-governance-checklist|indirect|indirect|indirect|direct|wave-5-internal-verification|Keep Indiana scenario separate; never use relocation/formation to bypass Illinois or federal obligations.|Internal scenario checklist directly addresses related-party/in-house financing relocation risk.|Actual operational substance, jurisdiction facts, insurance/registration/tax review, contractor-protection evidence.|Indiana scenario cannot cure Illinois 212.1 or related-party independence defects.
'''.strip()


def git_head() -> str:
    try:
        return subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
    except Exception:
        return 'unknown'


def load_json(path: Path):
    return json.loads(path.read_text(encoding='utf-8'))


def main() -> None:
    manual_rows = []
    lines = MANUAL.splitlines()
    header = lines[0].split('|')
    for line in lines[1:]:
        parts = line.split('|')
        if len(parts) != len(header):
            raise ValueError(f'bad manual row part count for {parts[1] if len(parts)>1 else line}: {len(parts)}')
        manual_rows.append(dict(zip(header, parts)))
    manual_by_slug = {row['slug']: row for row in manual_rows}
    if len(manual_by_slug) != 41:
        raise ValueError(f'manual mapping count {len(manual_by_slug)}; expected 41')
    orders = sorted(int(row['order']) for row in manual_rows)
    if orders != list(range(1, 42)):
        raise ValueError('redline order is not a complete 1..41 permutation')

    register_rows = list(csv.DictReader(V4_REGISTER.open(encoding='utf-8'))) if V4_REGISTER.exists() else []
    register_by_slug = {row['canonical_slug']: row for row in register_rows}
    inventory = load_json(ROOT / 'legal-package' / 'document-inventory.json')
    documents_data = load_json(ROOT / 'legal-package' / 'documents-data.json')['documents']
    manifest = load_json(ROOT / 'legal-package' / 'phase11-legal-document-manifest.json')['documents']
    assessments = load_json(ROOT / 'legal-package' / 'legal-document-assessments.json')
    inv_by_slug = {row['slug']: row for row in inventory}
    data_by_slug = {row['slug']: row for row in documents_data}
    manifest_by_slug = {row['slug']: row for row in manifest}
    assessment_by_slug = {row['slug']: row for row in assessments}

    register_slugs = list(register_by_slug)
    inventory_slugs = [row['slug'] for row in inventory]
    missing_in_inventory = [slug for slug in register_slugs if slug not in inv_by_slug]
    extra_in_inventory = [slug for slug in inventory_slugs if slug not in register_by_slug]
    assessment_slugs = [row['slug'] for row in assessments]
    missing_in_assessments = [slug for slug in register_slugs if slug not in assessment_by_slug]
    extra_in_assessments = [slug for slug in assessment_slugs if slug not in register_by_slug]
    missing_manual = [slug for slug in register_slugs if slug not in manual_by_slug]
    if missing_manual:
        raise ValueError(f'manual rows missing register slugs: {missing_manual}')

    output_rows = []
    for row in sorted(manual_rows, key=lambda item: int(item['order'])):
        slug = row['slug']
        inv = inv_by_slug[slug]
        data = data_by_slug[slug]
        man = manifest_by_slug[slug]
        assessment = assessment_by_slug.get(slug, {})
        applicability = man.get('applicabilityRule', {})
        text = '\n'.join(section.get('heading', '') + '\n' + section.get('body', '') for section in data.get('sections', []))
        business_inputs = len(re.findall(r'BUSINESS INPUT REQUIRED', text))
        blank_fields = len(re.findall(r'\[____\]|\b____\b|\[ \]', text))
        output_rows.append({
            'redline_order': row['order'],
            'redline_wave': row['wave'],
            'document_id': inv['document_id'],
            'canonical_slug': slug,
            'title': inv['title'],
            'register_applicability': register_by_slug.get(slug, {}).get('applicability', 'register unavailable'),
            'register_status': register_by_slug.get(slug, {}).get('status', 'register unavailable'),
            'actual_version': inv['version'],
            'actual_required_status': man.get('requiredStatus'),
            'actual_applicability_rule': applicability.get('ruleType'),
            'actual_trigger_event': applicability.get('triggerEvent') or '',
            'actual_optional_service_slugs': ';'.join(applicability.get('optionalServiceSlugs') or []),
            'actual_document_type': inv.get('document_type', ''),
            'actual_counsel_review_status': inv.get('counsel_review_status', ''),
            'section_count': len(data.get('sections', [])),
            'business_input_marker_count': business_inputs,
            'blank_field_marker_count': blank_fields,
            'assessment_present': bool(assessment),
            'assessment_existing_section_count': assessment.get('existing_section_count', ''),
            'assessment_transaction_specific_fields': assessment.get('transaction_specific_fields', ''),
            'assessment_residual_risk': assessment.get('residual_risk', ''),
            'c1_applicability_impact': row['c1_applicability'],
            'c2_economics_impact': row['c2_economics'],
            'c2a_unresolved_blank_impact': row['c2a_unresolved'],
            'h0_related_party_impact': row['h0_related_party'],
            'impact_rationale': row['impact_rationale'],
            'revision_focus_paraphrase': row['revision_focus'],
            'blocking_facts_or_evidence': row['blocking_facts'],
            'acceptance_focus_after_canon_repair': row['acceptance_focus'],
        })

    matrix_path = OUT / 'illinois-41-slug-defect-matrix-2026-12-17.csv'
    with matrix_path.open('w', encoding='utf-8', newline='') as handle:
        writer = csv.DictWriter(handle, fieldnames=list(output_rows[0]))
        writer.writeheader()
        writer.writerows(output_rows)

    counts = {}
    for key in ['c1_applicability_impact', 'c2_economics_impact', 'c2a_unresolved_blank_impact', 'h0_related_party_impact']:
        counts[key] = {}
        for row in output_rows:
            counts[key][row[key]] = counts[key].get(row[key], 0) + 1

    scan = {
        'generated_utc': datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z'),
        'workspace_head': git_head(),
        'confidential_register_path_present': V4_REGISTER.exists(),
        'confidential_source_copied': False,
        'register_rows': len(register_rows),
        'inventory_rows': len(inventory),
        'register_slugs_missing_from_inventory': missing_in_inventory,
        'inventory_slugs_outside_41_register': extra_in_inventory,
        'manifest_rows': len(manifest),
        'assessment_rows': len(assessments),
        'register_slugs_missing_from_assessments': missing_in_assessments,
        'assessment_slugs_outside_41_register': extra_in_assessments,
        'impact_counts': counts,
        'redline_order_is_complete_permutation': True,
        'all_register_rows_have_actual_source': not missing_in_inventory,
        'notes': [
            'This artifact is derived analysis, not a copy of the confidential V4/V5 document set.',
            'Existing legal-package/redlines files are historical current-canon diffs, not V5 Illinois redlines.',
            'No HTML/DOCX/PDF regeneration was performed.',
            'legal-document-assessments.json covers TP-LP-001..032 only; absence of TP-LP-033..041 is an assessment-coverage gap, not absence from the actual legal package.',
        ],
    }
    scan_path = OUT / 'illinois-source-scan-2026-12-17.json'
    scan_path.write_text(json.dumps(scan, indent=2) + '\n', encoding='utf-8')
    print(f'wrote {matrix_path.name} rows={len(output_rows)}')
    print(f'wrote {scan_path.name}')


if __name__ == '__main__':
    main()
