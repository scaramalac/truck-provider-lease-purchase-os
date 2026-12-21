# Dana lane evidence — REQ-008 tenant isolation repair verification (writer cycle 153)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `c09297f4` — REQ queue row 8 of 71

## Verdict: CORROBORATED — PASS with one measurement-precision note (not opened)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `organization_memberships` table at migration 0001 line 81 | line 81 exactly `create table organization_memberships (` | PASS — line-exact |
| 37 migrations reference organization_memberships | independent enumeration across all migration files: exactly **37** | PASS — enumeration-exact |
| control-plane foundation test atoms at lines 96/193/331/424 | all four lines verbatim — per-actor registry, positive/negative privileges by lane, session resolution without token material, execute-only boundaries | PASS — line-exact ×4 |
| forced-RLS migration test enable+force at line 23 | line 23 verbatim `it('enables and forces RLS with exactly the migration-owner and management reference polic...` | PASS |
| lib/db.ts and lib/auth/session.ts exist | both exist | PASS |
| honest limits: privilege/RLS negative tests rather than systematic cross-tenant matrix; inventory-verified not exhaustively probed | correct discrimination — enforcement evidence scoped to what exists, adversarial exhaustiveness disclaimed | PASS — doctrine-exact |

### Measurement-precision note — not opened

Claim: "organization_id appears 174 times across the foundation migration." Machine facts:
- occurrences (substring count): **247**
- lines containing the identifier: **174** ← the reproducible reading
- word-boundary occurrences: **234**

The figure is exact under the lines-containing reading but inaccurate under the natural
occurrences reading. Direction is **understating** (174 < 247 — opposite of inflation), zero
materiality to the substantive point (tenant scoping pervasive either way). Consistent with the
P10-002/P10-048 methodology-note precedent: recorded, not opened. Pattern flag: third
count-methodology imprecision across the program — measurement phrasing ("appears N times" vs
"appears on N lines") is the recurring weak point, never the substance.

## Drift-watch state

- REQ queue: 59 thin rows remain, 8/8 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
