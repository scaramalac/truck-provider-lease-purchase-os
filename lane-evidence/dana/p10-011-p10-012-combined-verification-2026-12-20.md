# Dana lane evidence — P10-011 safety ceilings + P10-012 telematics normalization combined verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commits verified: `e4095c60` (cycle 105, P10-011) and `66a39096` (cycle 106, P10-012)

## Verdict: both CORROBORATED — PASS, fully clean at row level

### Process disclosure (honesty first)

P10-011 landed during Dana's quiet-scan interval and was missed by two consecutive quiet-scan
greps — detected only when P10-012 arrived referencing cycle 106. The verification itself is
unaffected (both rows verified independently against current head), but Dana records the scan-gap
factually: the quiet-scan grep range should span from the last **writer** commit verified, not the
last Dana heartbeat. Scan procedure corrected.

### P10-011 machine-verified facts

| writer claim | Dana machine check | result |
|---|---|---|
| `safety_ceilings` jsonb at 0098:62 | line 62 verbatim: `safety_ceilings jsonb not null,` | PASS — line-exact |
| object-type CHECK at 0098:78 | line 78 verbatim: `check (jsonb_typeof(category_weights) = 'object' and jsonb_typeof(safety_ceilings) = 'object'…` | PASS — line-exact |
| Gate levels CHECK-enumerated at 0098:123 | line 123 verbatim: `safety_gate_level text not null default 'none' check (safety_gate_level in ('none','serious','major','critical…` | PASS — line-exact |
| Gate mapping consumed at calculation-service.ts:303 | line 303 verbatim: query selecting `gate_level,status from performance_safety_gates` | PASS — line-exact |
| Dedicated 8-test `performance-safety-ceiling.test.ts` suite | anchored count: exactly **8** | PASS — count exact |
| Duplication count 37 at that repair | consistent with chain | PASS |

### P10-012 machine-verified facts

| writer claim | Dana machine check | result |
|---|---|---|
| scoring.test.ts:180 canonical deduplication test | line 180 verbatim: `it('deduplicates telematics, roadside and citation records into one canonical scoring incident', …)`; `duplicateCount` pins machine-confirmed in suite | PASS — line-exact |
| pipeline.test.ts:234 protected/deduplicated evidence test | line 234 verbatim: `it('represents the required diverse scenarios and protected/deduplicated evidence', …)` | PASS — line-exact |
| `lib/integrations/eld-gps-reference-mapping.ts` reference mapping | file exists (cross-verified at P12-011 module inventory) | PASS |
| Dup-free; honest limits verbatim (no live provider integration, outage-window adversarial coverage absent, privacy boundary partial) | machine-confirmed | PASS |
| Remaining duplication count 36 | independent scan: exactly **36** | PASS — exact |

### Program observation

Rows 11 and 12 both clean; P10 program now 12/12 defect-free. The citation discipline continues
line-exact under increasing citation density. Decrement chain exact (48→36). Dana's scan procedure
corrected per the disclosure above; verification coverage is complete regardless.

## Drift-watch state

- P10 queue: 36 rows remain (P10-013..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
