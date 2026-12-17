# Phase 10 legal and privacy review register

Status: engineering issue register for counsel/privacy review. It is not legal advice and does not make the scorecard legally approved or production-ready.

| Requirement area | Sources reviewed | Engineering control | Status / required approval |
|---|---|---|---|
| FMCSA SMS distinction | FMCSA SMS methodology and FAQ | Proprietary internal methodology/version labels; no official FMCSA/CSA/SMS representation | Counsel/compliance must approve external wording |
| Anti-coercion | 49 CFR 390.6; FMCSA coercion FAQ | Protected refusals/complaints are excluded; no adverse-action alerts for refusal to violate rules | Counsel review required before production |
| STAA retaliation | 49 U.S.C. 31105 guidance | Non-retaliation protected-event classes and dispute controls | Counsel review required |
| Truth-in-Leasing | 49 CFR Part 376 | Scorecard cannot impose hidden compensation deductions or alter lease obligations | Counsel review required |
| Cargo securement | 49 CFR 392.9 and Part 393 | Applicability-aware securement obligations/evidence; no mobile interaction while driving | Safety/counsel review required |
| Driver qualification/HOS/maintenance | Parts 391/395/396 | Qualification status independent of score; mandatory legal restrictions immediate | Safety/counsel review required |
| PSP | FMCSA PSP FAQ/account agreement | PSP is prohibited as ongoing score input; restricted pre-employment purpose only; no internal reuse/linking pipeline | Strict hard gate; provider/counsel approval for any screening use |
| MVR/DPPA | 18 U.S.C. § 2721 and state rules | Raw MVRs not stored in general performance schema; access/purpose/retention logging required | Counsel/privacy/provider approval required |
| FCRA/background screening | FTC employer guidance | No consumer-report-based adverse automation; restricted screening workflow, disclosure/authorization and adverse-action steps if applicable | Counsel/screening-provider review required |
| Illinois classification | 820 ILCS 405/212.1 and related administrative rules | Independent-contractor scoring cannot impose employment-style mandatory schedules or control; time off/unaccepted freight protected | Illinois counsel review required |
| Indiana classification | Indiana owner-operator statutes and general independent-contractor analysis | Contractor autonomy preserved; score measures accepted legal commitments only | Indiana counsel review required before relocation/production |
| Employee monitoring/privacy | Applicable federal/state privacy principles | Operational-purpose limitation, no unnecessary precise off-duty location, RBAC/RLS/access logs | Privacy counsel review required |
| Automated decision restrictions | Applicable employment/contractor automated decision laws | Composite score cannot be sole basis for termination/repossession/withholding/adverse action | Legal review before any operational use |
| Fair lending/financing use | Potential future commercial financing/fair-lending requirements | Current module is not automated credit underwriting and cannot change financing terms | Separate legal/compliance review required for any financing use |
| Data retention/deletion | Privacy and litigation requirements | Versioned retention, legal holds, restricted deletion/anonymization design required | Privacy/counsel approval required |

## Non-negotiable product rules

1. Lawful safety refusals, legally required rest, protected complaints, DataQs challenges, accounting disputes, legal claims and regulatory reports must never be penalized.
2. Unverified allegations and disputed events must not reduce numerical scores.
3. Higher revenue cannot override critical safety ceilings.
4. Composite scores cannot initiate financial penalties, repossession, termination, title denial, escrow withholding or compensation withholding.
5. PSP records cannot enter the ongoing scoring pipeline.
6. Production scorecards require independent counsel approval, privacy review, documented management authorization, shadow calibration and explicit activation.
