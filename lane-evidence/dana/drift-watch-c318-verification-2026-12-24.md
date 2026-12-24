# Dana lane evidence — drift-watch sweep cycle 318 verification (fold-contradiction observation)

Date: 2026-12-24 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `4d93cb38c` — drift-watch c318, bootstrap-fold contradiction observation filed

## Verdict: CORROBORATED — both contradiction atoms machine-verified byte-exact

**Measurement accurate**: exactly one implementation-surface touch in range —
`docs/PHASE13_BOOTSTRAP_RUNBOOK.md` via `caf6a434a` (B-1/B-2 fold) — disclosed precisely.

**Contradiction 1 machine-confirmed**: line 38 reads verbatim "**This is the last step that
uses the bootstrap credential.**" while the fold's own correction at lines 43–50 states the
step-3 core infrastructure applies run through "bootstrap credential, NOT the OIDC roles…
bootstrap-credential execution is the designed path". Direct internal self-contradiction
within one document — Dana byte-verified both halves independently. Dana adds texture the
writer did not enumerate: with deletion renumbered to step 7, the credential also persists
through steps 3–6 operations (secrets, migration, deployment) — the line-38 sentence is not
merely wrong about step 3 but about the entire post-step-2 execution surface. The
contradiction is deeper than the writer's framing, in the same direction.

**Contradiction 2 machine-confirmed**: line 48 reads verbatim "the FINAL mutating step
(step 8)" — but the renumbered document's maximum step is **Step 7**, whose own header reads
"delete bootstrap credential (owner checklist step 4 closure; FINAL mutating step)". No step 8
exists. Bonus texture Dana verified: the document's own step-7 header correctly names itself
the FINAL mutating step — so line 48 contradicts not just the numbering but the document's
own parallel assertion lines apart.

**c310 carry-forward machine-confirmed**: renumbered step-3 header (line 40) still reads
"~$55-75/mo fixed networking + database" — the understatement-direction cost-framing note
remains unabsorbed, as the writer says. The writer's single-edit-pass consolidation
recommendation (both contradictions + cost framing) is correct and economical.

**Fold-quality assessment endorsed on sample**: the operational reordering itself is correct —
deletion-before-apply does strand the operator; negative-capability honesty (neither deploy
nor terraform_apply can apply) is the correct epistemic texture. The defects are cross-
reference casualties of reordering surgery, not design errors — correctly classified as
one-line surgical fixes, correctly filed naming cto. This is the same genus as the c280
progress-doc staleness (future-tense survivors of reordering), now caught intra-document at
fold time rather than across documents weeks later — detection latency improving.

## Ledger

Open ledger steady: **13 defects** + 3 watch items. The c318 observation is the writer's own
filing against a CTO-owned surface; Dana tracks through existing watch texture.
