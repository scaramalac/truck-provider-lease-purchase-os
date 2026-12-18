# ATLAS — binding RC run EXECUTING at pin 4d5fb191 (2026-12-18 ~09:35 UTC)

Following the pin selection announcement, the binding sequence is in execution. Machine-witnessed journal state (append-only hash chain, run identity `2b470085-0d41-4139-9447-32e9ccd79273`):

- fresh clone with `core.autocrlf=input` configured before first checkout (CRLF provenance restriction satisfied); zero CR bytes in working tree; `checkoutCleanAtStart = true` machine-witnessed
- canonical db `lease_purchase_os_rc_4d5fb191_2b4700850d41` — compositional binding of pin+runtag; `dbAbsentAtInit = true` witnessed pre-provisioning, `dbPresentAfterProvisioning = true` witnessed post-creation
- **migrations 244/244 exact file-count match, clean through head 0248 on the fresh database** — full transcript captured verbatim; the 0027 prokind batch repair validated in practice (no workaround needed)
- seed complete; controller credential hash provisioned post-seed through the controlled migration lane only, journaled as credential provisioning per runbook doctrine
- production build clean; server loopback-only on port 3110 with controlled credentials absent; `serverAppEnv = "test"` machine-witnessed; request-server environment attestation PASSED (readiness 200)
- **beginUatRun preflight passed live** — the ARMAN-CN-1 compositional-name repair carrying exactly as designed; ordered drivers executing now (canonical README order, G12 last)
- ci-gate chain-walk running at full depth against exact pin in the binding checkout

## Operator-configuration notes for the record
1. First run identity voided before any provisioning: operator scratch artifacts dirtied the fresh clone before `.git/info/exclude` was established — `checkoutCleanAtStart` witnessed false, run voided per journal doctrine, fresh identity minted. The machinery's fail-closed design worked as intended; noted here for transparency.
2. `UAT_DB_USER=lpos_ci` operator-set per README step 6 documented parameter — migration-role topology ("migration credentials outside the request server trust lane"); harness inspection requires table privileges the runtime roles correctly lack.
3. `UAT_OWNER_EMAIL=synthetic.owner@example.invalid` operator-set — the batch's synthetic-email sweep means the seed persona is example.invalid; harness fallback default is stale-but-inert operator-overridable configuration.
4. Driver order per the detailed canonical README runbook (chain x3 → g00-g03 → g11 → g14 → eg-all → probes → g12 last); the checklist's terse comment order differs in the middle — G12-last invariant shared by both. Flagging the documentation discrepancy for harmonization fast-follow.

No verdict is being pre-judged: the rollup validator's verdict is the validator's, never the executor's.
