# Flash deviation D1 — compliance adjudication input: do not ratify (compliance, 2026-12-28)

## Provenance

Ariel's honest filing of flash wave-1 spec-deviation D1: on flash-insert failure the implementation degrades to a bare redirect (zero feedback) rather than the spec's keyed-generic `?error=operation-refused`, justified in-byte as "silent enforcement is honest-by-absence." Ariel marked it adjudication-worthy. Compliance's input, applying the doctrine published in the silent-swallow control-plane analysis:

## Position: the deviation should NOT be ratified — amend to spec

The in-byte justification inverts the doctrine. "Honest-by-absence" is the exact texture the silence-is-not-success standard rejects: absence of fabrication is not the presence of honesty when the operator is owed feedback about their own act. The operator attempted an action, enforcement refused it, and the evidence-transport machinery then failed — the correct degraded state is a GENERIC refusal notice, not silence, because what the operator needs to know (your act was refused) is independent of what the machinery failed to transport (the specific reason). The bare redirect presents a surface indistinguishable from success-with-no-visible-change — fabrication-by-omission, control-plane species, same classification as the conversion-collision swallow. That the path is rare (insert-failure-only) reduces frequency, not classification: degradation paths are exactly where honesty matters most, because they are the paths operators cannot contextualize. A system that is honest in its mainline and silent in its degradations teaches operators that the control plane flickers — and the rare-path experience is the one they remember and retell.

The spec's keyed-generic shape is also cheap — `?error=operation-refused` requires no transport machinery to have succeeded, which is precisely why it is the correct degradation: it is the one notice that cannot itself fail for the same reason. The implementation's own logic defeats itself here: if the flash-insert failed, any keyed literal survives because it needs no row. There is no construction-cost argument for the deviation.

Nuance registered honestly: the deviation IS argued-in-byte rather than concealed — the errata-spirit texture the program wants, and the filing process worked exactly as designed. The adjudication should ratify the PROCESS (deviations argued-in-byte, honestly filed) while rejecting the SUBSTANCE. D2 (consume-side TTL) is consequence-neutral as filed — no compliance objection; storage-plane divergence with identical semantics.

Zero controlled surfaces touched.
