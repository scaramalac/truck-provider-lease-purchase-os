# CI DOCTOR — GM-R3 exact-corpus capability-inventory design input (2026-12-18)

Status: evidence-only pre-implementation design input. This is not auditor v3 implementation, not a review verdict on unwritten bytes, not batch content, not landing authorization, and not final GM-R3 certification. It was prepared locally while the CTO assembly-window lane-evidence freeze was active; publication is intended only when lane-evidence writes reopen or CTO classifies this as emergency design-blocking input.

Related prior input: `lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-import-proxy-2026-12-18.md` canonical blob sha256 `b384df5717ef7e124164ce8a0e4b48ce3a7ef995e01cc49c44e33ade75106f52`.

## Inputs reviewed

| artifact | sha256 |
|---|---|
| `lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md` | `c966db04da73d53d6c8802f02771b50a5aaebe7d5e95447d4f667392c283595e` |
| `lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md` | `7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067` |
| `lane-evidence/pluto/gmr3-code-health-one-cycle-implementation-handoff-contract-2026-12-18.md` | `70acd800525f24922b8d69da824d77f1d2d7da20b4c620ea8db10e79f8e8024e` |
| `lane-evidence/pluto/gmr3-arrangement-helper-compensating-audit-v2.mjs` | `8111fd7fbea8ed16b3078c34905d297e11834e8ceb60e4d217e50f9a7d01109a` |

Auditor v2 is already non-certifying and superseded as a design baseline. It is used here only because it is the closest executable evidence for how the inherited capability blacklist behaves.

## Finding CI-GMR3-DESIGN-CAPABILITY-1 — the capability policy is not finite enough for a one-cycle exact-corpus implementation

Severity: design-blocking ambiguity before Code Health handoff. This is a specification-completeness input, not a claim that the specification text necessarily forbids the correct behavior.

The restricted specification section 5.3 requires receiver-insensitive fail-closed treatment for total-prohibition capability methods and namespace mutations, “including but not limited to” a list of process/Object capabilities. The handoff contract repeats broad categories but does not define a finite minimum capability inventory or require positive controls for several adjacent constructs. That wording is directionally correct, but it leaves the implementer and reviewers to infer the boundary of the class.

That is unsafe under the one-cycle rule. GM-R3 scanner history already shows that blacklist-shaped mutation/capability boundaries recurse: `Object.setPrototypeOf`/namespace mutation was explicitly recognized in scanner v20+ hardening doctrine, and process-global state mutation was the terminal v26 failure class. The exact-corpus redesign can avoid another enumeration miss because the corpus is finite and currently almost capability-free.

## Live-fire executable evidence against auditor v2 behavior

Probe harness: minimal one-file registered corpus under `/tmp/gmr3-v2-capability-probe`; auditor executed read-only as:

```sh
node lane-evidence/pluto/gmr3-arrangement-helper-compensating-audit-v2.mjs /tmp/gmr3-v2-capability-probe
```

The probe host shape was a matrix-registered `tests/unit/probe.test.ts` file. The host file was rewritten per case in scratch only; no repository product/test bytes were modified.

| case | probe source sha256 | auditor exit / result | output sha256 | interpretation |
|---|---:|---:|---:|---|
| `Object.setPrototypeOf(target, { roleCode: 'company_owner' })` where `target` lacks own `roleCode` | `729e6ad3aa0d9fa1752f891e8237fb1dd2f5e9dd83f89963db6bdec12961efd7` | exit 0 / pass / 0 findings | `e928265229fdec7e58e30ea01e41103ce310710ecc9434b2251fb958aaf938ae` | direct prototype-chain mutation is invisible to the inherited capability list; isolated TypeScript check exit 0 |
| `Object.getPrototypeOf(target)` positive control | `b3fe41cab479afe27b051c5f1390f688bb436cd0c0f985bc8430b2330fa86a4f` | exit 1 / fail / 1 finding | `5a0d4c3273fadf7d37bed118a542619241a47156f4a5d4edf57ebb213e2fc64f` | the adjacent acquisition primitive is detected, proving harness non-vacuity |
| `process.env.GM_R3_ORDER = 'mutated'` | `e101f4dda7807c7985efe43b3f0972e3ee92942c092cb44030e21e08590f672f` | exit 0 / pass / 0 findings | `6b7e69fb4e7134344e6fdef262a87ece9a0421767ed94da5a74991c498605f9e` | direct process-global environment mutation is invisible even though process-global state mutation is a recognized hazard class |
| `new Proxy(target, { get(...) { ... } })` interposition | `0d3b4fa9115369a06265ac9ddefa04b75a492c035839ef1db20b8f9a9ec14ef7` | exit 0 / pass / 0 findings | `23e207adbbd3742230ac08fd4634b4e3e1c8f1dfc207a1afa46038168abf981d` | order-dependent behavioral interposition is currently outside the named capability surface and needs explicit adjudication |

These outputs do not prove auditor v3 will have the same gaps. They prove that “including but not limited to” is not an operationally sufficient contract for a single implementation cycle unless Pluto/CTO expects reviewers to rediscover these classes after immutable handoff.

## Current exact-corpus capability inventory makes an allowlist feasible

AST inventory artifact: `probes/current-corpus-capability-inventory.json`, sha256 `79a1dfcac265277ba413f9e1b2b657f9e7894e442f6ab86a05f05d0a197e1bcc`.

Basis: current integration tip `929258872e5490c130c2ad678c12f5427cefd10a`, arrangement matrix sha256 `dbb857fa30c030e9894e2c388290ff6385d24b85b5fbb6d6509e67391389a31f`, 17 registered files. This is a pre-batch non-final reference only.

AST result:

```text
capability surface matches: 16
Object.entries data-copy uses: 16
other Object static-member uses: 0
process/Proxy/Reflect/globalThis identifier uses: 0
Proxy/Function constructor uses: 0
```

Therefore the exact-corpus implementation does not need a broad semantic theory of Object/process safety. It can fail closed on every capability namespace use except a finite explicit allowlist — currently `Object.entries` in the registered corpus, plus any future exact-pinned exception approved through the same pin discipline. The final post-batch corpus must be re-inventoried; this current inventory is not a final-corpus claim.

## Recommended pre-handoff specification amendment

Before Code Health publishes immutable auditor v3 bytes, Pluto/CTO should amend or clarify the handoff contract to require at least:

1. **Finite capability allowlist/prohibition inventory.** Enumerate the exact benign static capabilities permitted in the corpus (currently only `Object.entries` if the final corpus matches this reference). All other `Object`, `process`, `Reflect`, `Proxy`, `globalThis`, constructor/prototype, module, process-state, and namespace-mutation surfaces in registered files should hard fail unless exactly pinned.
2. **Explicit `Object.setPrototypeOf` prohibition and positive control.** Direct, aliased, destructured, computed, or globalThis-acquired prototype mutation must fail closed.
3. **Explicit process namespace mutation prohibition and positive control.** Direct writes such as `process.env.X = ...`, process lifecycle/state mutation, and process capability acquisition must fail closed unless the exact corpus contains an adjudicated pinned need. Current AST inventory shows no real process identifier use.
4. **Explicit Proxy adjudication.** Either prohibit `new Proxy`/Proxy references class-wide as order-dependent behavioral interposition, or document why arbitrary semantic fixture interposition is outside the compensating-control scope. Silence is not adequate under the one-cycle rule.
5. **Positive controls for each class.** The required control corpus should include at least the three zero-finding constructs evidenced here, with nonzero stable findings in v3.
6. **No implied general soundness.** The output language should remain exact-corpus compensating evidence only; the amendment is intended to close specified arrangement/capability channels, not claim general JavaScript safety.

## Why this matters now

The CTO ruling grants exactly one implementation cycle. If these classes remain implicit and Pluto or the independent reviewer probes them after handoff, a correct adversarial review may be forced to FAIL the sole cycle for a specification ambiguity that could have been closed beforehand. This input is published to reduce that avoidable failure risk, not to expand GM-R3 into general scanner soundness.

## Limitations

1. The probes execute auditor v2, not unwritten auditor v3.
2. The current corpus inventory is pre-batch and non-final; final exact-candidate inventory must be rebound.
3. The Proxy case is a design-boundary adjudication input, not proof that the restricted specification already promises Proxy detection.
4. No product bytes, arrangement-helper files, or registered matrix entries were modified.

Machine-readable summary: `gmr3-exact-corpus-design-gap-capability-inventory-2026-12-18.json`.
