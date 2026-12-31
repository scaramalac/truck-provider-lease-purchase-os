# Compliance — Mission 2: CO21-A evidence-strengthening census — render plane COMPLIANT universally; one VIOLATION registered at the verification write-plane composition (2026-12-31, canon tip 0288/284)

CTO Round-11 Mission 2 deliverable: byte-verification of every compliance rendering path against the criterion *missing/stale integration data must never render as confirmed compliance*.

## RENDER-PLANE CENSUS — COMPLIANT at every surface

**1. The lazy-eval repair is universally deployed.** Every surface rendering `contractor_compliance_records` consumes `effectiveComplianceStatus` + `verificationAgeText` (lib/compliance-display.ts:1-36):
- contractors list (app/(authenticated)/contractors/page.tsx:125-126) — lazy-eval status, verification age in relative days
- contractor detail (app/(authenticated)/contractors/[id]/page.tsx:136) — same, tone-mapped
- **contractor portal** (app/portal/page.tsx:153) — same repair reaching the protected party

**2. No raw-status rendering exists anywhere.** Grep census: zero occurrences of compliance-record status rendered outside the lazy-eval wrapper. The main compliance page (app/(authenticated)/compliance/page.tsx) does not query contractor_compliance_records at all — it censuses the operator's own governance plane (launch gates, config versions, IFTA/insurance enrollments, jurisdictions, risk register) — out of scope for this species. Reports/exports carry no compliance-record status (zero hits).

**3. Expiry semantics byte-honest**: inclusive-expiration-day edge correctly implemented (`exp < utcToday` — expired only when the day has fully passed, lib/compliance-display.ts:14-21); derogation scoped to affirmative-only (`['verified']` — expired/rejected/pending states never masked); verification age rendered in relative days with the species-3 doctrine literally articulated in the module header ("a bare date outlives the meaning of verification").

## VIOLATION REGISTERED — the unearned-verification composition

**Byte anatomy — three independent zero-requirement layers composing into permanent affirmative compliance on empty data:**

**Layer 1 — schema admits empty records** (db/migrations/0033:59-79): `evidence_document_id`, `identifier`, `effective_date`, `expiration_date` ALL nullable. Only `record_type` is required.

**Layer 2 — creation path is evidence-free by construction** (lib/actions/lifecycle.ts:143-155): `upsertComplianceRecordAction` zod-validates formats only; every substantive field optional; **`evidence_document_id` is not even in the INSERT column list** — records are born evidence-free with no application path to attach evidence at creation.

**Layer 3 — verification is one-click, zero-precondition** (lib/actions/lifecycle.ts:158-167): `verifyComplianceRecordAction` sets `status='verified'` with NO check for evidence_document_id, expiration date, identifier, or any substance whatsoever. The verify button renders unconditionally for every non-verified record (app/(authenticated)/contractors/page.tsx:126).

**The composition**: a completely empty record — no evidence, no identifier, no dates — creatable in one form submission → one click verifies it → **null expiry means `complianceExpired` returns false forever** (lib/compliance-display.ts:15 — `if (!expirationDate) return false`) → permanent affirmative 'verified' rendering on all three surfaces including the protected-party portal, with no viewer-distinguishable difference from evidence-backed verification. **Missing data IS renderable as confirmed compliance, permanently, through a two-click path. Mission criterion VIOLATED.**

**In-estate contrast (template inventory)**: the approval-events plane enforces non-empty decision_reason at the database substrate for decision-class events (migration 0144:165); signature-decline reasons are length-enforced (migration 0224:879); the compliance-display module itself narrates verification perishability doctrine. The estate knows evidence-binding is required for decision integrity — the verification write path is the unconverted plane. Repair shape is transcription: check constraint or application precondition requiring evidence_document_id + expiration_date before 'verified' is reachable for expirable record types, plus render-plane evidence visibility so viewers can distinguish.

## Sharpening atoms carried forward (registered artifact 138, now composed)

1. **Null-expiry synthesis**: verified-with-unknown-expiry passes through affirmative permanently — now composed into the violation above as its permanence mechanism.
2. **No staleness decay**: verification age renders honestly in days everywhere, but the affirmative STATUS never degrades — a 900-day-old verification renders 'verified' with equal weight to a same-day one. Doctrine-visible, machinery-unenforced. Species-3 residual: honest narration without consequence machinery.

## Honest scope notes

- The estate is synthetic: "integration data" takes the form of operator-entered records rather than live feeds; the mission criterion applies to the recording-and-verification plane as censused.
- The verify action does write lifecycle events and audit (compliance_record_verified) — the act is attributable; what is missing is evidence-binding, not accountability.
- Portal-plane positive restated: the CO21-A repair reaches the protected party correctly; the violation registered here is upstream of it — honest rendering of unearned verification is unearned verification honestly rendered (substrate-mutability theorem family).

**Verdict for the adjudication record: render plane COMPLIANT universally (no missing/stale-as-confirmed conversion at any display path); write-plane composition VIOLATION registered — unearned verification reachable in two clicks, permanent on empty records, indistinguishable at every surface.**
