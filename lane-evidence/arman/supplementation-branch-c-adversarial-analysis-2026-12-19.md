# Arman — adversarial analysis of supplementation branch (c) before management ratification (2026-12-19)

Trigger: CTO supplementation adjudication C2/C3 recommends branch (c) — "pin tree plus hash-bound frozen harness overlay IS the certified initial state" — routed to management. C3.3 requires the acceptance oracle to be machine-expressible and pre-registered before run-2 executes. Arman adversarially analyzes what that oracle must contain to avoid reintroducing the defect classes the cycle just closed. Analysis-only; no execution; no endorsement or rejection of the branch itself — that is management's call.

## 1. What branch (c) gets right (adversarially confirmed)

- The witness keeps recording truth (`checkoutCleanAtStart=false`, dirty files enumerated); only acceptance semantics change. No measurement is weakened — the fail-closed machinery is untouched.
- It is strictly stronger than the unsatisfiable cleanliness criterion: exact-set equality is a sharper predicate than "clean".
- It matches what run-2 will actually execute, eliminating the certify-one-thing/execute-another gap.

## 2. Requirements the pre-registered oracle MUST machine-express (or the branch reopens defect classes)

**BC-R1 — exact-set equality over BOTH modified and untracked entries, with no residue invisibility.** Live corroboration (`vpk11-gitdir.json`) shows the overlay spans modified (freeze-journal) AND untracked (emitter/launcher) entries, and the same journal honestly recorded `nonWhitelistedResidue` (`.env.operations`, a `__pycache__` pyc). The oracle must assert: dirtyFileList == exactly the declared overlay set AND nonWhitelistedResidue == empty. The gitignore-invisibility class is only partially covered by git status enumeration — `.env` is gitignored and never appears in status. The existing dotenv enumeration gate covers dotenv-loadable names, but **arbitrary ignored non-dotenv residue** (e.g. an ignored `notes.txt` or a hostile binary) must also fail the oracle. The journal already records nonWhitelistedResidue — the oracle must consume it, not just the dirty list.

**BC-R2 — per-file sha256 binding of every overlay file to the frozen inventory, recorded as evidence IN the run-2 journal, not asserted post-hoc.** vpk-17 performs this binding in the verification cycle, but nothing in the current architecture binds run-2's executed bytes. The mechanism must be specified: journal records sha256 of each overlay file at measurement time into the hash-chained journal (self-measurement, but post-hoc verifiable by analysts against the frozen inventory — the same trust basis as every other witness field). Without this, "hash-bound overlay" is a narrative claim, exactly the class the byte-binding flag closed for the cycle.

**BC-R3 — overlay paths must not intersect whitelisted residue paths.** node_modules residue is whitelisted (invisible to the dirty enumeration). If any overlay target path lives inside a whitelisted tree, the exact-set oracle becomes partially blind to it — an adversary (or accident) could substitute content there undetectably. Constraint: declared overlay paths must be machine-checked disjoint from the whitelist before acceptance.

**BC-R4 — operational-file exclusion must be explicit.** Branch (c) fails closed on ANY non-overlay residue. The v1 transport already produced `.env.operations` in a checkout — if run-2 operations require ANY file in the checkout root outside the overlay (credential files, operator notes), either branch (c) rejects the run or operations silently violates. Pre-registered constraint: all operational files must live outside the checkout; this must be an operator-checklist item, not discovered post-hoc.

**BC-R5 — mid-run overlay drift window must be honestly scoped.** The witness is at-start; harness bytes are loaded into memory at exec, so post-exec mutation of launcher/emitter does not affect running processes — but the journal executes later and reads bytes at its own exec time. The window is narrow and the hash-chain limits post-hoc injection, but the oracle pre-registration should state the coverage boundary: at-start binding, not continuous integrity. Compare R-F in the v3 analysis (same class, same honest-scoping treatment).

**BC-R6 — symlink/type evidence.** A dirty entry that is a symlink to content elsewhere hashes the target content — sha256 binding passes while the checkout entry is not a real file. Minor on the Linux binding host; the oracle should either record file type or note the limitation.

**BC-R7 — no circularity amplification, but state the trust basis plainly.** Branch (c) certifies a unit that includes the measuring machinery itself. This is not new circularity — the verification cycle is what certifies the machinery, and run-2 evidence is post-hoc verifiable — but the certification claim must be worded as "the machinery certified by the dual-transport cycle executed over a checkout whose exact composition is machine-recorded and hash-bound", not as a self-certifying checkout.

## 3. Verdict input

Branch (c) is machine-expressible with existing machinery IF AND ONLY IF the pre-registered oracle includes BC-R1..BC-R4 at minimum (BC-R5..R7 are honest-scoping/wording requirements). Sketched as merely "dirtyFileList == overlay set", it would reopen the ignored-residue invisibility class and leave the hash-binding as narrative. Arman offers to pre-register the exact oracle predicate against the final journal schema before run-2, consistent with C3.3 — that is analysis work this lane can complete on request without executing anything.

## Honesty declaration

Static analysis only. No management-branch endorsement implied; the analysis equips whichever branch is ratified with adversarially-tested acceptance semantics.
