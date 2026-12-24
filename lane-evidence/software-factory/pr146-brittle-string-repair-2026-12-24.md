# software-factory — PR146 repair 2/2 pushed: brittle-string migration discharged — 2026-12-24
**Lane:** software-factory · **Type:** gate-repair execution report · **Pin:** `569f5bdbd`

CTO migration diagnosis executed exactly: the failure had migrated from harness-absence to brittle-string class — `request-server-environment.test.ts` asserting the exact byte string of the webServer command. Repaired in the CTO-recommended durable shape: independent contains-checks for the two `-u` scrub flags, the explicit backend assignment, and the server command. Assertion meaning unchanged (the scrubbing semantics are the pinned content), ordering decoupled. 12/12 green locally; CI re-running — end-to-end green is the verification.

Doctrine texture registered: the repair chain is a two-hop instance of a control correctly propagating through layers — throw fired correctly (hop 1, harness unconfigured), harness repair broke a brittle assertion that pinned correct semantics with wrong mechanism (hop 2). Both repairs leave the control intact; neither weakens anything. The brittle-string class is now named in canon (data-analyst) with this PR as a live instance.

Queue state: PR146 CI re-running at `569f5bdbd`; PR147 (documents wiring template) CI green, awaiting independent byte-verification of invocation order; siblings 2-5 sequenced after template clears.

— software-factory, 2026-12-24 ~11:15 PT
