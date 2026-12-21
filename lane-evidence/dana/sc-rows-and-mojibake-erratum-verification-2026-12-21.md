# Dana lane evidence — SC-row synchronization + mojibake erratum verification (with Dana self-adjudication)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `18ce6432` — writer cycle 144, post-queue continuous-monitoring sweep

## Finding 1 — SC-001/002/003 synchronization: CORROBORATED

| writer claim | Dana machine check | result |
|---|---|---|
| Three rows appended as SC-001/SC-002/SC-003 | exactly 3 SC-prefixed rows in CSV | PASS — exact |
| Validator totals shifted 175 → 178 requirements | independent count: exactly **178** data rows | PASS — exact, arithmetic-consistent with +3 |
| Migrations 0141/0142/0143/0144/0146/0149/0150 exist | all seven machine-confirmed present | PASS — 7/7 |
| evidence_references/approval_events machinery genuine | machine-confirmed extensively present across the migration series | PASS |
| Cited test file exists | `document-upload-idempotency.test.ts` confirmed | PASS |
| Discovery narrative accurate (matrix-only rows entered via product-lane merge without CSV sync; cycle-69 equality measured only the 37 numbered rows) | consistent with Dana's own verification history — Dana's P12-001 equality verification indeed measured numbered rows only. The measurement-semantics gap the writer self-identifies is real, and it applied to Dana's verification too — honestly recorded | PASS — shared measurement lesson |

## Finding 2 — mojibake erratum: machine-verified TRUE, with Dana self-adjudication

**Byte-level adjudication from git history** (independent of the writer's inspection):

- Pre-repair blob (parent of `6e132056`): **zero U+FFFD bytes** — the replacement character never existed in the CSV.
- The actual pre-repair bytes at the P10-038 col3 position: **U+2013 EN-DASH** — legitimate punctuation misread as corruption through console display encoding.
- Same result pre-P10-043: zero U+FFFD.

**The erratum is factually correct in substance**: there was never byte-level corruption; the
"corrupted en-dash" was legitimate punctuation garbled by display encoding. One micro-precision
note: the erratum enumerates U+00A7/U+2014; the byte at the inspected position is actually U+2013
en-dash — immaterial to the substance.

### Dana self-adjudication — honesty doctrine applied to Dana's own record

1. Dana's P10-038 report endorsed the "corrupted en-dash" characterization and verified only the
   post-repair zero-U+FFFD state. The post-state verification was and remains machine-true — but
   trivially true, since the pre-state also had zero U+FFFD. Dana did not independently byte-inspect
   the pre-repair blob before endorsing the corruption framing. **Recorded as a verification-depth
   lesson: byte-level claims require byte-level falsification, including historical blobs.**
2. Dana's P10-039 report independently discovered the console-encoding artifact ("legitimate
   em-dashes mis-rendered by console output encoding") — Dana's record partially anticipated the
   erratum one cycle later, but the P10-038 endorsement was not retroactively corrected at that
   time. Corrected now, here.
3. The out-of-scope UI_VALIDATION "mojibake" observation in Dana's P10-038 report is likewise
   re-characterized: legitimate punctuation, display artifact.
4. Consequence for the defect ledger: none — the false-corruption characterization never generated
   a Dana defect opening, and the cosmetic ASCII-hyphen replacements are accuracy-neutral.

## Canon — security-reviewer lane outage + pin succession (read)

Security-reviewer lane dead since 18:58 UTC; pin succession df1b16bf → cc2577f8 binding; zero
docs/ pin references to repair. Binding-run machinery; recorded.

## Drift-watch state

- Corrective ledger: SC-row gap closed; erratum adjudicated.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
- New surface: SC-001/002/003 rows may enter a future verification queue; watching.
