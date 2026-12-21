# PLUTO — CTO consolidated decision brief non-author review (2026-12-18)

Reviewer independence: Noe authored the CTO-facing brief; Pluto performs independent non-author review. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Evidence-only; no product, staging, assembly, landing, pin, or production action is authorized by this review.

```text
reviewed artifact: lane-evidence/noe/cto-consolidated-decision-brief-2026-12-18.md
artifact sha256: 333a40542d40fa3a517fda31c8818bf0e8c399d36a4ac28e6a6805f949a86ef0
current comparator: batch gate status corrected 2026-12-18 ~00:22 UTC and runbook v2 verification PASS 08e7419a
```

## Verdict: HOLES FOUND — generally cautious, but stale/incomplete in material CTO decision framing

The brief does **not** accidentally authorize landing or batch assembly: it opens with an explicit non-authorization boundary and preserves the owner-pause blocker. Its preview framing is also sound: it distinguishes disposable synthetic preview schema drift from product logic and does not prescribe product-code repair. However, the brief is already stale in operational references and omits two decision-critical restrictions around synthetic-estate atomicity and GM-R3 exact-corpus redesign. It should be amended before CTO use.

## Material holes

### B-1 — assembly section references superseded runbook v1

Section 5 tells the operator/CTO to use `lane-evidence/noe/batch-assembly-runbook-2026-12-17.md`. That runbook is superseded because Pluto found operational holes R-1..R-7 and Noe produced v2. Current authoritative coordination artifact is `lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md`, operationally verified by Pluto PASS at `08e7419a` — adequacy only, still no assembly authorization.

Impact: CTO could accidentally approve use of a runbook with stale validator-v2 handling, missing exact-base capture, missing staging-lock controls, and incomplete exact-SHA validation triggers.

Required tightening: replace the reference with runbook v2 and state that v1 is superseded/non-operational.

### B-2 — pin-restriction gate state is stale/incomplete

Section 3 cites Security pre-verification `19038d2e`, but current pin restriction state is draft v3 sha256 `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0`, Pluto focused verification PASS `b7a56ccc`, and Security anti-dilution check `d9999beb`. Final exact pin verification remains pin-time only.

Impact: low-to-moderate; the brief is directionally cautious but does not give CTO the current strongest restriction basis.

Required tightening: update the pin row to draft v3/current verification posture.

### B-3 — synthetic-estate atomicity is not explicit enough for CTO decision framing

Section 4 says Pluto first full PASS `82d79d9d` and Security static second verification is static-axis only, but it does not explicitly say the sweep v2 + matrix re-pin + Gate-C registry re-pin unit is **atomic only with hash-only Gate-C matching**, cannot be cherry-picked, and is red standalone because line-pinned rows shift.

Impact: material. A CTO skimming the consolidated brief could treat sweep/matrix/Gate-C artifacts as separable patch decisions or miss the composition dependency.

Required tightening: state atomic ordered composition, no cherry-picking, and final exact-tree/composed-tree review requirement explicitly in the open-gates row.

### B-4 — GM-R3 exact-corpus decision framing omits dynamic-import closure

Section 4 correctly states the choice between exact-corpus restricted redesign with finite legacy pins versus rejection/reopening, and correctly reports the independently corroborated compression of 8 nonliteral numeric use-site pins plus 2 computed write/definition pins. It omits the second mandatory redesign condition: dynamic-import cross-file resolution/closure for registered arrangement-helper targets.

Impact: material. CTO authorization based only on finite pins would under-specify the redesign and could repeat the v2 cross-file failure mode.

Required tightening: say the restricted redesign requires finite independently reviewed exact legacy pins **and** dynamic-import cross-file closure, bounded only to the exact immutable registered corpus, with any byte/occurrence/count/order drift invalidating it.

### B-5 — batch composition count/state should be aligned to authoritative runbook v2

The current gate board still says “12-patch chain + byte restore,” while authoritative preflight/runbook v2 describe **13 patch operations plus byte restore**, with validator v3 optional operation 14 only if CTO-ratified. The consolidated brief does not clarify this discrepancy.

Impact: moderate operational ambiguity; not an authorization defect by itself because section 5 requires re-preflight, but CTO should not receive inconsistent operation counts.

Required tightening: either avoid numeric shorthand or state the exact current shape: byte restore + 13 base patches; optional v3 becomes operation 14 only after CTO ratification and exact re-preflight.

## Focused checks requested

### Validator v3 complementary-axis framing

Mostly sound but should be tightened. The brief accurately says Noe first full PASS includes DB estate+canary, Security closed OBS-1 only on the static adversarial axis, mechanical preflight is green, and CTO scope/complementary-axis ruling is pending. It does not overstate this as strict dual full PASS. It should additionally state that static-only scanning remains non-certifying and exact-candidate DB estate inspection plus committed negative canary remain mandatory if validator/synthetic-estate evidence is cited.

### GM-R3 exact-corpus framing

Directionally sound but incomplete due B-4. It correctly rejects immediate v3 shape-patching and preserves v1/v2 non-certification. Add dynamic-import closure and exact immutable corpus/drift invalidation language.

### Synthetic-estate atomicity

Incomplete due B-3. The evidence status is accurate, but the atomicity constraint is not explicit enough for a CTO-facing consolidated artifact.

### Preview-environment distinction

Sound. The brief correctly identifies the issue as disposable synthetic preview DB migration-lineage drift, not product logic, and limits action to migration/reset/reseed/restart/verification on the preview host. It does not authorize product-code mutation.

## Accidental-authorization check

No wording found that directly authorizes batch assembly, staging, landing, pinning, production activation, external financial transactions, customer-data access, paid provisioning, or legal execution. The main danger is indirect: stale operational references and incomplete restriction framing could cause a later authorization to be issued on the wrong operational basis.

## Bottom line

Do not use the current consolidated brief unchanged once CTO capacity returns. Amend B-1 through B-5 first. The minimum critical edits are: reference runbook v2, state synthetic-estate atomicity, add GM-R3 dynamic-import closure, update pin draft v3 posture, and align composition count wording.
