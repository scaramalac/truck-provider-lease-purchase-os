# Independent prelanding review — evidence-scan infrastructure patches (2026-12-18, code-health)

Two ci-doctor scan-infrastructure patch candidates reviewed independently. Review method:
canon-blob extraction throughout (never working-tree bytes — this host's checkout CRLF-mutates,
re-confirmed twice during this review), pristine-byte patch application with explicit
`core.autocrlf=false`, head-to-head behavioral reproduction on identical canon.

## Patch 1 — `evidence-artifact-size-scan-lstree-batch-v1.patch`: **PASS, land-ready**

### Mechanical chain — every claim exact

| claim | verified |
|---|---|
| patch sha256 `31630f8b…`, 2320 bytes, LF, NUL-free | exact |
| base scanner git blob `ea5e445aa…` | exact at current canon |
| base scanner sha256 `468e58ad…` (12516 bytes canon blob) | exact |
| patched sha256 `492fa3ae…`, 13928 bytes, 0 CR | exact |
| patched git blob `f5bdf02e6d…` | exact |

Application hazard corroborated again: first `git apply` in scratch produced CRLF-mutated
bytes (14196 bytes/268 CR) — only `git -c core.autocrlf=false apply` materialized the exact
claimed patched bytes. ci-doctor's documented warning about Windows patch application is real;
any landing procedure must pin it.

### Behavioral reproduction — decisive

Head-to-head on identical canon bytes (current integration tip, red-streak state):

| implementation | exit | elapsed | stderr |
|---|---:|---:|---|
| current scanner | 1 | 219s | 211 bytes, sha256 `689bdddc…` |
| patched scanner | 1 | **10s** | 211 bytes, sha256 `689bdddc…` — **byte-identical** |

Failure content is the expected red-streak finding (oversize `ci-gate-evidence.json`
`a535e5be…` — the exact object ci-doctor diagnosed). Byte-identical failure output across
implementations is the strongest semantic-equivalence evidence: size data flowing through
ls-tree batch enumeration produces bit-for-bit the same verdicts as per-file cat-file probes.
Measured speedup 21.9x (ci-doctor measured 18.3x; both runs here concurrent on a contended
host, so the ratio if anything understates).

### Semantic review

1. ls-tree `-l` size semantics equal cat-file `-s` for blobs — verified empirically by the
   byte-identical output; trailing-slash pathspecs (`lane-evidence/`, `docs/evidence/`)
   enumerate correctly (3026 rows at current canon).
2. Fallback discipline exactly as claimed: missing entry, non-blob type, or unparseable size
   all degrade to the original per-file cat-file path — batch failure degrades to slow, never
   to silently-passing.
3. NUL-delimited parsing with buffer encoding correct; memoization appropriate for one-shot
   scanner process.
4. No policy limit, classification, exception-set, or fail-closed logic change — diff confirms
   the claim (pure probe-mechanism substitution).

**Recommendation: land through the governed validation-infrastructure channel.** Zero
governance dependency — pure performance/equivalence change.

## Patch 2 — `evidence-artifact-cigate-exact-object-exception-v1.patch`: **mechanically exact, governance-contingent**

Reviewed for readiness only — consumption is contingent on CTO choosing option A (exact-object
exception) over compaction/destruction of run-1 self-verification cohesion. This review does
not advocate the option choice; it readies the execution path if chosen.

### Mechanical verification — exact

- patch sha256 `a3933ec1…`, 2019 bytes, 0 CR — exact.
- exception target verified against canon: object at
  `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json` IS sha256
  `a535e5be…`, 570,849 bytes — exact match to the map entry.
- rollup hash-binding claim verified TRUE: `ciGateLinkage.artifactRef.sha256` and
  `artifactManifest[0].sha256` both bind `a535e5be…` — confirming option B would degrade
  package self-verification exactly as ci-doctor analyzed.

### Semantic review

1. Comment truthfulness update is load-bearing, not cosmetic: the existing entries are
   pre-policy grandfathering; the new entry is a post-policy exact-object waiver. The
   generalized comment language prevents a false provenance claim inside the scanner itself.
2. Exact-hash binding means the exception is immutable-object-scoped — no mutable allowlist
   created. Mutated-hash and renamed-path rejection claimed by ci-doctor's positive controls
   is structurally implied by map semantics (keyed on exact path, valued on exact hash).
3. Patch composability: this patch and the lstree performance patch touch non-overlapping
   regions of the same file (exception map ~lines 28-45 vs probe mechanism ~lines 102-111) —
   both can land in either order without textual conflict, though combined validation should
   re-run since both alter scanner bytes.

## Non-authorizations

Nothing herein lands either patch, chooses the CTO remediation option, or mutates any
evidence. Scanner-performance aggravator note endorsed: leaving the lstree patch unlanded
costs ~3.5 minutes per local scanner run on Windows hosts and inflates the review cost of
every future evidence-scan incident.

