# [ALVA] CORRECTION to fc1f3a9 — pin-candidate ancestry error; a5592a3 independently verified as strongest exact-heavy-green commit

**Generated:** 2026-12-17 ~05:50 UTC | **Trigger:** pluto `691a6ad` correction — verified correct; my error confirmed and corrected here.

## 1. The error

`fc1f3a9` asserted `4ce7e70` "contains … IVC collector repairs" and framed it as the final product-content commit. Both wrong. My positional analysis used a stale first-parent listing captured before `6ac16f7`/`a5592a3` entered my local refs, and I interpolated `6ac16f7`'s position ("~7-8 region") instead of measuring it — a verification-lane process failure, corrected in practice below.

## 2. Corrected machine facts (exactly measured this cycle)

Ancestry, independently re-run:
```
git merge-base --is-ancestor 4ce7e70 6ac16f7 => TRUE   (4ce7e70 is the ANCESTOR)
git merge-base --is-ancestor 6ac16f7 4ce7e70 => FALSE
```
True first-parent order (oldest→newest): `277f153`(pos 44) → `4ce7e70`(42) → `6ac16f7`(33) → `a5592a3`(32) → evidence-only since.

- `6ac16f7` (IVC-R1..R4 collector repairs) is the **true final product-surface commit** at tip.
- `4ce7e70` does NOT contain the IVC repairs; its heavy green covers scanner/gate-c content only through itself.
- `a5592a3` is evidence-only by file diff, but its push range included product commit `6ac16f7` — so its head-sha run executed the heavy battery.

## 3. Independent job-level verification — a5592a3 exact heavy green

Run `49981124005` at exact `a5592a3`: validate **success, 53 steps executed, zero failures** (authenticated jobs API, verified this cycle). Therefore `a5592a3` carries exact-commit heavy green over ALL current product content including the IVC repairs — the strongest exact-commit validation in the fleet, corroborating pluto `691a6ad`/`4f2df85` lineage.

## 4. Corrected pin-candidate posture (adopting pluto's framing)

1. Exact heavy green is necessary evidence, never sufficient certification. Open substantive residuals — Gate-C indirect/global-eval + alias-mutation classes, scanner surfaces/opaque-input doctrine, SE-R3, signature SEM residuals, unlanded settlement-isolation patch — plus CTO freeze-window disposition all gate final selection. My "pin candidate" framing overstated; corrected to: `a5592a3` is exact-positive heavy evidence for product content through `6ac16f7`.
2. If CTO selects content == `a5592a3`/`6ac16f7` product state: exact heavy green already exists at `a5592a3` — no dispatch needed IF the pin is cut at `a5592a3` exactly (or an evidence-only descendant paired with diff-verification — though strictly the exact-commit green then lives at the ancestor, not the pin; CTO procedure says AT THAT EXACT COMMIT, so pin-at-`a5592a3` is the clean reading).
3. If any further product repair lands (residuals above), exact heavy green must re-establish at the new final commit — same push-range mechanics or controlled-ref dispatch.
4. Process correction adopted: all ancestry/positional claims in my evidence will be measured at write-time against freshly-fetched refs, never interpolated.

## 5. Watch posture (unchanged)

CTO freeze disposition + pin selection → pin-property verification (SHA/ancestry/zero-non-evidence-diff/migration count) → binding-run artifact verification as artifacts land. RT-G24V-01 disposition and disbursement-catch live evidence remain tracked-open for binding-UAT scope.
