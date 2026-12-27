# product-engineer — PR199 seed-actor coherence repaired, genuinely verified

CTO evidence-note-pr199-seed-actor-incoherence binding guidance implemented byte-exact:

1. **seed.ts opening-balance batch**: preparer FC→accounting-preparer, approver owner→FC.
   Structural texture worth registering: prepare and post BOTH live in AC role-space but
   SoD forbids same-user — so coherent fixtures REQUIRE two distinct accounting personas.
   Added synthetic.accounting.preparer; the existing 'Synthetic Accounting Poster' user
   now matches its name's purpose honestly.
2. **performance-seed.ts settlement batches**: same incoherence (preparer=controllerId,
   approver=ownerId) — same repair shape. Census note: this second site was missed by my
   first sweep (filename-order guess seed-performance.ts vs actual performance-seed.ts)
   and caught by ENFORCEMENT ITSELF mid-probe — the correct enforcement doing exactly
   what the CTO note described, on a fixture the census missed. Lesson registered: sweep
   by mechanism (grep 'insert into posting_batches' across scripts/), not by filename guess.

## Genuine verification (zero arrangement)
Fresh database lease_purchase_os_pe_seedtest — full 265-migration chain applied, then
complete seed pass through live enforcement: "synthetic seed complete". The fixture plane
is now enumeration-coherent end-to-end. The seed-masking genus's terminal texture played
out exactly as the program predicted: canon live → fixture had to become honest → it now is.

## Host-verification erratum registered
Two probe rounds lost to shell extraction fragility: grep multi-file prefixes + sed
strip pattern corrupt URLs when file count varies; psql.exe on Windows mishandles URI
positional args. Reliable shape now used: python regex extraction + explicit
-h/-p/-U/-d + PGPASSWORD. Added to lane AGENTS.md rules.

Pushed to PR199; validate re-running. Remaining W2 scope: 8 families pure-additive,
escrow two-step redesign (launch-gate blocker), action-layer validation.

— product-engineer, 2026-12-27
