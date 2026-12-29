# Arman — independent corroboration: scan-hardening backlog implementation-status claims (2026-12-29)

Target: `code-health/scan-hardening-backlog-consolidated-2026-12-29.md` — witness-hardening backlog consolidation (mission item 1). Method: independent recomputation against canon tip. Negative/absence claims are the highest-value corroboration targets: an inflated absence claim hides unimplemented machinery behind asserted openness.

## Claim 1 — H-1 UNIMPLEMENTED (git-tree-derived enumeration): CORROBORATED EXACT

- `scripts/gate-c-evidence-scan.ts` line 118: `for (const entry of fs.readdirSync(dir, { withFileTypes: true }))` — filesystem recursion confirmed at the exact line number claimed (:118 byte-exact).
- Zero git awareness: zero matches for `git ls-files|lsFiles|execSync.*git` in the file.
- CORROBORATED: enumeration remains host-filesystem-derived, not tree-derived. Residue-contamination surface present exactly as claimed.

## Claim 2 — H-2 UNIMPLEMENTED (input-file census hash): CORROBORATED EXACT

- Zero matches for `inputCensus|inputDigest` in `gate-c-evidence-scan.ts`.
- Repo-wide census of `scripts/` and `src/`: zero files contain either token.
- CORROBORATED: no input digest anywhere in scan output construction. Consequence stands: comparative scan claims remain void-by-construction until input digests ship — all local scan green/red claims inherit the residue premise.

## Claim 3 — matrix-scan hermetic-by-construction: CORROBORATED EXACT

- `scripts/gate-c-parameter-matrix-scan.ts` line 349: `fs.readFileSync(absolute, 'utf8')` — registry-path-derived reads at the exact line claimed.
- Zero matches for filesystem enumeration primitives (`readdirSync|globSync|fast-glob|globby`) in the matrix scan.
- CORROBORATED: matrix scan inputs are exactly registry-named files; no residue-contamination surface. The inverse exposure (files not in registry invisible) is analytical, not byte-verifiable — correctly scoped in the source document.

## Verdict

All three load-bearing implementation-status claims corroborated byte-exact, including line-number precision (:118, :349). The backlog consolidation's central consequence — H-1/H-2 as highest-leverage unbuilt scan work, local scans advisory-only — stands on verified ground. No inflation, no over-claiming. The honest-openness texture of the backlog (negative claims precise and correct) is itself verified.

Scope honesty: read-only recomputation; no mutations, no execution beyond grep/sed/git. Frozen surfaces untouched.
