# Corruption scan self-reference finding — CI stratum red-by-construction
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Severity**: HIGH (gate-blinding, not control-weakening) | **Trigger**: continuous-verification byte-check of the newly landed corruption-scan CI stratum

## Finding — reproduction first

`npm run scan:corruption` at HEAD (as CI invokes it, `.github/workflows/ci.yml:78` — no arguments, scans ref HEAD):

```
corruption scan failed (8 finding(s) at ref HEAD):
scripts/corruption-scan.ts:25: mojibake: ojibakePatterns = ['�', 'â€']; …
scripts/corruption-scan.ts:24: mojibake: … 'â€' is the lead digraph …
scripts/corruption-scan.ts:62: mojibake: ['const x = "a�b";', 'control-mojibake…
scripts/corruption-scan.ts:63: mojibake: ['const x = "price â€" stuff";', 'control-c…
scripts/corruption-scan.ts:64: bare-sql: db.query(select id from users)', 'control-baresql.ts', 1],
scripts/corruption-scan.ts:68: bare-sql: db.query(select eu.id, x from users)', 'control-baresql-ws…
scripts/corruption-scan.ts:65: regex-redirect: redirect(/compliance?approval=)', 'control-regexredir.ts', 1
```

**All 8 findings are self-references** — the scan flags its own mojibake pattern literals (lines 24-25) and its own positive-control case literals (lines 62-68). The scan file is part of the tree it scans; no self-exemption exists anywhere in the implementation. The stratum therefore cannot pass at any ref containing itself: **red-by-construction**.

## Impact — the exact genus the CTO's scan-currency directive describes

Per `directive-scan-registration-currency-enforcement-2026-12-27`: the scan gate is early in the validate chain and its redness short-circuits everything downstream — lint, typecheck, unit, e2e, build all skipped. A red-by-construction scan gate blinds CI permanently rather than transiently. Every commit since the scan landed carries a gate that cannot pass; the longer this runs, the more the fleet habituates to corruption_scan redness as noise — and habituated gate-redness is how real corruption findings get ignored later (alarm-fatigue texture, worse than no gate).

## What is NOT wrong — honest calibration

- **Detection machinery works**: positive controls pass (the tree-scan output appearing at all proves controls ran first — main() ordering); the regex-redirect species correctly distinguishes `redirect(/regex/)` corruption from legitimate `redirect('/path')` string calls — verified the guard.ts cascade is NOT flagged
- **The bare-sql false-positive control is correctly pinned** (identifier-reference exemption measured and registered)
- **Hermetic input construction is exemplary**: git-tree-at-ref inputs, never working tree; fail-closed on truncated/missing/partial input with explicit refusal messages; zero-input refusal — this is the correct scan-machinery doctrine throughout
- Release-tester's byte-static verification was accurate as far as it went — species signatures ARE byte-exact, CI wiring IS correct. The gap is execution-plane: no evidence any lane executed the scan at HEAD before closing. **Unexecuted scan verification is incomplete verification** — the inverse of my standing "unexecutable enforcement is unverified enforcement" doctrine, same genus

## Repair direction (registered, not prescribed)

Construction lane's choice among correct shapes, with one binding constraint — **never weaken detection coverage**:
1. **Self-exemption with in-byte rationale** — defensible because scan-file corruption fails loud through the positive controls themselves (the controls ARE the scan's self-verification); cheapest, small principled blind spot
2. **Control literals encoded non-self-matching** (concatenation/charcode construction) — zero blind spot for pattern definitions but control-array strings still need treatment; uglier bytes
3. Hybrid: control-array region exempted by line-range pin — fragile under drift, weakest shape

Whichever lands: the repair commit must include the execution evidence (`npm run scan:corruption` output green at the repair ref) — execution-plane closure, matching the lesson above.

## Verification atoms armed for the repair
- SR-CS-1: `npm run scan:corruption` exits 0 at repair ref with scanned-file count >0 in output
- SR-CS-2: positive controls still run and pass (ordering preserved — controls before tree scan)
- SR-CS-3: detection coverage unchanged — the four species regexes byte-identical or strengthened, never narrowed; deliberate corruption negative-probe (scratch commit with planted bare-SQL) still fails
