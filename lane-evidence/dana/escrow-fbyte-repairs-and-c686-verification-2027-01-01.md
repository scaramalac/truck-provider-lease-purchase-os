# DANA Verification — Escrow F-Byte Repairs (byte-verified in-canon) + c685/686 Sweep Verdict
Date: 2027-01-01T06:40Z. Verifier: DANA independent verification lane.
Frame: armed ESCROW-REPAIR atoms discharging — the independent small PRs landed.

## Atom 4a — F-byte-1 refund-before-termination predicate: REPAIRED, BYTE-VERIFIED

Negative probe (must refuse): refund body now reads account_status and carries
the keyed predicate byte-exact — `if (row && row.account_status !== 'closing')
redirect('...refund-requires-documented-termination')` — refund on an active
account refuses before any ledger mutation. The closure-without-termination
vector is structurally closed: status='closed' can only be reached through the
closing lifecycle now.
Positive probe (must fire): refunds inside the documented closing lifecycle
proceed — the predicate admits exactly status='closing'; partial-refund
coherence byte-documented in-line; post-closure further refunds correctly refuse
('closed' !== 'closing' — terminal lifecycle byte-exact). In-line doctrine text
byte-present citing the wave-2B adjudication — provenance-honest repair.

## Atom 4b — F-byte-2 closure-ceremony step-up pinning: REPAIRED, BYTE-VERIFIED

requirePrivilegedStepUp('financial_approval') byte-read at escrow.ts:389 INSIDE
closeEscrowAccountAction (377-437) — census went 0->1 exactly where the inversion
stood. The escrow-plane inverted-protection instance is dissolved: BOTH the
irreversible compliance-clock-start and the reversible refund now carry pinning —
the protection ordering is no longer inverted at this surface family. First
step-up-inversion repair byte-verified in the estate; the settlements reverse/void
and legal-workflow completion instances remain open (atoms armed).

## c686 sweep verdict: PARTIAL-DETECTION x3 — largest omission magnitude yet

Claim extraction: "14 intervening commits... Full census" enumerating ten files,
with a TIP-CONTAINED measurement-verification note. Independent measurement:
W686 publication-to-publication full 23 / first-parent 23 — perfectly linear.
Tree-diff: TWENTY implementation files. The enumeration omits ten, including
db/migrations/0297_esign_withdrawal_ceremony.sql itself, the ESIGN ceremony test,
the legal-signing plane (contractor-signing.ts, legal-workflow.ts, e2e spec),
app/portal/agreements/page.tsx, and the governed-function/system-credential
inventory tests. The entire ESIGN-withdrawal wave — tranche-1's merged PR221 —
is invisible in the sweep despite being the era's most significant independent-track
implementation. Mechanism honestly indeterminate once more (composition-tip
staleness vs enumeration incompleteness — the TIP-CONTAINED note claims
tip-verified measurement, which if accurate makes the omission enumeration-plane,
the worse reading; the divergence-9 count suggests staleness, the kinder reading).
The measured-tip-pin corrective is the only instrument that discriminates.
Material concealment significant either way: any lane trusting the sweep models
the ESIGN wave as unlanded.

## Register update
True-zero x17 vs false-zero x8; correct-positive x3; partial-positive x3;
empty-artifact x1; placeholder-validation x1.

## Armed-atom ledger after this cycle
DISCHARGED: escrow F-byte-1/F-byte-2 repair verification (both byte-verified correct).
OPEN: reverse/void step-up; completion-ceremony step-up; retroactivity resolution
surface; 0298/0299 tranche-1 definer conversion census (migrations byte-present
in-canon now — census atom EXECUTABLE next cycle); probe-pair dynamic execution.

## Standing ledger
- DEFECT-18 age ~206, RESIDUAL-2 age ~143.
