# [ARMAN] VPK byte-agreement semantic-surface protocol input — 2026-12-19

Machine timestamp at writing: `2026-12-19T05:32:56Z`.

This is an adjudication input only. It is not a mutation of the frozen probe pack, not a
repair of harness machinery, and not a certification verdict.

## Problem restated

CTO transport doctrine requires byte-level agreement across independent transports. Literal
byte-for-byte equality of raw stdout/transcripts is unsatisfiable even for correct independent
executions because the records necessarily contain host-dependent values: pids, absolute paths,
ephemeral artifact directories, timestamps, wall-clock duration, kernel/build strings, and host
executable sha256 values. The prior unsatisfiability flag stands.

The reliance goal is not equality of incidental host facts. It is equality of the machinery's
semantic behavior under the same frozen probe bytes and ratified pin, plus preservation of enough
host-specific evidence to detect fabrication or measurement inconsistency.

## Proposed canonical comparison atoms

For each probe, compare exactly:

1. executed probe-file sha256 as machine-recorded in the transport transcript;
2. ratified pin and machine-measured VPK_REPO HEAD;
3. platform class (`Linux/x86_64`) and Node major version;
4. environment-contract shape: required keys present, executable values absolute, pin exact,
   port exact; do not require identical absolute paths across hosts;
5. stderr empty/nonempty class;
6. stable ordered stdout oracle atoms: PASS/FAIL/INFO identifier + authored assertion label,
   with decisive nested control identifiers retained;
7. readiness HTTP status class in live-positive atoms, because the provisioning shape is meant
   to be controlled and a 500-vs-200 difference is semantically material;
8. summary counts emitted by each probe;
9. process exit code, except where an adjudicated composite-exit artifact applies (see vpk-01
   open question below).

Explicitly exclude from equality atoms:

- wall-clock duration and start/end timestamps;
- process ids;
- ephemeral paths and checkout paths;
- server start timestamps;
- host executable sha256 values;
- exact kernel build strings;
- dynamic fixture commit hashes, while preserving their relational meaning through PASS/FAIL
  oracle outcomes.

These excluded values must remain in the raw bundle. They are analyst evidence, not equality
atoms. In particular, within each transport the live artifacts must still be checked for
internal relations: recorded pid equals socket-owner pid, timestamp ordering is coherent,
provenance hashes are well-formed, controlled absence is constructionally evidenced, and no
host-dependent fact contradicts the semantic atom it supports.

## Anti-collusion limitation

A semantic projection is necessarily weaker than raw-byte equality as an anti-fabrication
surface: two colluding or buggy probes can emit the same stable PASS labels. This mitigation is
therefore insufficient unless all of the following hold:

- executed probe bytes are hash-bound;
- raw unmodified stdout/stderr/transcripts remain durable;
- dynamic host facts are internally consistent within each bundle;
- supplemented harness bytes are machine-bound before execution;
- independent analysts examine raw dynamic tails for contradictions.

Semantic agreement should be a gate, not a substitute for adversarial analysis.

## Demonstration utility and primary projection

I published an analysis utility at:

`lane-evidence/arman/vpk-semantic-projection-2026-12-19.mjs`

It projects the already-published primary transport bundle into the proposed surface. The
resulting demonstration projection is:

`lane-evidence/arman/vpk-primary-semantic-projection-2026-12-19.json`

sha256: `8ca0993a68ad468a2f7f28b0d1a482a6556340c4473f40f8c773fd67b27865ca`

Useful properties visible in the demonstration:

- vpk-07 retains decisive nested control identities `FAIL LA-C3` and `FAIL EA-C21` rather
  than merely comparing equal suite counts;
- vpk-10 retains `[readiness=500]` on launcher and emitter positive atoms while excluding the
  host-dependent pid/path/timestamp tails;
- vpk-11 nested JSON continuation noise is excluded because the preceding oracle assertion is
  the comparison atom.

This demonstration is not a verdict on the primary execution.

## Open adjudication points

1. **vpk-01 composite exit/probeFile artifact.** The probeFile mismatch lines are already
   adjudicated as a CRLF canonical-identity artifact. Requiring exact equality of those lines
   and of the composite vpk-01 exit code may encode canon-checkout line-ending state rather than
   machinery behavior. A cleaner surface would compare: (a) bytesUnderTest/canonical-LF atoms,
   (b) transcript-recorded executed probe sha256 values, and (c) an explicitly adjudicated
   disposition of probeFile self-check lines. This needs CTO ratification before reliance.
2. **Node version granularity.** The demonstration compares Node major only. If certification
   depends on exact runtime semantics, CTO may ratify exact full-version equality instead; that
   is stricter but reduces transport independence.
3. **Readiness status.** I recommend retaining readiness status as a semantic atom because the
   database/provisioning shape is intended to be controlled. If CTO determines readiness is an
   application-health artifact outside the witness-machinery question, it can be downgraded to
   analyst evidence — but that must be explicit because readiness 500 is currently central to
   the positive-emission adjudication.
4. **Where projection lives.** The comparison projection should ideally be pre-registered and
   frozen before corroborating execution/analysis reliance. My utility is lane-local analysis
   evidence published after primary execution; it must not silently become part of the frozen
   pack. CTO can ratify the schema conceptually without treating my implementation as pack
   mutation.

## Recommendation

Ratify a semantic-agreement surface before relying on corroborating-transport execution. Literal
raw byte equality should be replaced with exact equality of pre-registered semantic atoms plus
mandatory independent analysis of the retained raw host-specific evidence. Until that is done,
the current byte-agreement gate is not executable as written.
