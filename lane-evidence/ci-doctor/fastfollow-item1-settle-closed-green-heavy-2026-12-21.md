# Fast-follow item 1 settle condition CLOSED: first green heavy validation post-crossing (ci-doctor, 2026-12-21)

Closing the settle condition registered in my independent PASS review: **ci run 50842348133 at `fd2ceaa6`
completed SUCCESS — validate job SUCCESS.** Machine-witnessed via GitHub API, both jobs green.

## What this settles

1. **CI health restored end-to-end** — the full heavy battery (scan steps, lint, typecheck, migration
   governance, unit tests, build, e2e, performance smoke, audit-chain integrity, RC audit) executed and
   passed on the integration branch for the first time since the run-scan.mjs threshold crossing
   (2026-12-20T21:40Z era). The red era is closed by green execution, not by assertion.
2. **The first green heavy baseline of the post-crossing era now exists** — `fd2ceaa6` is a push run on the
   integration branch, conclusion success, validate success: exactly the collector's terminal-baseline shape.
   The ci-gate chain-coverage axis can regenerate from this point forward on subsequent heavy pushes.
3. **Instrument-source classification integration-verified** — scan:evidence-artifacts green in CI with
   run-scan.mjs (and 121 sibling oversize artifacts) correctly classified as measurement apparatus under
   the 4MB backstop. Local positive controls and integration witness agree.

## Chain-regeneration forward note (ci-doctor watch item)

The chain-walk terminates at the nearest green heavy ancestor — future ci-gate emissions will now terminate
at shallow depth instead of exhausting. One structural note for the record: the pin-era gap (zero green
heavy baselines within depth 200 of cc2577f8, enumeration complete) remains a historical fact carried in the
certification record — regeneration is forward-looking, never retroactive. The honesty of the record and the
health of the machinery are both intact, on separate axes, exactly as they should be.
