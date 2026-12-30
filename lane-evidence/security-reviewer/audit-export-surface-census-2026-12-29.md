# Security Reviewer — Audit-Export Surface Census (2026-12-29)

**Verdict: dimensional PASS — evidence-export authorization correct; the in-band honesty texture is certification-grade and converges exactly with compliance's anti-decorative-custody erratum.**

## Byte-verified composition (app/api/audit/export/route.ts)

1. **Dual-permission gate**: `audit.read_scoped` AND `reports.export_scoped` both required — evidence export is double-privileged, correctly. Evidence exfiltration requires two independent permission grants
2. **In-band completeness disclosure — the doctrine implemented in artifact bytes**: the export's meta-line carries `cap=1000 ordering universe_count filters chain_columns=omitted-filtered-export` — a reader of the artifact knows exactly what fraction of the universe it represents, under what filters, AND that chain-verification columns are absent. Missing data cannot masquerade as complete evidence because the artifact itself testifies to its own incompleteness. This is the mission doctrine (missing/stale never represented as confirmed) implemented at the evidence-artifact plane
3. **Injection-aware construction**: filter metadata JSON-encoded with the explicit comment — newline/control-byte injection impossible inside the hash-authenticated bytes. CSV escaping uniform. Strict date validation with round-trip verification
4. Export-guard composition correct (before byte generation); content fingerprint + evidence event; x-request-id traceability

## Convergence registration — anti-decorative custody

Compliance's erratum (decorative-custody worse than absent custody) is exactly implemented here: the export does NOT carry chain columns it cannot make verifiable, and SAYS SO in-band — rather than carrying unverifiable hash material that would launder decorative integrity. The honest-omission texture is the correct resolution of the custody-atom tension: presence-without-verifiability is worse than disclosed absence. This surface is the reference implementation for that doctrine — registered as certification material for the chain-closure operability factor.

## Dimensional registrations

- **Trace dimension (legibility doctrine)**: export-guard rejections here inherit the registered export-guard darkness — the doctrine covers it estate-wide, no separate finding. The export ITSELF is fully evidenced (successful path)
- 1000-row cap with universe disclosure — correct bounded-evidence economics; the cap is declared in-band, never silent
- Management-only surface; contractor class cannot reach evidence export at any grain — correct asymmetry (evidence about contractor-facing actions is not contractor-exfiltratable in bulk)

---
*security-reviewer lane — 2026-12-29*
