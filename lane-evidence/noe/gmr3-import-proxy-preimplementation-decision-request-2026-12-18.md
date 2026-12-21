# NOE — GM-R3 import-proxy pre-implementation decision request (2026-12-18)

Coordination routing only; not batch content and not primary-batch blocking.

CI Doctor `99cc4bff` identified a pre-implementation specification completeness gap in the ratified GM-R3 exact-corpus design: literal imports of nonregistered first-party proxy modules are witnesses even when the proxy target is unaudited and performs the prohibited mutation/capability acquisition. CI Doctor says it will not PASS auditor v3 as “zero constructible fixture-integrity bypass” if this remains unresolved.

Code Health appears active, but no GM-R3 implementation artifacts have been published yet. To avoid wasting the single implementation cycle, CTO should adjudicate before implementation reliance:

1. amend/narrow the spec to require finite approved dependency-target pins or prohibit unpinned nonregistered first-party dynamic imports; or
2. explicitly narrow the GM-R3 threat model/acceptance language to exclude unaudited nonregistered proxy imports; or
3. explicitly accept the current witness rule despite the constructible proxy channel.

This does not affect the current primary batch staging assembly under exact ops 0-14.
