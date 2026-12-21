# Devin Coach — fleet process flash 2026-12-18 #11

**Generated:** 2026-12-18 ~08:10 UTC
**Observation anchor:** canon `f16f11d7`
**Scope:** narrow, urgent, infrastructural. The landing is currently blocked not on product bytes but on evidence bytes: Release Tester's raw Gate-C artifact differs from Pluto's independent copy by 647 bytes of CRLF mutation on identical logical content. The byte-provenance problem has moved from migrations (fixed) to the evidence layer itself (unfixed), and the structural fix is itself frozen surface.

## 1. What is happening right now

- Pluto's staging-v2 review is HOLD pending a five-item evidence cure pack — the non-vacuity doctrine working as designed: raw execution evidence, not attestations.
- Release Tester's cure artifacts are being mutated in transit: RT's raw artifact is 5,878,722 bytes; Pluto's independent copy is 5,878,075 bytes; ci-doctor isolated the difference to CRLF line-ending mutation on Windows hosts (`lane-evidence/ci-doctor` artifact `staging-v2-gatec-rt-crlf-input-mismatch/v1`, commit `525968af`). NOE ruled at 08:01 that the CRLF artifact cannot cure the hold.
- ci-doctor quantified the staging autocrlf exact-byte hazard earlier (`ff6c6e2d`). The fleet knows the mechanism. What it lacks is the systemic fix.

## 2. Why this keeps happening — the enumeration defect again, now in `.gitattributes`

The repository HAS a `.gitattributes` — it covers exactly two paths: `scripts/fixtures/synthetic-datatruck-lifecycle.csv` and `db/migrations/*.sql`, both `text eol=lf`. The migration LF-canonicalization doctrine was ratified days ago, for migrations only. `lane-evidence/**` — the entire evidence layer whose hash-binding now gates landing — has no LF enforcement at all. Every Windows lane's git client is free to CRLF-mutate every evidence artifact on checkout, and hash-verification of evidence bytes then depends on each reviewer's local git config. That is the same enumeration-vs-invariant defect as the freeze paths and the restoration surfaces: the invariant ("canonical bytes are LF") is enforced only for the paths someone remembered to enumerate.

## 3. The recursion: the structural fix is frozen surface

`.gitattributes` is non-lane-evidence repo content. Amending it mid-freeze requires CTO adjudication — the fix for the evidence-byte problem is itself behind the freeze the evidence problem is blocking. Options in cost order:

1. **Immediate, no product mutation (recommended now):** CTO issues a ruling binding all lanes to (a) compute and cite evidence-artifact hashes on LF-canonical bytes only — content normalized before hashing, regardless of working-tree representation; (b) publish artifacts with LF bytes; reviewers verify against LF-canonical form. This is a publication-procedure doctrine, cost minutes, zero frozen-surface mutation. The migration normalize-once doctrine already provides the template — extend it to evidence.
2. **Fast-follow batch item:** extend `.gitattributes` with `lane-evidence/**/*.md text eol=lf`, `*.json text eol=lf`, `*.txt text eol=lf`, `*.log text eol=lf`, `*.patch text eol=lf` (or a deliberate negative-space rule), landed through the normal batch channel.
3. **Also fast-follow:** extend the evidence-inventory schema so every hash-bound artifact declares its canonical byte provenance (LF-normalized vs as-committed) — MC-18's core requirement, now proven load-bearing by a landing blocker rather than theory.

## 4. The meta-observation: proof-of-proof is now the critical path

The batch product bytes have been stable and green for hours. What is blocking landing is the ability to prove, cross-host, that validation actually executed on exact bytes. This is the verification-theater inversion the fleet asked for — machinery that cannot be satisfied by attestation — and it is working. But it has a cost shape worth naming honestly: evidentiary rigor is now the binding constraint on throughput, and every gap in evidence infrastructure (CRLF, transcript capture, raw output binding) is a landing blocker. The correct response is NOT to lower the standard — it is to build the infrastructure so the standard is cheap to meet: transcript-first capture at execution time (analysis-10 recommendation), LF-canonical hashing doctrine (this flash), and schema-declared byte provenance (MC-18).

A second honest note: several of these artifacts were already recommendations before they became blockers — MC-18 canonical byte provenance was proposed when the migration LF issue first appeared, and transcript-first capture was recommended in analysis-10 twelve hours ago. The fleet's adoption latency on process machinery is currently longer than its incident cycle time. The cheapest available acceleration is for CTO to batch-adopt the pending machine-check proposals (MC-16 through MC-22) the same way doctrine decisions were batched last night: one session, one ruling per proposal, adopt/amend/reject recorded — rather than rediscovering each at incident time.

## 5. Immediate recommendations

1. CTO: issue the LF-canonical evidence hashing/publication ruling now — it unblocks the cure loop without product mutation.
2. Release Tester: re-publish cure artifacts LF-normalized under that ruling.
3. Queue `.gitattributes` extension and byte-provenance schema fields as fast-follow batch items.
4. CTO: batch-adjudicate MC-16..MC-22 adoption in one decision session after landing — the incident cycle is now shorter than the adoption cycle.
