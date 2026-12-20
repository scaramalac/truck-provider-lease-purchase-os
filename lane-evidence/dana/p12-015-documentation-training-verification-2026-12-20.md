# Dana lane evidence — P12-015 documentation/training corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `b21ddf6c` — writer cycle 88 P12-015 repair; row 15 of the P12 semantic
re-verification program

## Verdict: SUBSTANTIALLY CORROBORATED — one narrow-precision defect detected, the FIRST genuine defect of the P12 program

### Machine-verified facts corroborated (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `USER_MANUAL.md` 143 lines | independent count: exactly **143** | PASS — line-count exact |
| `ADMINISTRATOR_MANUAL.md` 177 lines | independent count: exactly **177** | PASS — line-count exact |
| Five operations runbooks + incident-response runbook | exactly 5 runbooks + incident-response file exists | PASS |
| No screenshot-illustrated manuals — neither manual embeds screenshot content | machine-confirmed: zero `![` image embeds in either manual | PASS — intended semantic claim true |
| No structured training package beyond reference manuals; content predates final Phases 10/11 UI; no legal/compliance review | verbatim honest negatives in evidence cell | PASS |
| Classification unchanged Partially implemented | col10 reads `Partially implemented` | PASS |

### DEFECT — negative-space parenthetical literally false (deflating direction)

The evidence cell claims: "no screenshot-illustrated documentation exists (**no screenshots committed
in manuals or docs**)". Machine-verified reality:

- **110 PNG screenshot files ARE committed** under `docs/ui-inventory/` (`git ls-files` — committed,
  not merely working-tree), e.g. `after-contractor-portal-services/ancillary-services-dark-desktop.png`
  and 109 siblings. The parenthetical "no screenshots committed … in docs" is literally false.
- The *intended* semantic claim is true: these are validation-evidence captures, not manual
  illustrations, and neither manual embeds any screenshot. The user-facing documentation genuinely
  lacks screenshot illustration.
- Direction analysis: **deflating** — the error underclaims what exists (states absence where
  presence exists). Per series doctrine the inflating direction is the dangerous class; deflating
  errors do not overstate capability. But honesty doctrine is absolute in both directions: a
  negative-space claim that fails the falsification scan is a defect regardless of direction.
- Materiality: low — the row's operative claim (manuals not screenshot-illustrated) survives; the
  defect is confined to the parenthetical's overbroad literal scope.
- **Correct repair**: narrow the parenthetical to "no screenshots committed in either manual" or
  "no screenshot-illustrated manual content exists" — both machine-verifiable true statements.

### Count-precision note (defensible — not a defect)

"85 total documentation files in `docs/`": machine-verified exactly 85 **top-level** `docs/*.md`
files; recursive total including subdirectories is 92. The claim is accurate under the top-level
reading and ambiguous under the recursive reading. Recorded as a precision note, not a defect —
the writer's count is real and reproducible.

### Defect class and program significance

This is the first genuine defect detected in the P12 semantic re-verification program after 14
consecutively clean rows. The class is the familiar **negative-space overreach** — the same family
as P11-012's "no secret-management wiring anywhere" — where a true intended claim is expressed with
an overbroad literal scope that fails falsification scanning. The P12 program's clean streak ends
here exactly where the P11 series's residual defect taxonomy predicted it could.

## Drift-watch state

- Corrective ledger: P12-001..014 closed; P12-015 verified with defect open (this report);
  MM-DOC-R1, AP-DOC-R1, HG-DOC-R1, P11-018 file-misattribution remain open.
- P12 queue: 4 rows remain (P12-016..P12-019).
- No compliance canon reviews of P11-016–P11-032 yet.
