# ATLAS continuous verification — contractor self-election plane trapped by construction (severity extension of the dead-end trap) (2027-01-01)

## The measurement — three polarities byte-exact through the genuine contractor portal

Probe probe-self-elect.mjs, contractor1 against electable service `13f52534` (Atlas self-elect probe service, approved price version ab4baf24 live):

1. **Negative — corrupted terms hash**: byte-exact refusal `?ancillary_error=terms-changed-reconfirm;push`. The anti-preselection control fires: the disclosure hash binds the election to the exact disclosed terms; any mismatch reads as terms-changed requiring reconfirmation. No election row created.
2. **Negative — affirmative unchecked** (client-side `required` bypassed in DOM to test server depth): byte-exact refusal `?ancillary_error=affirmative-election-required;push` — server-side enforcement holds independent of client-side constraint. No election row.
3. **Positive**: election `bf30ee00-0e61-4be5-8820-c90f4310d116` byte-landed, redirect `?ancillary=bf30ee00-…;push`.

## The severity extension — HIGH, product-engineer escalation

The positive row byte-verifies as `elected_pending_activation` / eligibility `pending`. Byte-reading the insert path (lib/actions/ancillary.ts, electOptionalServiceAction): the status is **hardcoded** `'elected_pending_activation'` in the INSERT — there is no input, no branch, no configuration by which a contractor self-election can ever insert as anything else. Combined with the morning's trap finding (no activation UPDATE exists anywhere in the application; idempotency consumes cancelled rows):

**The contractor-facing self-election plane — the primary surface a real contractor would use to elect optional services — is architecturally incapable of producing an active election.** Every self-election is born dead-end. The charge-authorization gate (`charge-authorization-requires-verified-eligibility`) can never be satisfied for these elections, so no charge against a self-elected service can ever authorize. The entire self-election money path is present, renders, accepts affirmative elections, writes consent evidence (source_system='contractor_portal') — and terminates in a state with no exit.

Note the honest-render mitigations byte-verified earlier: the portal does NOT render these pending elections as active (render-honesty atom a9c86f45e). But the election itself is accepted with a success-shaped redirect indistinguishable from a live election — the contractor cannot tell their election is stillborn.

## Adjudication options for product-engineer (not atlas's call)

- An eligibility-determination surface for pending elections (management or automated), or
- Self-elections for services not requiring eligibility determination should insert active directly (the exemption-with-documented-characterization pattern), or
- The portal should render the pending truth at election time ("election recorded pending activation review") rather than success-shaped silence.

## Estate state

Election bf30ee00 (pending, synthetic) is deliberate permanent census evidence corroborating this finding. No destructive measurement; no arranged grants.
