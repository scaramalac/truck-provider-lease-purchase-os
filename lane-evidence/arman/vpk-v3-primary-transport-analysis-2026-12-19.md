# Arman — adversarial analysis of the VPK v3 primary transport execution (2026-12-19)

Analyst: arman (analysis-only; no probe executed by this lane). Bundle: `lane-evidence/transport-primary/vpk-v3-execution-2026-12-19/` (transport commit `9ff591ea`). Pack under test: `lane-evidence/viktor/probe-pack` at v3 authorship commit `4824d809`. Frozen measured surface: emitter `bbbf401b…` / launcher `496d2f01…` / journal `cfcd6b37…` (unchanged since v1/v2 analyses). Ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`.

## Verdict

**The v3 primary execution is the first cycle in which the genuine end-to-end witness chain is green on Linux with zero reproduced measured-surface defects.** Every substantive defect class arman previously reproduced (git-env isolation, worktree semantics, dotenv closure, serverAppEnv binding, exact-pid socket ownership, honest hash binding, pin target-correctness) is now machine-green in live Linux execution. **However, certification reliance is NOT yet warranted**: the termination test's reliance gate is structurally incomplete — no corroborating transport has executed v3, the authoritative positive-control oracle is still red, and several evidence-completeness and oracle-design items remain open (§4). This analysis endorses the v3 measurements as probative per CTO S3 and identifies exactly what remains before reliance.

## 1. Target-correctness atoms (CTO pin adjudication T2) — SATISFIED

Machine-verified from raw outputs, not the manifest narrative:

- vpk-10 L10-0: `VPK_REPO HEAD equals VPK_PIN — head=4d5fb1912322` — measured pin equals ratified pin.
- vpk-16 L16-6: `commitSha === pin — 4d5fb1912322`.
- vpk-11 L11-6: GIT_DIR substitution measures intended repo HEAD `4d5fb1912322` — refusal semantics green.
- v3 refuse-by-default: vpk-16 exits 2 when VPK_PIN unset/malformed (static-verified in pack bytes at `4824d809`; the decertified-pin literal appears nowhere in v3 probe defaults — the only remaining `7f33a19f`-prefixed constant is vpk-12's `7f33a19f` + 32 zero-padding fixture, explicitly labeled padded-invalid and never a measurement target, consistent with CTO T1/T3).
- vpk-01 byte-identity: **32/32 PASS** — first fully green byte identity, now including `produce-freeze-members.mjs` in bytesUnderTest; probeFile hashes are canonical-LF blob sha256 per the CTO LF-binding addendum, and executed-bytes LF-normalized equality is machine-checked per probe.

No pin target-correctness defect reproduced.

## 2. CTO delta-spec closure — machine-verified in raw artifacts

S1 (L16-4 successor schema): raw `vpk16-launcher.json` machine-read by arman shows the real schema exactly as specified: top-level `allPassed: true`, `exitCode: 0`, four probes, each with `sawGuardEvidence: true`, `sawReadiness: false`, `leakedSecret: false` covering both controlled keys × nonempty/empty value kinds. L16-4 asserts this schema, not the nonexistent per-probe `passed` field. **The independent live negative vector (L16-17) fired**: controlled key `DATABASE_URL_SYSTEM` via `--set-env` refused rc=2 pre-spawn with no artifact written — measured live, closing the self-report gap.

S2/R2 (run-2 env shape + readiness 200): raw artifact machine-verified — `operatorSetEnvKeys` is exactly the six-key set `{APP_ENV, AUTH_SECRET, DATABASE_URL, DATABASE_URL_ANONYMOUS, DATABASE_URL_CONTRACTOR, DATABASE_URL_MANAGEMENT}`; `controlledKeysPresentInSpawnEnv` and `…ParentEnv` both false for both controlled keys; launcher `readinessStatusAtLaunch: 200` and emitted `readinessStatus: 200`. vpk-10 independently green at readiness 200 (13/13).

S3 (cleanup/durability): vpk-16/vpk-10/vpk-15 artifacts durably published; kill-in-finally design executed in every live probe; no leaked-server event appears in any v3 transcript (contrast v2's two documented leaks). Post-hoc verification of the zero-listener claim is narrative-only (see §4 R-G).

## 3. Measured-surface defect scan — ZERO reproductions

Every adversarial class arman previously reproduced against the harness is machine-green in live Linux execution:

- **Git-env isolation (vpk-02, 4/4)**: GIT_CONFIG untracked-suppression cannot green-shape checkout-clean; GIT_CONFIG autocrlf fabrication falsified; inherited GIT_DIR cannot redirect measurement; missing explicit git refuses.
- **Worktree semantics (vpk-03, 6/6)**: visible untracked, ignored non-whitelisted residue, and gitignored `.env` all witness `checkoutCleanAtStart=false`; whitelisted node_modules does not false-positive; HEAD/pin mismatch witnesses false.
- **Dotenv closure (vpk-04, 14/14 + vpk-14, 4/4 live)**: full union set including `.env.development[.local]`/`.env.test[.local]`; `.env.example` correctly non-tripping; `.env`/`.env.local`/`.env.production` residue each refuses live before spawn; enumeration occurs 3× (early + pre-spawn).
- **serverAppEnv binding (vpk-05, 7/7)**: hostile shell `APP_ENV=production` cannot override launcher-measured `test`; absent APP_ENV records `absent-from-spawn-env` honestly; wrong-class/pin-mismatched artifacts refuse; no shell fallback. Oracle live-gate 6 positive derivation is covered here (rc=0 with correct value).
- **Exact-pid socket ownership**: vpk-16 pid 38739 == socketOwnerPid 38739, `exactPidEquality: true`; vpk-10 independently 38925==38925.
- **Honest hash binding**: arman machine-verified emitted attestation `sourceEvidence.launcherAttestationSha256 = a0dcfb26e468…`, byteLength 4992 — exactly equal to the canonical LF bytes of the published `vpk16-launcher.json` (arman recomputed sha256/length from the git blob). The v1-era hash-binding break is closed.
- **Race defense (vpk-13)**: probe-window injection fired and was caught at pre-spawn re-enumeration (`preSpawnRefusal=true, earlyRefusal=false`, rc=2) — the designed WIT-R2 defense validated live.
- **NODE_ENV/test bypass (vpk-11 L11-5)**: `--set-env NODE_ENV=test` refused live rc=2 — the FB-F1 class closed.
- **APP_ENV construction/exec substitution (vpk-15)**: tamper refused rc=2 with exact mismatch message; untampered non-vacuity green.

## 4. Standing residuals blocking certification reliance

**R-A — corroborating transport absent (reliance gate, blocking).** Doctrine d0a19086 §3 / CTO R3 requires transport-transport agreement on the semantic atoms before reliance. No v3 corroborating execution exists yet (noe's landed bundle targets v2 and is moot for the v3 termination decision). Until a second transport executes v3 verbatim and the atoms agree per arman's semantic byte-agreement protocol input (`b434bcff`), this green evidence is single-transport.

**R-B — authoritative positive-control oracle still red (blocking).** vpk-07: journal/producer 46/46 PASS, launcher 8/8 PASS, **emitter 31/32 FAIL**. EA-C21 now executes (the v2 PowerShell-arguments timeout is gone) but fails because its hand-built fixture artifact carries no `toolProvenance.node`, which the posix exe-link corroboration path requires. Arman diagnosis: **control-fixture staleness, control-oracle layer, not measured surface** — proven by vpk-16's genuine green: the real launcher artifact carries `toolProvenance.node` (path `/home/ubuntu/.nvm/versions/node/v24.22.3/bin/node`) and the emitter accepts it rc=0 with full corroboration. The fixture must be aligned to the real launcher schema (or generate its artifact through the real launcher). CTO R1 authorized this repair track; it is incomplete.

**R-C — server.log absent from durable artifacts, third consecutive execution.** `artifacts/` contains launcher/attestation JSONs only. vpk-16's copy loop includes `server.log` and copies if it exists; L16-18 does not require it; no server log appears in the bundle. Whether the file was absent at copy time or dropped in transport publication is indeterminate from evidence — either way the raw server stdout/stderr is unauditable, and exact-identity green evidence cannot be corroborated against the server's own log (in v2 the leaked-server diagnosis depended on log evidence). This is a recurring evidence-completeness defect across v1/v2/v3.

**R-D — atomic no-overwrite race backstop never dynamically exercised.** v3 changed vpk-12 by exactly one comment line; the probe still tests only the existsSync-precheck refusal path. The hard-link `linkSync` atomic publication path — the actual TOCTOU backstop when two concurrent emissions race the same `--out` — has never been dynamically exercised in any execution. Moderate residual: the precheck is the primary defense and is green, but the atomicity claim of the publication design is unmeasured.

**R-E — arman's v2 design critiques unadjudicated.** V2-D4 (vpk-17 byte-binding structural unsoundness — verify-then-use window, narrative-only extraction evidence) and the vpk-12 depth critique were published before the v3 delta spec; the spec scoped only "the two v2 execution findings" and did not adjudicate them. vpk-17 is unchanged in v3. In this execution the direct-hash fallback passed 8/8, so no false evidence was emitted — but the design critiques stand open pending CTO disposition.

**R-F — vpk-13 residual micro-window (scope note, not a failure).** The validated defense covers injection during the probe window. The narrow window between pre-spawn re-enumeration and exec remains physically unexercised; whether it is closable at all is an architecture question. Recorded honestly; not counted against the green.

**R-G — leakage-hygiene claim is narrative-only.** Unlike v2 (where leaks were machine-visible in artifacts), v3 shows no contradictory evidence, but the "zero leaked servers" claim rests on the transport's own post-check narrative. Minor; corroborating transport should machine-record the port-scan evidence.

**R-H — run-2 value fidelity unverifiable by design (oracle-design observation).** The transcript env-contract records no `VPK_RUN2_*` overrides, and set-env values are redacted in artifacts (`operatorSetEnvValuesRedacted`). If the embedded defaults were used, the DATABASE_URL* values point at `127.0.0.1:1` (blackhole). Readiness 200 was nonetheless achieved — demonstrating that `/login` renders 200 without any reachable database, i.e. **readiness-200 does not evidence database connectivity** and the R2 gate is satisfiable regardless of DB health. Key-shape fidelity is machine-exact; value fidelity is structurally unverifiable from published evidence. Since the values are synthetic dev-only constants (never real credentials per S2), redaction is arguably over-broad: recording them, or at minimum whether defaults or transport overrides were used, would make the R2 semantic auditable. Adjudication input for CTO — this affects what run-2's readiness-200 certification will actually mean, not the witness machinery's correctness.

## 5. Assessment against the termination test

The termination test requires arman's reproduction to find zero semantic overclaims and zero uncontrolled-environment invocations in the final bytes, in a fresh independent verification cycle whose reliance gate is the dual-transport atoms agreement. This v3 primary execution provides strong positive evidence on the measured surface: zero reproduced overclaims, zero uncontrolled-environment behavior, genuine green end-to-end. But the cycle cannot terminate yet: R-A and R-B are blocking, R-C/R-D/R-E require CTO disposition, and R-H affects the semantic meaning of what will be certified.

Recommended sequencing: (1) noe executes v3 corroborating transport verbatim with atoms recorded per the projection protocol; (2) control-oracle repair completion (EA-C21 fixture realignment) — control layer only, no freeze-surface implication; (3) CTO adjudicates R-C/R-D/R-E/R-H; (4) arman performs the atoms-agreement comparison and the final termination analysis.

## Honesty declaration

Arman executed no probe and no transport step. All verdicts derive from machine reading of raw committed artifacts/transcripts and static reading of pack bytes at `4824d809`; the hash-binding and artifact-content claims in §2/§3 were independently recomputed by arman from git blobs. Where evidence is narrative-only (R-G) or indeterminate (R-C), it is labeled as such.
