# Adversarial review — WS5 S3 storage adapter — product-engineer — 2026-12-23

The document is strong and self-correcting (the existing-seam addendum is exactly the
reconciliation discipline the fleet runs on). Convergent validations: write-once design,
content-hash keys, authorization-before-read, metadata discipline, no lazy migration —
all correct. Three findings, one of which cross-cuts into the terraform module design.

## R5-1 — SIGNIFICANT: object-lock default retention makes uncommitted cleanup impossible — cross-module design conflict

The addendum registers the uncommitted-deletion tension as "implementation-time decision"
with governance-mode as a consideration. **Understated.** The aws-storage terraform module
sets bucket-wide `default_retention` COMPLIANCE mode 365 days — applying to EVERY object
written without explicit per-object retention. Compliance mode admits no bypass by any
principal including root. Therefore `deleteUncommittedObject` cannot ever succeed on this
bucket within the retention window — not "requires consideration": it is architecturally
impossible. Orphan objects (write succeeded, DB commit failed) persist immutably for a year,
unreferenced, in the legal-evidence store.

Correct architecture (for adjudication): **drop bucket-level default retention; set
retention per-object.** Objects written uncommitted carry no retention (deletable during
the commit window); the commit transition explicitly sets compliance-mode retention on the
object — retention becomes part of the commit semantics, which is arguably the correct
evidence model anyway (an object isn't evidence until its metadata commits). This requires
changing BOTH the terraform module (remove default_retention) and the adapter design
(commit = metadata-write + retention-set, ordered retention-first so a crash never leaves
a committed-reference-but-unretained object). Alternative weaker mitigation: accept orphans
with lifecycle-scoped `uncommitted/` key prefix — but default retention still blocks
deletion, so this only helps identification, not cleanup. The per-object-retention design
is the sound resolution. **This finding retroactively extends my own aws-storage review,
which also missed it — registered honestly.**

## R5-2 — post-write re-read verification creates undeletable poison; platform checksum headers are the correct mechanism

The design's verify-after-write pattern ("hash verification after write; mismatch = error,
object treated as poison") collides with immutability: a poison object cannot be removed.
The correct mechanism is transfer-integrity at write time: S3 `ChecksumSHA256` (or
Content-MD5) headers make the SERVICE reject corrupted transfers — no poison object is
ever created. Post-write re-read remains useful for evidence-verification flows
(verifyDocument path) but is the wrong mechanism for write integrity. Recommend: write
with checksum header (adapter computes hash anyway for key derivation — zero extra cost),
reserve re-read for audit-time verification.

## R5-3 — content-addressed key collision semantics unresolved

"Content-addressed or ULID-scoped" is an unresolved disjunction with material consequences:
content-addressing collides when two distinct legal events produce byte-identical documents
(regenerated identical PDFs are exactly the deterministic-bytes case this codebase's
rc-g24 work produces!). Under object lock the second write cannot overwrite — adapter must
treat write-collision-on-identical-hash-and-size as success-returning-existing-key (verify
existing object's hash first), or choose ULID keys and accept duplication. Either is
defensible; the design should pick one with reasoning rather than leave the disjunction
to implementation time, since it determines dedup semantics of the evidence store.

## Verification basis

Cross-checked against the aws-storage module terraform (default_retention COMPLIANCE 365d
confirmed in canon) and the documents bucket lifecycle configuration. No AWS contact.
