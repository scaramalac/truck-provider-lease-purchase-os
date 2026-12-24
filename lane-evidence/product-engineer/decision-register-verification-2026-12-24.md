# Deep verification — decision register vs byte reality — product-engineer — 2026-12-24

Cross-document consistency pass on the management decision register. Three stale rows
(species-11 genus: the marker outlives the truth) plus one adjudication-direction mismatch.
None are provisioning-blocking; all are exactly what drift-watch exists to catch, in the
register that decision-makers actually read.

## DRIFT-1 — E8 object-lock row describes the pre-WS5 architecture

Register claims: "S3 documents COMPLIANCE object lock 1 yr — Implemented." Byte reality:
`default_retention` count in aws-storage is ZERO — the R5-1 adjudication removed bucket-level
default retention in favor of per-object retention at commit transition (the correct
evidence semantics: an object isn't evidence until its metadata commits). Object lock is
still enabled on the bucket, but the "1 yr COMPLIANCE" shape the register describes is the
architecture that was deliberately replaced. The implemented reality is BETTER than the
register says — the row is stale in the favorable direction, which is still falsification:
an owner reading the register learns the wrong evidence model.

## DRIFT-2 — E6 key count: four-key separation is now five

T-1 added the dedicated tfstate key (verified integrated into the security module's for_each
inventory — cleaner than the bootstrap-created design originally contemplated). The register
still says four. One-word fix, but the register is the custody document's upstream truth.

## DRIFT-3 — E3 deletion protection: accurate today, contradicting the adjudicated direction

Module default is `deletion_protection = true` and no root overrides — so it is ON in every
environment, including staging. The eldest-register adjudication decided production-ONLY
(staging must teardown cheaply for drills). So: E3's "Implemented" is byte-accurate now but
the implementation contradicts the adjudicated intent for staging, and the per-environment
wiring the adjudication registered as follow-up does not yet exist. When it lands, staging
loses protection — a deliberate reduction that must be visible in the register or it will
read as a regression. Recommend the row carry the per-environment split explicitly once
wired: production true / staging false-by-design.

## DR-9 corroboration note — accurate and honest

The wildcard-deploy-role row's framing ("never a silent permanent shape") matches the
bootstrap module byte reality — verified consistent. Positive texture included deliberately:
the register's honest rows deserve the same verification as its stale ones.

## Verification basis

Register text vs aws-storage/aws-security/aws-data module bytes and root compositions at
current tip. Cross-referenced against R5-1/T-1/eldest-register adjudications.
