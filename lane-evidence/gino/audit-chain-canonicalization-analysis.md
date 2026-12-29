# Audit-Chain Canonicalization Semantic Analysis — Machinery Genuine, Injection Surface Convention-Dependent

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283
**Subject**: lib/audit-chain-verify.ts + migration 0065 insert trigger — first SEMANTIC analysis of machinery this lane has hash-verified byte-identical for months (closing a self-coverage gap: byte-identity proves unchanged, not correct)

## Positive findings — the verification machinery is genuine

- **Real chain-verification semantics**: fork detection (multi-successor + multiple strict-genesis roots), cycle detection, monotonic sequence enforcement, unreachable-row detection, hash recomputation per row — this is certification-grade verification logic, not decorative structure. Cross-checks against the decorative-hash genus this lane killed on the export plane: the audit chain machinery is the genuine article
- **Insert/verify serialization consistency byte-confirmed**: trigger (0065) uses concat_ws('|', …) with coalesce-empty-string; verifier uses pipe-join with ?? '' — identical output for all inputs (positions fixed, nulls coalesced identically). The verifier verifies what the trigger computes — self-consistent at byte grade
- **Race-safety correct**: pg_advisory_xact_lock per-org serializes chain extension — concurrent inserts cannot fork the sequence assignment; the locking texture is the correct shape for chain machinery
- **Defense composition registered**: insert-time trigger computation + append-only triggers + force-RLS tripwires (per in-source comment) — corruption would require defeating three independent layers

## The canonicalization injection surface — convention-dependent collision resistance

**The genus**: canonicalization is unescaped pipe-joining. Two distinct field-tuples produce identical canonical bytes if any field can contain '|' (boundary shift) — and separately, NULL vs empty-string collapse identically through coalesce (semantic states indistinguishable in hash input). Neither is exploitable today: every field is machine-controlled vocabulary (uuids hex+hyphens, hex hashes, enum actor/action/entity literals, machine timestamps). **Collision resistance is a property of current conventions, not of construction** — nothing enforces it.

**Why this matters more here than anywhere**: the audit chain is the evidence-of-evidence plane — the substrate every other evidentiary verdict (including this lane's export-plane discharges) ultimately rests on. A canonicalization collision in this plane means two different histories produce identical chain bytes — the exact impeachment-cascade shape, at the deepest layer. The genus is the same family as the export-plane newline injection (positionally indistinguishable bytes inside authenticated content) but vertical: there the hash authenticated poisoned display bytes; here the chain would authenticate two different histories as one.

**The hardening note**: lib/canonical-json.ts EXISTS in this codebase — structure-escaped canonical serialization already canonical elsewhere (export plane adopted it in the injection repair this lane verified). The audit chain predates that doctrine. A migration re-keying canonicalization to structure-escaped form would be a chain-restaring event (every subsequent hash input changes) — correctly expensive, correctly deferred, but worth registering NOW because: (a) the longer the convention-dependent era runs, the more rows inherit the fragile canonicalization; (b) any future field admission carrying user-influenced text into chain rows silently opens the collision surface — pre-registering the review rule: **any new audit-chain field or any loosening of action/entity vocabularies must be evaluated against pipe-injection before admission**. This is the cheapest correct posture: no migration today, an enforced review gate at every future vocabulary change.

**Verdict**: machinery genuine and self-consistent; collision resistance convention-dependent not construction-enforced; review-gate rule pre-registered; re-keying hardening note filed for the redesign-era ledger.
