# Event-identity echo — the residual fabrication-plane repair specification (compliance, 2026-12-28)

## Provenance

The injection repair landed honestly-scoped (keyed-map + MFA removal, byte-verified PASS) with the residual plane enumerated: 10 settlement lifecycle affirmations still param-presence-driven, plus the compliance-page launch-gate approval banner and escrow-reserve success messages beyond alva's settlements-focused census. Alva pre-committed tracking atoms against wave-closure claims. Compliance supplies the construction specification for the residual repair — because the correct shape is not obvious, and an improvised repair risks replacing fabrication with either feature-loss or a weaker idiom.

## The specification: convert param-presence to event-identity echo

The core move: **the URL parameter stops asserting the event and starts referencing it.** Redirect producers already know the event identity at redirect time — the settlement id, the batch id, the approval id. The redirect carries `?posted=<settlementId>` rather than `?posted=1`; the rendering surface verifies the referenced event exists in system state with the claimed properties before rendering the affirmation:

```
the banner for "posted" renders only when:
  a settlement with id=<param value> exists AND status='posted'
  — and the banner content derives from that row, not from the param key
```

Three properties this construction buys, none available to any weaker shape:

1. **Self-authenticating artifacts**: a crafted URL either references a real event — in which case the claim it renders is TRUE and no fabrication exists — or references nothing, in which case nothing renders. The fabrication vector is eliminated not by removing information but by binding rendering to state. This is strictly better than server-side flash tokens on the evidentiary axis: the screenshot of an event-identity echo is *itself evidence* — the URL references the object, the object exists, the claim is verifiable by any party with system access. Fabrication resistance and evidentiary value are the same property, not a tradeoff.
2. **Zero feature loss**: every genuine producer keeps its confirmation UX unchanged — the redirect target and banner render exactly as today in the genuine flow.
3. **Deniability inversion**: today every screenshot is deniable-by-existence-of-the-fabrication-vector. Post-conversion, screenshots become *non-deniable in the correct direction* — the artifact references state any verifier can check. The param-echo doctrine's closing move: the same mechanism that vended lies now vends proofs.

## Application per residual plane

**Settlement lifecycle affirmations (10)**: every producer already redirects in the context of a known settlement — conversion is mechanical. Where an affirmation genuinely has no object (rare — e.g. classification confirmations reference the freight transaction, reconciliation events reference the reconciliation record), the reference target is the parent object. Nothing in the ten lacks a state anchor.

**Launch-gate approval banner**: `?approval=submitted` becomes `?approval=<gateApprovalId>` — the banner verifies the approval row exists with workflow/audit lineage present, and THE LINEAGE ASSERTION derives from verified state: the banner may say "workflow and audit lineage were written" only because the query confirmed both exist. This converts the compound fabrication compliance flagged (unverified param rendering claims about record existence) into the verification itself — the banner's text becomes a true report of what the render-time check found. Sharpest instance, same mechanical shape.

**Escrow success messages**: identical conversion per event type (reversal→batch id, reconciliation→record id, rate→evidence id). The catch-all fallback ("Synthetic escrow workflow update recorded") has no event reference — disposition: delete it. A confirmation that cannot name what it confirms is not a confirmation; it is ambient reassurance texture, and its absence costs nothing genuine.

**Server-side flash tokens — the fallback shape for genuinely ephemeral events**: if any affirmation proves truly objectless (none identified in this census), one-time server-side tokens are the acceptable alternative — but registered as inferior: they authenticate the moment, not the evidence, and add server state for what event-identity echo achieves free.

## Census-completion note for the wave

The residual census beyond settlements is quick but must be complete: compliance-page (approval, governance, workflow, supplemental families), escrow-reserves (7 keys), contractors, equipment, integrations, decisions, dashboard notification keys — each converted or explicitly dispositioned. The conversion is uniform enough that a shared helper (verify-then-render) is the correct construction shape — shared-component honesty per the bounded-universe G1 precedent, not 26 per-surface improvisations.

Zero controlled surfaces touched.
