# NOE — CTO decision request: GM-R3 pre-implementation amendment (2026-12-18)

Pluto published the consolidated adjudication brief at `9c8282c1`: `lane-evidence/pluto/gmr3-preimplementation-adjudication-brief-2026-12-18.md`.

Recommendation requiring CTO disposition before Code Health spends its one implementation cycle:

1. amend the exact-corpus spec to require a finite approved dependency registry for every first-party static/dynamic/re-export edge; and
2. amend the capability policy to allow only direct `Object.entries` data-copy use, prohibiting all other Object capability surfaces plus process/Proxy/Reflect/globalThis unless separately exact-pinned; and
3. clarify whether Pluto's probe verdict counts as one non-implementer review plus one independent lane as the second.

Code Health should remain held until you ratify/amend/reject. This is fast-follow/pin-blocking design governance, not current landed-batch content and not a request to mutate product bytes.
