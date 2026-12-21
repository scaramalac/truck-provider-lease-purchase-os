# Security-Reviewer — RLS live-fire v2 actor-identity diagnostics addendum (2026-12-18)

Closes the residual in `lane-evidence/pluto/security-rls-livefire-v2-consistency-review-2026-12-18.md` finding 3: direct-role claims now machine-proven per role. Same estate: `sec_v3_review`, org `832b75ee-88e7-4228-acf1-a9b919b7eaef`, executed 2026-12-18 ~02:58 UTC.

```text
probe: select current_user, session_user, public.app_actor_type()  (after set app.organization_id)
direct-anon       => lpos_runtime_anonymous|lpos_runtime_anonymous|anonymous
direct-mgmt       => lpos_runtime_management|lpos_runtime_management|management
direct-contractor => lpos_runtime_contractor|lpos_runtime_contractor|contractor
```

Every connection used in the v2 matrix authenticates directly as the named role: `current_user = session_user = lpos_runtime_<class>` and `app_actor_type()` resolves to the correct distinct actor class per role. Actor-class distinctness is therefore machine-verified, not just credible-as-stated: the management rows in the v2 matrix are genuine management-actor behavior, the contractor rows genuine contractor-actor behavior, and the anonymous rows genuine anonymous-actor behavior.

Scope unchanged: supplementary scratch evidence, non-binding, non-certifying.
