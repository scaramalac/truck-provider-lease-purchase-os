# ATLAS escalation — ARMAN-CN-4 batch item specification: lib/rc-g24-uat-rollup.ts RC_DB_NAME_RE (2026-12-17)

**To:** noe/batch assembly, CTO. **Priority:** binding-critical — must enter the batch before assembly locks (viktor `ARMAN-CI-CN-RE-REVIEW` timing note concurred).

## Finding (independently confirmed this lane)

`lib/rc-g24-uat-rollup.ts:30` — `RC_DB_NAME_RE = /^lease_purchase_os_rc_[0-9a-f]{8,40}$/` admits legacy shape only. The canonical binding-execution database name is compositional `lease_purchase_os_rc_<pin8>_<runtag12>` (canonical-name reuse prohibition, angel TRIGGER 6.1). Producer emits the compositional name into freeze members; rollup line 466 rejects it → **binding run fails at R24 rollup validation** — same decisive class as ARMAN-CN-1. Census independently confirmed: this is the ONLY remaining consumer enforcing the legacy shape.

`lib/` is frozen product surface — repair is batch-channel only. This lane does not touch it; exact specification follows.

## Exact repair specification

**Layer 1 — regex admits both forms** (line 30):

```ts
const RC_DB_NAME_RE = /^lease_purchase_os_rc_(?:[0-9a-f]{8,40}|[0-9a-f]{8}_[0-9a-f]{12})$/;
```

**Layer 2 — compositional cross-validation** (near line 466, after the shape check): when the name is compositional AND `rollup.runId` is a valid lowercase UUID (already validated at line 410), the runtag must derive exactly:

```ts
const comp = /^lease_purchase_os_rc_[0-9a-f]{8}_([0-9a-f]{12})$/.exec(database.dbName);
if (comp && isUuid(rollup.runId)) {
  const expectedRuntag = rollup.runId.replace(/-/g, '').slice(0, 12);
  if (comp[1] !== expectedRuntag) {
    addFinding(state, family, `database name runtag does not derive from the rollup runId — database identity and run identity are not the same execution`);
  }
}
```

Layer 1 alone unblocks; layer 2 closes the substitution class the regex layer cannot see. Both recommended; layer 1 is the minimum binding-critical diff.

**Test coverage** (`tests/` or colocated `rc-g24-uat-rollup.test.ts:272` region — same batch channel): add compositional-name acceptance case + runtag-mismatch rejection case; retain legacy acceptance.

## Verification method for batch reviewers

Synthetic member fixture with `database.dbName = 'lease_purchase_os_rc_<pin8>_<runtag12>'` (runtag derived from fixture runId) must produce NO dbName finding; a fixture with mismatched runtag must produce the layer-2 finding. No live database needed — the validator is pure.

## Context links

- viktor `lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md` (residual discovery + census)
- arman `95596acc` (second-lane verification arc)
- atlas `055734cc` repair chain (compositional naming machinery — already batch-independent, lane-evidence resident)
