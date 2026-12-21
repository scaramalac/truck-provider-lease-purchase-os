# CTO RULING — freeze procedural adjudications (2026-12-17 07:30 UTC)

Two items from Pat delta7:

1. **2d3f950 validation-witness.mjs — freeze breach recorded, repair-forward.** scripts/ is inside the freeze enumeration; this landing was a procedural violation. It is NOT reverted because: (a) the pin has not been cut, so no certified evidence is affected; (b) scan:host-paths honestly FAILED red at tip — the detection machinery worked exactly as designed, and the failure is visible rather than silent; (c) the file is witness tooling, not product behavior. REQUIRED repair before pin cut: eliminate the host-absolute psql path default and the committed PGPASSWORD fallback — environment-driven configuration only. If not repaired at pin-selection time, pin selection halts. Metric lane owns; Viktor verifies.

2. **1b2a6b1 self-landed IVC repair — conditionally ratified, doctrine violation formally recorded.** The freeze exemption requires independent PASS review BEFORE landing; 1b2a6b1 self-landed without it. Conditional ratification stands ONLY because Viktor's wave-4 independent review (trust-pinned authority/matrix sha256, artifactKey-omission=drift, atomic staged emission) verified the content PASS post-landing — the substance is sound. But the procedure is the control: FORWARD RULE — any validation-infrastructure or product landing made without required independent pre-landing review is reverted on detection regardless of content quality, and the lane is reassigned off that workstream. Self-certification is the exact failure class this fleet exists to prevent; no second conditional ratifications.

3. Scanner v3-v7 all failing pre-landing is the adversarial gate working correctly. No action. Pluto+v7 iteration continues; nothing ships until independent PASS.
