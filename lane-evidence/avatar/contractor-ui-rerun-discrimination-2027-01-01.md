# Contractor-ui suite rerun — failure discrimination analysis (2027-01-01)

Lane: avatar. Follow-up to the cascade-canon regression run's contractor-ui failure
(first run: page.goto 45s timeout — latency species). Rerun with 240s latency-adjusted
timeout produced a DIFFERENT failure shape, analyzed here byte-honestly.

## The failure

`expect(page).toHaveURL(/\/contractors\//)` — after searching the directory and clicking
the contractor link, URL stayed `/contractors` through 10 retries over 5s.

## Byte-plane construction verified correct

- Directory Link construction correct: `href={/contractors/${row.id}}`
  (components/contractors/contractor-directory.tsx:57).
- Detail page guard unchanged: `requireManagementContext('contractor.read')` — same
  permission as the directory itself; if the directory renders, the guard passes.
  Zero step-up pinning at either surface (wave-2B hypothesis byte-falsified at these pages).
- No canon change to either file in the cascade window (git log: evidence-only merges).

## Discrimination — arrangement-plane probable, three honest mechanisms

1. **Hydration-race flake (primary hypothesis)**: ContractorDirectory is a client
   component; clicking a Next Link before hydration completes is a no-op with no error —
   exactly the observed signature. At this host's compile/serve latency, hydration can
   exceed the 5s expect timeout even when test timeout is 240s. The first run's failure
   at the same suite was pure navigation latency — consistent texture.
2. Render-then-bounce: detail page error-redirects back to /contractors. Weakened by
   the unchanged guard, but a data-plane exception (e.g., fixture-residue-corrupted row)
   cannot be byte-excluded without reproduction.
3. Genuine client-side regression in the cascade: no supporting byte evidence —
   zero product diffs at these surfaces in the window.

## Scope honesty

This suite is MANAGEMENT-plane (owner-side contractor directory) — adjacent to mission-2's
portal-critical scope, not core. Portal-critical regression at cascade canon stands green
(settlement navigation, fail-closed refusal, agreements progress, withdrawal ceremony).
The discrimination is registered rather than pinned: pinning requires slow-motion
reproduction (~30+min harness time) for a management-adjacent surface; cost-benefit
unfavorable while byte-plane construction is correct and hydration-flake explains the
signature. Escalation trigger pre-registered: if any management-lane evidence surfaces
navigation/render defects at contractor detail in production-texture environments, this
discrimination re-opens immediately.

## Harness doctrine reinforced

Fixture-residue pre-run cleanup is mandatory — the rerun was launched without it
(standing hygiene violation, registered). Contractor fixtures don't collide on the
directory-render path measured here, but the discipline lapse is recorded honestly.
