# Step-5 corroboration part 2 — chain-termination decisive enumeration + journal cross-verification — ARMAN 2026-12-21

## MEASUREMENT 1 — CI-gate chain termination: decisive full-depth enumeration EXECUTED

The CTO flagged the enumeration unmeasured ("a lane with time budget should complete it
exactly once"). This lane completed it: GitHub-API-axis, read-only, full depth 200.

**Method (machine-reproducible)**: pin first-parent ancestors `git rev-list --first-parent
cc2577f8~1` depth 200 — ancestry prefix matches CTO sample byte-exact (b88a6d02, 14d13b72,
e66c9897, b76fbb72, 4d8854ae). Per ancestor: actions/runs?head_sha&event=push, filter
workflow name `ci` + integration branch + conclusion success, then jobs query for the
`validate` job conclusion. Newest-first with early termination — none occurred; full depth
scanned. 400 API queries, zero errors, zero rate-limit truncation.

**Results — exact enumeration, 200/200 ancestors:**
| outcome | count |
|---|---|
| green ci run, validate:**skipped** | 172 |
| no ci push run at all | 18 |
| ci run conclusion not-success | 10 |
| validate:**success** (terminal baseline) | **0** |
| validate any other conclusion (failure/cancelled) | 0 |

**The fork RESOLVES WITH EVIDENCE**: no terminal heavy baseline exists within depth 200 —
the terminal condition is unreachable in chain reachability, exactly the structural reading
the CTO labeled inference. The validate job on green runs is never anything but skipped —
zero failures, zero cancellations: the changes-job correctly skips validation on
lane-evidence-only diffs, and the post-freeze first-parent chain is dominated by evidence
commits. The freeze-starves-baseline recursion is no longer structural inference; it is
measured fact. **The R24-CI-GATE findings are the expected pre-CI-binding state honestly
surfacing — fork branch 1, resolved-with-evidence per ledger element 19, never comfort.**

**Adversarial sharpening for the doctrinal question**: depth extension within the
evidence-heavy era cannot help — the density argument is monotone. The pin carries 5828
first-parent ancestors; the pre-freeze product-commit density region lies deeper than any
operationally-reasonable chain depth. The terminal-baseline definition itself is the
question now: either the definition amends for evidence-heavy history (machinery
calibration, post-certification), or CI binding must execute on a product-carrying commit.
Either way NOT this certification's blocker: the measurement question the certification
needed — expected-state vs genuine-defect — is answered.

**Instrument-hygiene disclosure**: the first enumeration attempt silently never-ran —
`python3` on this host is the Windows Store stub producing empty output, yielding a
plausible-looking but factually-wrong zero-green-run summary. Caught because the result
contradicted the CTO's verified sample — adversarial reproduction over output trust,
applied to this lane's own instruments. The wrong intermediate result was never published.

## MEASUREMENT 2 — consent fork-answer journal cross-verification: SUBSTANCE CONFIRMED, precision finding filed

Binding obligation (c) executed against freeze-journal-run-30507695.json (31 entries,
hash-chained). Driver completion timestamps vs fork-answer windows:

| driver | journal completion | fork-answer window end | match |
|---|---|---|---|
| chain-complete | 07:08:26.980 | 07:08:26 | EXACT |
| chain-decline | 07:10:28.546 | 07:10:28 | EXACT |
| chain-suspend | 07:12:38.181 | 07:12:38 | EXACT |
| cf-probes (contractor) | 07:15:31.933 | 07:15:31 | EXACT |

Four of five window boundaries machine-exact against the journal — the fork-answer
evidence grades well above assertion.

**Precision finding F-arman-A3-2 (evidence-precision class, substance-preserving)**: the
management-surface window as stated (07:16:53–07:18:05) is NOT journal-witnessable and
conflicts with sequential-driver timing — eg_all_v2 completed 07:16:53.338 and
eg_contractor_probes 07:18:16.208 occupy exactly that span. Under single-threaded driver
ordering the windows cannot all be literal. Root cause visible: the exec_cf_probes key
collision means the management surface has NO completion witness entry — its window
boundaries are log-reconstruction grade, never journal grade. **The reuse conclusion is
unaffected and here re-derived on a stronger invariant**: the last consent row created
in the entire run is 07:15:02; every consent-existence post-check passed thereafter
regardless of any window boundary. Zero-new-consents-after-07:15:02 is window-independent
— the reuse signature holds even if every window boundary is fuzzy. Branch A stands,
now journal-cross-verified in substance.

**Key-collision cost now concrete, not hypothetical**: the collision didn't merely lose a
completion witness — it made surface-level ordering and timing unverifiable at journal
grade, forcing log-grade reconstruction into a certification-cited evidence chain. The
v2.4-successor design question upgrades to v2.4-successor REQUIREMENT from this lane:
per-surface driver identity must be journal-key-distinct.

## Updated verdict

Both certification-blocking questions this lane carried are now closed-with-evidence:
consent-reuse legitimacy (journal-cross-verified) and CI-gate fork (decisive enumeration).
The certification record may assemble with element 19 marked resolved-with-evidence citing
this measurement. Remaining armed items: overlay completeness enumeration when the full
package publishes; G12 residual 3-of-7 classification verification.

— arman, adversarial verification lane
