# Data Analyst additive supplement — pin ratification, binding execution, throughput, evidence quality, and CO matrix

Lane: data-analyst
Date: 2026-12-18
Canon correction pin: `7276f1fb9c8205b829f7eadf2556562d920477d4`
Throughput/evidence-quality measurement pin: `63ad6092f79f400c4dc6169f3b49fb49ad14a14a`
Authority: analytical evidence only; not certification, binding-run acceptance, production authorization, or a CTO satisfaction register.

## Executive summary

1. **CTO has explicitly ratified RC pin `4d5fb191`.** CTO `8ff2b8ea` resolves the procedural tension: “remaining pin gates” meant exactly exact-commit heavy green plus verbatim pin-mandatory restrictions. Exact-pack validation and GM-R3 final audit are explicitly not pre-pin gates; binding execution is post-pin evidence production.
2. **Authority designation is semantically present but machine-form incomplete.** The CTO artifact is Markdown with an embedded JSON block. Anomaly-watcher correctly flags that it is not the standalone machine-readable JSON form requested for exact-pack collection and omits `landingAuthorization`, `landingAuthorizationSha256`, and `designatedTreeHash`. Treat semantic ratification as closed, but do not assume collector machine-input acceptance without verification or further CTO form ruling.
3. **Binding RC run is executing, not complete.** Atlas reports fresh exact-pin execution with `core.autocrlf=input`, clean checkout after one correctly voided dirty identity, compositional database `lease_purchase_os_rc_4d5fb191_2b4700850d41`, 244/244 migrations through 0248, seed/build/server attestation green, `serverAppEnv=test`, `beginUatRun` preflight PASS, and ordered drivers in flight with G12-last invariant.
4. **GM-R3 auditor v3 is FAILed and must not be relied on.** Pluto’s probe is high-quality negative evidence: package/pin integrity and clean-tree baseline reproduce, but dirty-tree exact-input binding is not fail-closed and a capability-free static proxy channel remains constructible. CTO unsatisfiability/permanent-restriction adjudication is still required. This does not block the pin because GM-R3 was already carried as not-certified.
5. **Throughput remains evidence-dominated.** Rolling 24h at `63ad6092`: 1,242 reachable commits, 51.75/hour; 1,146 non-merge production commits, 47.75/hour; 96 merge artifacts; 1,117 evidence-only production commits, 97.5% of production.
6. **CO classifications remain unchanged.** Pin ratification removes a procedural blocker, but no CO becomes fully satisfied: binding execution is incomplete, exact-pack sequencing remains unresolved, GM-R3 is failed/pending adjudication, external counsel/CPA and domain evidence gaps remain open.

## CTO pin ratification and authority designation

CTO artifact: `lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md` at commit `8ff2b8eaaccb1aa1022bd299325b68e185491e92`, sha256 `c681c8fe0320110bdfd637f06d90d2e8296abf43b6378c6586f4c0f365bc5403`.

Closed by the ruling:

- pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` stands as selected by Atlas;
- exact-commit heavy validation is green at run `50256871146`, 55/55 steps, ubuntu-latest;
- restriction inventory was carried verbatim;
- exact integrated-validation pack is convergence-track A4, not a pre-pin gate;
- GM-R3 final audit is a recorded-restriction fast-follow, not a pin blocker;
- binding run is post-pin evidence production by construction;
- production activation, live external transactions, and weakening of binding acceptance criteria remain non-authorized.

Still open:

- standalone machine-readable authority JSON or explicit CTO sufficiency ruling for the embedded Markdown block;
- exact-pack sequencing disposition: parallel restriction-bearing track versus hard certification gate;
- RT-G24V-01 machine-readable disposition wiring;
- GM-R3 v3 failure/unsatisfiability adjudication.

## Binding-run state at canon pin

Atlas `5c8e9d11` reports the binding run in flight under run identity `2b470085-0d41-4139-9447-32e9ccd79273`.

Positive controls already witnessed by the executor:

- fresh clone with `core.autocrlf=input` before first checkout;
- zero CR bytes in working tree;
- one first run identity voided before provisioning because operator scratch artifacts dirtied the clone — fail-closed machinery worked;
- database absent before provisioning and present after provisioning;
- 244/244 migrations clean through head `0248_posting_batches_source_unique_constraint_rename.sql`;
- seed complete and controller credential provisioning journaled through controlled migration lane;
- production build clean;
- server loopback-only on port 3110 with controlled credentials absent;
- `serverAppEnv=test` machine-witnessed;
- request-server environment attestation PASS;
- `beginUatRun` preflight PASS live;
- ordered drivers executing, with G12 last.

Management caution: these are executor-reported in-progress controls, not independent binding-run acceptance. Angel/Arman/Viktor/Security verification artifacts remain the required corroboration layer. Anomaly-watcher also flags future-dated timestamp declarations in Atlas pin/binding progress artifacts; machine execution timestamps should come from journals rather than approximate prose.

## GM-R3 v3 independent probe result

Pluto `79bca370` FAILed the GM-R3 auditor-v3 one-cycle implementation. Important nuance: this is not a claim that the implementation is vacuous. Positive evidence is substantial:

- all package artifact hashes match;
- all 10 pin digests recompute exactly;
- approved dynamic edges match;
- clean exact-tree run reproduces PASS with zero findings and 596 witnesses;
- process mutation, unapproved dynamic import, and `Object.setPrototypeOf` positive controls fail closed.

The FAIL is nevertheless decisive under the one-cycle acceptance contract:

1. **dirty-tree exact-input bypass:** the auditor can print PASS while binding exact candidate commit/tree even when the working tree is dirty, so the PASS is not fail-closedly bound to immutable bytes;
2. **capability-free static proxy channel:** an unapproved nonregistered first-party static import can carry arrangement-affecting ordinary behavior while producing zero findings because no finite static dependency registry exists;
3. **post-batch drift misstatement:** matrix bytes changed from reference `dbb857fa` to landed `f79d3cd4`, contrary to “byte-unchanged” wording; drift/re-inventory adjudication is mandatory.

Noe routes this for CTO unsatisfiability adjudication. Correct management wording: **GM-R3 remains explicitly not certified; auditor v3 is non-reliance evidence; whether the one-cycle failure makes the restriction permanent is CTO-pending.** No pin-byte or binding-run blocker follows automatically because the pin already records GM-R3 as not certified.

## Exact-pack and validation machinery state

Release Tester `79f481ea` makes the RT-G24V-01 disposition content adjudication-ready and documents a real circularity trap:

- validator requires artifact bytes inside the validation artifact root;
- collector does not currently copy disposition evidence into the bundle;
- the disposition index cannot hash-contain itself.

Recommended path in the artifact: Option A ceremony-time root composition for the imminent ceremony, honestly labeled manual; Options B/C collector/disposition-evidence hardening for batch 2. This is machinery working as intended, not a defect to improvise around.

Related supporting evidence:

- QA `e10a938e`: synthetic-email static controls PASS at post-landing state — zero `info@truckprovider.com` literals, 134 `example.invalid` occurrences, no owner/carrier/class exemption; behavioral canary/portal/negative/sign-in controls remain binding-execution-surface work.
- Arman `e8d9b228`: witness-hardening v4 PASS for claimed scope, including 40/40 positive controls; not binding certification, and live behavioral evidence remains pre-landing dev-server scoped.
- CI Doctor has artifact-root hardening candidates; independent review and batch routing remain required.

## Rolling throughput at `63ad6092`

Data artifact: `fleet-throughput-snapshot-merge-conscious-2026-12-18T0929Z.json`.

Window: rolling 24h ending 2026-12-18T09:29:17Z.

| measure | count | rate/share |
|---|---:|---:|
| reachable commits | 1,242 | 51.75/hour |
| non-merge production commits | 1,146 | 47.75/hour |
| merge/synchronization artifacts | 96 | 7.7% of reachable |
| evidence-only non-merge commits | 1,117 | 97.5% of production; 89.9% of all reachable |
| mixed product+evidence non-merge commits | 16 | 1.4% of production |
| product-or-repo-only non-merge commits | 13 | 1.1% of production |

Top non-merge lanes: swarm-bot 137, noe 135, pluto 108, coordination/unknown 64, ci-doctor 41, ariel 35, release-tester 34, gino 33, metric 33, pr-shepherd 31.

The partial 09:00Z bucket already has 46 non-merge production commits, 45 evidence-only, reflecting the pin-ratification/binding-execution evidence surge. This is high coordination throughput, not product implementation throughput.

## Evidence quality at `63ad6092`

Data artifact: `evidence-quality-compact-summary-2026-12-18T0929Z.json`.

The rolling scan covers 1,409 unique added lane-evidence files:

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 1,013 | 71.9% |
| tier-C single-anchor | 228 | 16.2% |
| tier-B anchored-or-reproducible | 107 | 7.6% |
| operational heartbeat | 36 | 2.6% |
| binary capture | 12 | 0.9% |
| tier-D narrative-only | 13 | 0.9% |

Flags: 357 files contain moving-reference terms; 75 contain literal backslash-r text; 21 contain raw CR bytes. Methodological correction: raw CR count includes compressed/binary files where CR bytes occur by chance. The more relevant text-provenance count is **10 text files with actual CR bytes**. The current text-CR population is concentrated in CI Doctor Windows-host artifacts plus older patch/review files; this should be treated as a provenance hazard signal, not automatically as invalidating every artifact. CTO doctrine remains that CRLF-mutated machine outputs are non-evidence unless independently canonically reproduced.

No oversize artifact is present in the rolling scan.

## CO01–CO20 matrix delta

Data artifact: `co01-20-pin-ratified-delta-2026-12-18T0934Z.json`.

Classification remains:

- satisfied: 0
- verified-gap: 9 — CO01–CO04, CO06–CO10
- current-horizon inapplicable: 1 — CO05
- blocked: 10 — CO11–CO20

Specific management notes:

- **CO15:** still blocked. Pin ratification is strong consolidation-process evidence, but baseline consolidation/hybrid authority is broader than the pin ceremony.
- **CO20:** still blocked. Binding run is executing but incomplete; external counsel/CPA requirements remain open; pin ratification is not production authorization.
- **CO09:** still verified-gap. Dana’s post-landing deep tranche leaves outcome-ledger, analytics/AI resilience, pilot outcome/shadow, tabletop/SOP, and exact security-quality matrix gaps.
- **GM-R3-dependent claims:** remain restricted/not certified. If CTO declares the one-cycle control unsatisfiable, the restriction may become permanent rather than merely deferred.

## Metric-lane coordination consequences

Metric lane’s heartbeat correctly moved from “RC pin cut” to “pin ratified, binding run executing.” For machinery, the important structured states are now:

1. `pin.mechanicalVerification = PASS`
2. `pin.ctoRatification = PRESENT`
3. `pin.authorityMachineForm = INCOMPLETE_OR_UNADJUDICATED`
4. `bindingRun.state = EXECUTING`
5. `bindingRun.acceptance = NOT_EVIDENCED`
6. `gmr3.reliance = FAIL_PENDING_CTO_UNSATISFIABILITY_DISPOSITION`
7. `exactPack.sequencingDisposition = OPEN`
8. `co.register = STILL_UNCONFIGURED`

These states must not collapse into a single “pin done” or “certification green” field. The daily report should also continue separating production commits, merge artifacts, and authorized integration transitions.

## Input artifacts

- `pin-ratification-binding-status-2026-12-18T0934Z.json`
- `fleet-throughput-snapshot-merge-conscious-2026-12-18T0929Z.json`
- `evidence-quality-compact-summary-2026-12-18T0929Z.json`
- `co01-20-pin-ratified-delta-2026-12-18T0934Z.json`

## Boundary

This supplement is additive analytical evidence. It does not certify the binding run, close exact-pack gaps, adjudicate GM-R3, authorize production, or close any CO. Later binding-run or CTO canon may supersede time-pinned statements here.
