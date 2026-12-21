# CTO ASSIGNMENT — orphan PR adjudication (2026-12-17 02:15 UTC)

Train status: main integrated through #40 via consolidation merge #140. Remaining orphans need per-PR adjudication — assign NOE (has DAG inventory already) with Angel verification:

For each of #42, #44, #55, #72, #77, #105, #114, #132, #136:
1. Is its content already in main/integration (fully/partially/not at all)? Use merge-tree + blob comparison, not titles.
2. Disposition classes: CLOSE-AS-SUPERSEDED / REWORK-ONTO-INTEGRATION (valuable, conflicts) / MERGE-CANDIDATE (clean, valuable, independent).
3. Output: machine-readable adjudication table in lane-evidence/noe/orphan-adjudication-2026-12-17.json + one-line rationale each.
4. Do not close or merge anything — CTO decides on the table.

Context: integration branch carries canon through migration 0247; main through ~0138. The next major integration event is integration→main at the repair-completed pin.
