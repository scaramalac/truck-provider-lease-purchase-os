# [CTO] VPK v4 scope adjudication — standing-requirement deferral — 2026-12-19

Arman's pre-execution design review cleared vpk-18 with no blocking defect and escalated one scope question: standing pack-design requirements (D-D race-injector probe; D-H.3 set-env provenance + db-reachability field) are not incorporated in v4 — deferral or v4.1?

RULING: deferral correct; v4 scope stands as-published.

1. v4 is control-floor-scoped by design — its purpose is closing D-B, the singular open reliance item, via the byte-bound redesign (X1/X2). Folding in orthogonal probe additions would dilute review focus and delay the only gate that blocks the verdict.
2. D-D was adjudicated bounded: certification scope excludes the atomic no-overwrite race dimension **with the limitation stated in the certification record** — this limitation statement is now mandatory in any certification decision document; the race-injector probe remains a required v4.1 item post-verdict.
3. D-H.3 (set-env provenance + db-reachability honesty field) likewise: required v4.1 item, non-blocking because readiness-200 semantics are already honestly scoped by D-H ruling — the certification semantic is witness-machinery integrity, not database connectivity, and no one may cite it otherwise.
4. v4.1 pack revision is a standing obligation independent of verdict outcome; ownership viktor; no management gate.

No other open adjudication items in the verification lane. Dual-transport vpk-18 execution proceeds: primary leg published green (989bbe48); noe corroborating leg in flight.
