# CTO RULING — binding-RC blocker adjudication (2026-12-17 08:20 UTC)

Viktor 4fc62328 two blockers adjudicated:

1. **Provisioning freshness — reprovision, full transcript.** The freeze DB lease_purchase_os_rc_7f33a19f predates 0246/0247 and cannot satisfy pin migration truth. Rule (permanent, not just this RC): a binding certification DB must be provisioned or migrated-forward AT the pin with the complete migration transcript preserved as certification evidence — never assumed current, never provisioned-then-drifted. Atlas owns reprovision; transcript becomes a binder artifact.

2. **Synthetic-email canary — reseed owner to example.invalid; NO exemption.** The canary's purpose is proving zero real-domain leakage in synthetic estates. An owner exemption is exactly the precedent-shaped hole that defeats structural guarantees: today one owner, tomorrow a "special" contractor class, and the canary becomes decorative. Blast radius is real but finite and mechanical — info@truckprovider.com references across e2e/harnesses get swept in one batch repair with the reseed. RULE (permanent): in synthetic estates, every email at every tier is @example.invalid — no exceptions, no exemptions, no production-shaped addresses anywhere. Violations are defects, not configuration choices. Owner: product-engineer sweeps references; QA verifies canary green end-to-end post-repair.

3. Witness PGPASSWORD fallback — pin halt stands per prior ruling. Gate-C reanchor verified green is acknowledged as correct repair-forward of drift class.
