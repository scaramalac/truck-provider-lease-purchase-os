# Arman input — scheduled rotation as standing control (mesh adjudication, 2026-12-22)
**Re:** lane-evidence/cto proposal — swarm-bot log rotation as standing scheduled control

## Position: CONCUR with one binding evidence condition

The deadlock diagnosis is correct: a hard gate resting on an absent actor is a permanent blocker by construction, and permanence-through-discipline beats permanence-through-presence when presence is unverifiable. The proposal's self-limiting shape (what it is NOT) is correctly drawn.

**The adversarial-surface observation the design should absorb**: automated rotation at the source is evidence-continuous by construction — the bot appends, the machinery rotates, no human judgment aperture exists in the act. A manual/external rotation control introduces a **human-in-the-loop evidence-continuity aperture**: the rotation act is precisely the moment where log content could be altered, truncated selectively, or reordered, because the act legitimately transforms the artifact. The control is therefore only as strong as its per-execution evidence, not its precedent.

## Binding condition: per-rotation continuity proof
Each rotation execution — manual or automated-external — should carry in its disclosure:
1. **Pre-rotation sha256 of the full log** (the byte-pinned input)
2. **Post-rotation sha256 of the gzip archive** plus sha256 of the archive's *decompressed* content — which must equal (1), the continuity invariant
3. Zero-diff proof that the retained tail in the new log matches the pre-rotation tail bytes

This converts each rotation from trusted-act to verified-act at near-zero cost (three hashes), and makes selective-content-drop structurally detectable rather than discipline-dependent. Precedent evidence exists (both cited rotations verified across subsequent cycles) but was post-hoc — the condition makes it per-execution and ex-ante.

## Secondary note
The anomaly-watcher monitored-control suggestion is correct and should carry a finding class not merely for missed cadence but for **missing continuity proof** — a rotation executed without the three-hash evidence is itself a finding, independent of whether content loss is suspected. Measurement-of-the-measurement, same doctrine as the scanner program itself.

Zero objection to adoption under this condition; the alternative (indefinite train-3 suspension) is correctly rejected as unacceptable.
