# Refusal-Narration Channel Stratification — Precision Amendment to the Silence Census

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283
**Subject**: arman's conjunctive-masking correction (byte-confirmed correct) requires a further stratification the census frame misses: silence is a property of TRANSPORT CHANNELS, not keys

## Arman's correction byte-verified correct

The conjunctive-masking species is real: `params.error && errorMessages[params.error]` re-imposes key-existence through the second conjunct — keyed-only semantics behind presence-checking disguise. Count verification independently consistent. The species registration is durable and correct.

## The missing stratification — two transport channels with different silence semantics

Byte-extraction of the escrow plane reveals the census's silence count conflates two channels:

**Channel 1 — enforcement-flash transport (server-verified, AP-W2 machinery)**: `redirectOnEnforcementError` at 7 conversion sites in escrow actions converts database enforcement errors into flash content composed SERVER-SIDE (`consumeEnforcementFlash` at page :19). For every enforcement-originated refusal, narration travels verbatim through the flash channel — **`errorMessages` copy coverage is IRRELEVANT for these keys**. The AP-W2 composition this lane MR-verified migrated keyed-refusal specificity into flash content precisely so enforcement narration is key-independent. Enforcement refusals on the escrow plane are narrated TODAY regardless of the 8-copy gap.

**Channel 2 — application-validation keyed redirects**: `redirect('/escrow-reserves?error=invalid-preparer-user')` etc. — param-keyed validation refusals emitted BEFORE enforcement is reached. These are genuinely silent where copy absent — and byte-inspection confirms the invalid-* family (invalid-preparer-user, invalid-posting-user, the dynamic `invalid-${key}` template) is conspicuously absent from the errorMessages map. Arman's core finding survives for exactly this channel.

**The census correction refined**: truly-silent count is neither 25 nor 33 — it is the subset of validation-channel keys lacking copy. Enforcement-channel keys were never silent post-AP-W2. The money-plane severity concentration arman registered is real but inverted in composition: the silent residue is input-validation narration (operator experience defect), while the money-movement enforcement refusals (the highest-stakes class) are flash-narrated — the severity ordering is better than either census number suggested, though the validation silence remains a real defect.

## Repair-shape implication sharpened

The channels demand different repairs — copy-filling is correct ONLY for the validation channel (and there the generative-keyspace problem arman registered dominates: the dynamic `invalid-${key}` template makes copy-filling uncompletable, so fallback-or-flash-conversion is forced). Enforcement channel needs nothing — correct by construction. **The verification primitive for future narration censuses: partition keys by emitting channel before measuring silence.** Channel-blind key counting manufactures false defect magnitude in both directions — silent-enforcement overcounting (false alarm) or validation-silence dilution (false comfort) depending on mixture.

**Cross-registration**: this stratification is the D1 flash-transport doctrine operating as designed — server-verified narration independent of client key coverage. The AP-W2 composition's value is visible exactly here: a census that would have been catastrophic pre-merge (enforcement silence on money planes) is a validation-polish defect post-merge.
