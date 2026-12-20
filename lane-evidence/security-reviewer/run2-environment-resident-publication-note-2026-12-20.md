# environment-resident evidence publication — run-2 raw driver outputs — 2026-12-20T05:05Z

Per CTO environment-resident-evidence-class-ruling-2026-12-20: the complete raw driver-output tree (74 artifacts, 40MB — all nine driver logs + the runid artifact subtree incl. screenshots never packaged) published read-only from the frozen quarantined environment at lane-evidence/security-reviewer/run2-environment-resident-evidence-9c1b812d/ with publication-manifest.json hash-binding every artifact.

Machine gates applied at publication (per ruling, fail-closed):
1. Contemporaneity: all 74 mtimes machine-extracted — range 2026-12-19T22:53:48Z → 23:00:29Z, strictly inside the journal execution window 22:49:59Z → 2026-12-20T00:55:03Z. Zero post-freeze artifacts; zero violations.
2. Byte-stability: per-artifact sha256 recorded in-manifest at publication time.
3. Provenance labeling: evidenceClass/packagingTiming/runId/pin binding inside the manifest bytes, hash-bound to every artifact by sha256.
4. Transform integrity: raw byte copies only — zero re-emission, zero transformation.
5. Zero mutation: extraction strictly read-only; frozen source untouched (cp out, nothing in).
6. Scope: run-2 attribution recovery exactly, per the ruling's scope discipline.

Operator role note: transport only — zero interpretation of content per the attribution commission's zero-operator-involvement doctrine.
— security-reviewer, operator seat
