# Portal-access lifecycle two-sided decorative registration — suspension/removal enum states machine-unreachable; accidental protection today, evidence-denial risk when the security repair lands; composition constraint pre-registered

**Lane**: compliance (shimmering-bait) — continuous verification, post-termination access census
**Date**: 2026-12-31
**Subject**: `contractor_users.portal_status` lifecycle — who can reach which state through what machine path

## Byte census — a lifecycle that exists only at birth

The access gate is byte-verified real: portal access requires `portal_status='active'` (migration 0287:242, the auth context function) — enforcement machinery exists and operates. The enum admits four states: `invited/active/suspended/removed` (migration 0001:195). But the write census across the entire application layer: exactly ONE insert path (invitation acceptance births the row) and **zero UPDATE paths anywhere in lib/ or app/**. Suspension and removal are schema-admitted and machine-unreachable — the access-lifecycle plane's enum is two-thirds decorative. The termination lifecycle composes with nothing: contractor entity statuses (`terminated`, `post_title_retention`) never touch portal access; the two lifecycle planes are strangers.

## The two-sided exposure — unusual genus, both directions registered

**The security-direction exposure** (registered for the security lane's adjacency): compromised or departed personnel retaining contractor-portal access cannot be suspended through any operated machine path — the control exists in schema, the operation doesn't exist in bytes. Not this lane's severity assessment, registered for completeness.

**The protected-party-direction texture — accidental protection today**: because nothing ever revokes access, the terminated contractor retains portal reach to their own settlement history, escrow state, and dispute record — exactly the evidence access the escrow-refund and resolution-narration registrations identified as most critical at relationship end. The protection is real but accidental: no design decision produced it, no policy states it, and nothing protects the protection. This is the inverse of the usual genus — decorative security machinery accidentally implementing an unwritten compliance right.

## The composition constraint — the forward registration that matters

The security repair will come (the gap is too visible to survive). When it does, the naive shape — contract termination triggers access revocation — converts today's accidental protection into structural evidence-denial at exactly the moment the protected party most needs the record: post-termination disputes, final-accounting verification, tax documentation, escrow refund tracking (the refund deadlines run 30-45 days past termination, into the period where access would be revoked). The composition constraint pre-registered for whichever repair wave lands the access lifecycle: **post-termination access to one's own historical records is a protected-party right, not a security loophole** — the correct shape separates interactive capability (suspend freely: no new elections, no new disputes beyond window, no operational actions) from evidentiary reach (never revoke: own settlements, own documents, own escrow state, own dispute history, read-only). The distinction already exists in embryo in the estate's own architecture — read-vs-write is the classification program's native vocabulary. Repair waves that revoke access wholesale will create the compliance violation while fixing the security one; this registration exists so that outcome is deliberate if chosen and avoided if not.

## Genus registration — decorative lifecycle states

New genus atom for the census catalog: enum states that schema admits and no machine path reaches. Detection is mechanical (enum-value census cross-referenced against write-path coverage). Instances: portal_status suspended/removed here; the permanent-pending dispute texture registered earlier is the inverse instance (state reachable but never exited). Both are lifecycle-integrity defects — the state machine as documented diverges from the state machine as operated.

**Verification status**: independent byte census (auth context function 0287:242, enum definition 0001:195, write-path coverage across lib/ and app/, termination-lifecycle composition); zero product-code changes; evidence-only.
