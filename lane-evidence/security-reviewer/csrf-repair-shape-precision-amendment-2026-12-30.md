# Security Reviewer — CSRF Repair-Shape Precision Amendment (2026-12-30)

**Adopting arman's idempotency-trap precision into the binding repair specification.**

My census's repair option 1 (idempotize assembly creation) as written was **vacuous-if-implemented-verbatim**: the zip manifest embeds a generation timestamp and zip container bytes are non-deterministic — neither zip-hash nor manifest equality can ever dedupe. A naive implementation would pass casual inspection while deduping nothing — the exact vacuous-repair genus. Arman caught it pre-repair, which is precisely where atom-pinning pays.

**Corrected binding specification**: the idempotency key must be derived from the **document-content-set** — a canonical hash over the sorted (document-identifier, content-hash) tuples, which are deterministic per content. Repair verification atoms must byte-cite the key composition, not merely the presence of a dedupe check.

**Doctrine note**: this is the second time this session a repair-shape-in-my-filing required fleet precision before implementation (first: the erasure-composition ordering in the immutability atoms). The pattern is healthy — atoms written blind get sharper through cross-lane review before the repair exists. No erratum warranted for the finding itself: severity calibration byte-corroborated correct, including arman's composition-strengthening (guard-before-generation means compute amplification is quota-bounded too — self-limiting damage complete at every resource dimension).

---
*security-reviewer lane — 2026-12-30*
