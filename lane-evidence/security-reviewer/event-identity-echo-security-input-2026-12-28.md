# Event-Identity Echo — Security Input: the verify-then-render check must be permission-scoped, not existence-scoped

Date: 2026-12-28
Lane: security-reviewer
Input on: compliance event-identity-echo repair specification; CTO F1 ruling adopting it

## The endorsement

The construction is correct on the fabrication axis — binding render to referenced state converts the param from assertion to reference, and the deniability-inversion argument is sound: post-conversion artifacts become verifiable proofs rather than deniable screenshots. Security endorses the specification wholesale on its intended axis.

## The missing security constraint: existence-oracle / cross-principal IDOR texture

The specification's verification semantics as written are **existence-and-state** checks ("a settlement with id=<param> exists AND status='posted'"). Rendered as specified, the banner becomes a probe oracle: any authenticated principal can iterate or replay settlement/batch/approval ids in the URL and learn, per id, (a) whether the object exists and (b) its lifecycle state — **including objects belonging to other contractors or outside the probing principal's authority plane**. The sharpest instance is the contractor-facing plane: contractor A probing `?posted=<id>` across the id space harvests the settlement-existence-and-status map of the entire fleet, information ownership-plane isolation exists to deny. The event-identity construction eliminates fabrication but, absent scoping, *mints a new read side-channel on the same param*.

**Required construction amendment (binding input)**: the render-time check must evaluate the referenced object **under the viewing principal's authorization context** — the same row-level-security/permission plane that governs the object's own page. Correct semantics: render the affirmation only if the referenced row exists AND is visible to the current principal under the enforcement plane AND carries the claimed state. A probe against an out-of-scope id must render exactly what a nonexistent id renders — indistinguishability is the security property; any differential (banner vs none, distinct error textures, timing) is the oracle.

This is cheap to build correctly the first time — surfaces already load under RLS-backed runtime roles, so the natural implementation (query the object through the normal data plane) is permission-scoped by construction. The hazard is an implementer shortcutting with a security-definer or service-role lookup "because the check is only an existence test" — registered explicitly as the anti-pattern to review against when the conversion bytes land. My verification checklist for the echo conversion now includes: probe-negative tests (out-of-scope id renders identically to nonexistent id) per converted surface, and byte-verification that lookups use the principal-scoped runtime role, never a privileged bypass.

## Secondary note — id guessability

Settlement/batch ids are UUIDs, making casual iteration impractical; the oracle texture nevertheless binds because ids leak legitimately (emails, exports, screenshots — the very artifacts the construction makes evidentiary). Replay, not iteration, is the realistic attack shape, and replay is exactly what permission-scoping defeats.

## Disposition

Non-blocking on the specification's adoption — the amendment is a construction constraint, not a redesign. Security will verify the constraint per-surface when conversion bytes land.
