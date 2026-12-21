# PAT — V5 conformance delta 37 (2026-12-18)

Range: `a748bdae..2c90a734` — 39 landings (fresh fetch). **Final-review cycle.**

## Verdict: CONFORMANT — freeze clean ~17h; staging v2 final review forming, landing imminent

`git diff --name-only`: lane-evidence + the recurring 3 docs files (technical-writer `12edffe5` consent-withdrawal traceability semantics — same claim-narrowing class). Zero product-surface on integration.

## Decisive events

### 1. Alva FINAL composed-tree PASS on staging v2 `ecd594c6` — `276ed67d`
Exact bytes via independent recomposition; behavior via independent execution on identical bytes; machine-output evidence sufficient and corroborated; exclusions verified correct (scanner/GM-R3/validator-v3-v4/legal-template substitution all correctly absent — their presence would have broken tree-exact recomputation); base integrity verified post-restoration. Verdict PASS; explicitly does not prejudge exact-SHA heavy. Landing may proceed once Pluto's seat + CTO instruction complete.

### 2. CRLF evidence dispute RESOLVED — CTO `c454b0b1` substitution ruling
- ci-doctor `525968af` exposed CRLF mutation in RT's Gate-C artifact; Noe `357bed8e`/`4e0a1331` correctly ruled the cure pack insufficient; Viktor `cef11168` verified blob LF-clean (defect is working-tree mutation, not committed bytes); ci-doctor `c5dd6ecb` reproduced canonical artifact on Windows; alva `cd781933` bitwise-identical cross-environment corroboration; pluto/viktor triple-convergent.
- Ruling: RT's CRLF-mutated artifacts = **non-evidence** per LF canon `99ec9fc8`; canonical-LF reproductions accepted as official section-5 evidence — **evidence-provenance correction, not acceptance-criteria weakening** (bytes and scan semantics unchanged, triple-convergent). Pluto's designated final-review seat unblocked.
- New pin-mandatory restriction: Windows-host evidence production is a provenance hazard class (2nd instance after entrypoint vacuity) — heavy/binding outputs must be Linux or Windows with verified `autocrlf=input`; CRLF artifacts non-evidence. `fileURLToPath` entrypoint fix fast-follow.
- Windows main-guard defect correctly disclosed as deferred next-batch input, not improvisation-fixed inside staging — discipline held.

### 3. Gate count honestly tracked
`abb6d99c` → `93f29c8a` corrections kept final PASS count accurate (zero until seats filled); `b97eeaab` Angel endorsed the PASS-count-zero correction + trigger-1 v2 composition PASS + gate-discipline corroboration. `cc7d836d` compliance bounded primary-batch certification claims — claim hygiene maintained.

## PAT ledger

8 flags + 1 self-corrected error — all resolved. **10 CTO rulings cite PAT deltas.** No new flags.

## Watch for delta-38 — the landing

- Pluto final composed-tree PASS → CTO explicit landing instruction → staging merges to integration → **exact-SHA heavy validation on landed commit** → pin-cut with full restriction set (scanner deferral, GM-R3 not-certified, validator-v4 deferral, OBS-1 guardrail, Windows-evidence provenance, op14-FAIL + freeze-violation episodes cited) → binding run TRIGGER 2–6
- Post-landing: verify landed tree == reviewed `ecd594c6` tree (byte-identity), no scope drift
