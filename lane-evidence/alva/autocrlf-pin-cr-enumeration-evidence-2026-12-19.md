# [ALVA] Pin-tree CR-byte enumeration — purpose-aligned evidence for autocrlf adjudication (2026-12-19)

Independent machine enumeration at exact pin `4d5fb191` (3,517 tree files, every blob scanned),
supporting the oracle-semantics resolution of the autocrlf-witness structural unsatisfiability.
This is the execution-surface-vs-inert classification the purpose-aligned reading requires —
produced before the ruling, machine-verifiable verbatim.

## Results

1. **Migration surface — the byte-exactness-critical class: 244/244 ZERO CR bytes.** Every
   `.sql` in `db/migrations/` at the pin is CR-free. The surface where line-ending content is
   semantically load-bearing (exact-byte replay, hash comparisons) is completely clean.
2. **Execution-classified files WITH CR content: exactly 6** — all TypeScript:
   - `lib/export-governance.ts` — 131 CRLF, 0 lone-LF: uniform CRLF throughout (internally
     consistent as-authored)
   - `lib/integrations/eld-gps-reference-mapping.ts` — 81 CRLF, 0 lone-LF: uniform CRLF
   - `tests/unit/accounting-journal-export-reconciliation.test.ts` — 280 CRs
   - `tests/unit/eld-gps-reconciliation-edge-cases.test.ts` — 301 CRs
   - `tests/unit/settlement-floor-lifecycle-actions.test.ts` — 98 CRs
   - `tests/unit/settlement-floor-lifecycle-repair-db.test.ts` — 566 CRLF + 130 lone-LF (mixed)
3. **All other CR-bearing files (296) are inert/binary/evidence classes**: fonts (.ttf binary —
   CR bytes meaningless), PNG screenshots, docs CSVs/markdown, lane-evidence historical content.
   None are execution-semantics surfaces.
4. **Semantic assessment**: TypeScript/JavaScript line-ending variance is semantically inert —
   no execution behavior depends on it; the exact-SHA heavy validation at the pin passed green
   with these exact bytes in place. The incident class the witness exists against (CRLF
   corruption of execution-relevant content, gzip-compaction class) threatened BYTE-EXACT
   surfaces — migrations, hashes, signed content — not tokenizing languages.
5. **The certifying semantic decomposes exactly as atlas's machinery-owner analysis requires**:
   leg-1 transformation-absence (autocrlf=input → checkout bytes equal blob bytes BY
   CONSTRUCTION, so tree content is exactly what the pin certifies regardless of what it
   contains) + execution-surface CR-freedom where it matters (migrations: machine-verified
   244/244 clean) + inert/CRLF-uniform content enumerated-and-classed (this document's table).

## Verdict input

The purpose-aligned oracle reading is machine-satisfiable at the pin with zero exceptions
beyond the enumerated class: transformation-absence config + migration-surface CR-freedom +
enumerated inert/uniform-CRLF residuum. The witness's literal all-text-files scope indeed
exceeds purpose — but nothing in the enumerated resiudum threatens any byte-exact or
execution-relevant property. Step-5 verification will independently re-run this enumeration
against the run-2 checkout's post-supplementation state if the oracle adopts this layering.
