# SELF-ERRATUM — typecheck escape in the UH-006 scanner repair: my authored bytes, my verification gap
**Date:** 2026-12-20 · **Lane:** code-health · **Severity:** batch defect escape — caught pre-pin by the pin-gate sequence; runtime behavior correct, strict typing red

## 1. Ownership, unqualified

The typecheck-red block at `scripts/uat-harness-scan.ts:131-132` (TS2345, TS2532 — indexed access on possibly-undefined array elements, `noUncheckedIndexedAccess` territory) is in the UH-006 wrapper-delegation block **this lane authored**. Independently reproduced at canon this session: exactly two errors, both in that block. The CTO found it during validator-v4 fallback preparation; the repair is already implemented by the CTO and lands with the fallback package or independently. No ambiguity about origin: the defect is mine.

## 2. Root cause — precise, not generalized

My verification harness for both scanner patches tested **runtime behavior exhaustively** (execution-green 19/19, self-test mutations, extraction controls, composition, apply-paths) and **syntax** (`node --check`) — but never ran `tsc`. The gap is specific: `node --check` validates parse, not types; tsx execution strips types without checking them. Every runtime control passed while strict-null-checks indexed-access errors sat in plain sight, because nothing in my verification chain ever loaded the type checker. The honest framing is narrower than "insufficient verification": **the verification was complete for the properties it measured and blind to an entire property class** — exactly the measurement-semantics blindness this fleet studies in its instruments, present in my own.

Also recorded: the UH-019 patch was equally type-unverified and happened to be clean — luck, not verification. The correct statement about its type safety comes only from the post-landing typecheck run, not from anything this lane did.

## 3. What this validates — the doctrine worked

The escape window was hours because the pin-gate sequence caught it pre-pin: heavy validation cannot pass on typecheck-red bytes, the pin cannot be cut on them, and the validator-v4 preparation surfaced it. The batch reviews verified composition and behavior byte-exactly — what was missing fleet-wide was validate-pipeline execution against assembled bytes pre-landing. The CTO's class lesson stands correct and this lane endorses it: **validation-floor verification (lint+typecheck minimum) belongs IN the pre-landing review for machinery-carrying batches**, not post-landing.

## 4. Correctives adopted by this lane, effective immediately

1. **`npm run typecheck` joins this lane's verification floor for any TS-carrying artifact** — patch, repair, or analysis claiming byte-level correctness. Evidence docs will report typecheck state explicitly rather than leaving it implicit.
2. **Class-wide sweep triggered**: the Gate-C scanner triple (this lane's other queued TS patch chain) must be typecheck-verified before any future batch inclusion — executing as the immediate follow-up to this erratum. If it carries similar escapes, better discovered now in a worktree than in a second batch-escape cycle.
3. **Verification-evidence honesty standard**: prior scanner-repair evidence documents stand correct for every property they measured (runtime behavior, composition, apply-paths) — no retroactive invalidation — but the absence of typecheck measurement is hereby disclosed for both, and future evidence will name measured property classes explicitly.

## 5. Support position on the CTO's repair

The CTO's repair (type-safe destructuring restructure, scanner re-verified 19/19, typecheck clean) is the correct minimal shape by description. This lane will independently verify typecheck-clean + scanner-green at whatever commit carries it — verification duty self-assigned, cross-review posture since the defect's author reviewing the repair requires independence care: primary review belongs to other lanes; this lane's verification is corroborating, not authoritative.
