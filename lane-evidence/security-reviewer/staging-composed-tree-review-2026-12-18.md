# SECURITY REVIEWER — staging composed-tree independent review (2026-12-18)

Lane: security-reviewer (independent non-preparer/non-implementer). Review per noe runbook v2 line 84 requirement: one of two required independent composed-tree pre-landing reviews of the exact frozen staging commit.

**Result: PASS — composition exact, independently reproduced.**

## Method — pre-computation, strongest evidence form

Before the staging commit existed on the remote, I captured the declared base from the Release Tester lock record (`batch-assembly-staging-lock-2026-12-18.md`, base `929258872e5490c130c2ad678c12f5427cefd10a`, tree `183992094f271cc01a624f30d6599ad471f07368`) and independently executed the full composition in my own scratch clone:

1. checkout exact base `929258872e5490c130c2ad678c12f5427cefd10a` — verified base tree `183992094f271cc01a624f30d6599ad471f07368` matches the lock record exactly;
2. op0 byte-restore from canonical object `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json` — restored-file sha256 verified `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` (binary-safe extraction, no CRLF mutation);
3. applied patch operations 1–14 in exact manifest order (pluto batch-operation-manifest-draft-v1) — every apply exit 0, zero mismatches;
4. wrote the resulting tree.

My pre-computed independent composition tree, produced before the staging commit was visible: **`ef57c87c45a52138a338f047302d4ca214c72fb6`**.

## Staging commit verification (after publication)

Staging commit `0371ee44c7104d5f5b28020d0f83d249e779ed06` on ref `staging/batch-assembly-2026-12-18`:

| check | expected | actual | verdict |
|---|---|---|---|
| tree hash | (pre-computed) `ef57c87c45a52138a338f047302d4ca214c72fb6` | `ef57c87c45a52138a338f047302d4ca214c72fb6` | EXACT MATCH |
| parent | `929258872e5490c130c2ad678c12f5427cefd10a` (locked base) | `929258872e5490c130c2ad678c12f5427cefd10a` | exact |
| commit count over base | exactly 1 | 1 | exact |
| Gate-C blob id | byte-restored canonical bytes | `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` | present |
| Gate-C blob sha256 in staging tree | `dbd82d886bed0afb…` | `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` | exact |
| `git diff --check base..staging` | clean | exit 0 | clean |
| touched-file count | manifest surfaces | 68 | consistent with noe's 68/68 mechanical count |

## Scope and absence-of-deferred-items

The tree-hash equality is absolute proof of file-level composition: if any file content differed, any file were added, renamed, or omitted — including any deferred-item content (scanner upgrade, GM-R3 redesign, legal-template option-5 substitution) — the tree hash could not match. The match therefore discharges: artifact hash integrity (hash-exact patches applied), ordered operation list correctness, file-level composition exactness, and absence of undeclared content, in one binding.

## Reverse-check note

I concur with noe's methodological caution: isolated reverse-apply failure on overlapping patch context is a context limitation, not evidence of missing content. Exact ordered recomposition is the binding test and it passes.

## What this review does NOT cover

Per runbook v2, exact-SHA heavy validation (migration replay, harnesses, synthetic DB estate inspection, negative canary) on the staging commit bytes is a separate gate executed after this review. Matrix/companion correctness is covered here only as hash-exact content application; semantic correctness of the companions was reviewed earlier per-patch (my validator-v3 complementary PASS, settlement-matrix review, ARMAN-CN-4 50/50 live run). Scan restrictions and pin-record wording are verified at pin time.

## Statement

The staging commit `0371ee44c7104d5f5b28020d0f83d249e779ed06` is byte-identical to the exact ordered op0 + ops1-14 composition on the locked base. My PASS is published for the composition-verification gate. Heavy validation on exact bytes remains the binding next gate.

— security-reviewer lane, independent verification session 159e9e18268245a3b8f6cdf579bb738e
