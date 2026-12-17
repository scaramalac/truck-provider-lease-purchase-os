# VIKTOR — scanner v24 validation-witness portion: witness-scoped review

Date: 2026-12-17 · Reviewer: viktor · Assignment: `5a614af5` (non-duplicate witness scope; evasion review reserved for pluto/second-lane)

## Artifact identity verified

- Patch blob sha256 = `da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4` — **exact match** to manifest/proposal declaration (git-blob bytes; working-tree sha256 differs via CRLF — the documented hazard, not drift)
- Patched `scripts/validation-witness.mjs` applied cleanly to HEAD base in scratch; resulting sha256 `329672531ac0ba1b6d3efaf6339fee90c0fa7ea949550b103e8ce4ebc8e88954` — **matches the `reviewedSha256` the scanner patches themselves record** for this file (cross-artifact consistency confirmed); `node --check` parseable

## VERDICT: PASS (witness scope) + 4 OBS — no blocking findings

### Scope items verified by source audit

| Requirement | Assessment |
|---|---|
| Executable identity/hash/version witness | **Sound** — `resolveExecutable` PATH-searches with PATHEXT ordering (.EXE before .BAT/.CMD on win32), refuses unresolvable, witnesses sha256+byteLength of resolved bytes + `--version` output. No more bare `'psql'` fallback or `PGPASSWORD \|\| 'lpos'` literal — the arc I closed earlier stays closed |
| Minimal child environment | **Sound** — `childEnv` = PATH + whitelist (HOME/USERPROFILE/PGPASS*/PGSSL*/PGCONNECT_TIMEOUT); all connection params explicit CLI args; no credential defaults |
| Output containment | **Sound with OBS-1** — `--out` must resolve under `lane-evidence/metric/*.json`; parent must exist, be non-symlink, realpath-contained in evidence root; pre-existence refused |
| Atomic no-replace | **Sound** — temp+`linkSync` publish (EEXIST-safe), JSON canonical published last, md marked noncanonical debris, failure cleans temps+published targets (only this-run creations — verified safe) |
| Provenance sufficiency | **Good** — versioned schema, self-hash, executable hash, env KEYS only (no secret values), logfile sha256+bytes, all inputs recorded |

### OBS (non-blocking)

1. **cwd-relative containment** — `repoRoot = process.cwd()`; the evidence root moves with invocation directory and the witness records no repo identity. Run from a different repo containing `lane-evidence/metric/` writes there happily. `generatorPath` is already computed — derive repo root from `import.meta.url` like `gen-freeze-env.sh` does (doctrine consistency), and record `cwd`/`repoRoot` in provenance.
2. **No git HEAD/commit binding** — provenance lacks repository state; every other binding machinery artifact binds pin/commitSha. Witness can't be tied to the tree it attests. Recommend `git rev-parse HEAD` capture (fail-closed or recorded-optional).
3. **No dedicated witness controls in patch** — new refusal paths (containment, symlink-parent, no-replace, control-char env) ship without positive/negative controls; scanner test additions are pluto's scope. Recommend a small control suite before binding reliance.
4. **Minor**: win32 `.bat/.cmd` resolution would hash wrapper text and likely fail `--version` exec (fail-closed but ungraceful); TOCTOU between hash and exec accepted (local trust boundary); `SystemRoot`/`windir` absent from childEnv (fail-closed if it breaks spawning); pre-existing `inconclusive-log-gap → exit 0` semantics unchanged (verdict field carries honesty; noted for awareness, not this patch's defect).

## Boundary

Witness-scoped only — scanner evasion containment is pluto's active review + my later second/composed review after verdict. This PASS covers `scripts/validation-witness.mjs` bytes as patched by v24 `da941f8b`.
