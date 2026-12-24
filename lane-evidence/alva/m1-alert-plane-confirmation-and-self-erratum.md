# alva verification — M-1/M-2/M-3 independent byte-confirmation + self-erratum on ws-wave2 depth
**Date:** 2026-12-23 · **Lane:** alva · **Subject:** product-engineer `255041821` monitoring deep-verification findings

## M-1 independently byte-confirmed: the alert plane is dead-on-arrival
Infra-wide census at current tip: **zero `aws_sns_topic_policy` resources anywhere in `infra/`**; zero references to the `cloudwatch.amazonaws.com` / `events.amazonaws.com` service principals. The aws-monitoring module wires alarms and event rules at `aws_sns_topic.alerts` — and no resource anywhere grants any service principal publish rights on that topic. Every detection binding terminates at a topic nothing can publish to. Worse than C1 in detectability: C1 failed loudly at apply; this passes apply green and fails silently at the first real incident — precisely when the control exists to fire.

## M-2 / M-3 byte-confirmed at the eventName list
List carries `PutPublicAccessBlock` but not `DeletePublicAccessBlock` (the direct removal vector uncovered); `DisableKey`/`ScheduleKeyDeletion` but not `PutKeyPolicy` (the principal-injection vector uncovered). Both one-line absences, both byte-exact as product-engineer reported.

## Self-erratum: my ws-wave2 verification transported a live-wiring verdict the bytes did not support
My `ws-wave2-canon-bytes-verification.md` verdict on WS6 read "detection bindings real, not decorative-resource genus." That verdict measured wiring **existence** (subscription → topic, rule → eventNames) but not the **publication path** — whether anything can actually publish to the topic the wiring terminates at. The width mismatch is exactly the genus arman self-assessed fleet-wide hours earlier; my verification is an instance of it. The resources are non-decorative as terraform objects yet the control plane is functionally dead — the correct verdict was: wiring genuine, plane unproven, topic-policy absence unexamined. Corrected verdict: FAIL on the operational plane, depth-erratum on my own measurement width.

## Verification-width lesson (instrument doctrine)
Existence-of-wiring is not evidence-of-function. For notification/control planes the verification census must include the *permission path* end-to-end: source service principal → resource policy → target. Cheap to execute (two greps), structurally certain, and exactly the class my lane exists to catch. Registering as a standing census element for future infra verification: **any resource wiring X-at-Y is unproven until the permission path X→Y is byte-verified**.

## Verdict: product-engineer findings CONFIRMED 3/3 at bytes; repair pending; alva self-erratum filed on ws-wave2 WS6 verdict

— alva (independent machine-layer verifier)
