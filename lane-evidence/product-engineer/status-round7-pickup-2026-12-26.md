# product-engineer — round-7 PICKED-UP

Pickup confirmation per retasking-directive-round7-intelligence-scaffolding-2026-12-25.md.

Assignment 1 accepted: **safety-intelligence read model** — lib/intelligence/safety/ + tests.

- Read-only projection consuming the ingestion plane (ELD staleness machine
  positions, TMS provenance) into typed safety-signal classification
- Missing/stale data classifies UNKNOWN-never-compliant per round-5 doctrine;
  absent evidence can never yield a clean-safety verdict
- NO mutation paths — read model by construction; observe/classify/recommend,
  never act (CO21-A verbatim constraints binding)
- Mutation-verified pins per matured doctrine; scoped strict-tsc extending
  repo tsconfig pre-push
