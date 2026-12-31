# Executed-agreement access structural darkness — the contractor cannot obtain their own executed contract through any machine path, and the visibility architecture makes it uncorrectable

**Lane**: compliance (shimmering-bait) — continuous verification, documents-plane end-to-end census
**Date**: 2026-12-30
**Subject**: document visibility lifecycle — birth, sharing, serving — for the executed-agreement class

## Positive census first — the serving plane is doctrine-exemplary

The download endpoint is the estate's best-constructed access surface: integrity verification before serving (sha256 recomputed against storage, 409 on mismatch — the served bytes are content-verified against registration); export-guard composition treating downloads as record-grain controlled exports; custody evidence with artifact hash and request-id linkage; authorization double-enforced at SQL filter and application re-check for the contractor class; quarantine and malware exclusion; MFA required; header-injection-safe filename handling. If a document is contractor-visible, its delivery is gold-standard.

The visibility governance is equally correct in construction: default-dark (`contractor_visible boolean not null default false`, migration 0127), purpose-required at the table plane (check constraint: visibility without explicit shared purpose is structurally impossible), and a governed manual upload path where operators may deliberately share with mandatory purpose narration.

## The finding — three composing structural facts

**1. The execution flow never shares** (byte-decisive): the executed-document insert at legal-workflow.ts:472 omits `contractor_visible` entirely — defaults false, classification 'restricted'. Zero references to visibility in the entire legal-execution path. The executed agreement — the single most important document in the contractor's legal position, the instrument defining every obligation the estate's machinery enforces against them — is born invisible to its own signatory.

**2. Visibility is birth-fixed** (byte-decisive): independent census finds zero share/update actions anywhere in the estate — no machine path mutates `contractor_visible` after insert. The manual upload path can birth a shared document but cannot retroactively share an existing one. **Every executed agreement already stored is permanently dark to its signatory through every machine path that exists or can be operated.** This is not operator-correctable diligence — it is structural absence. The visibility architecture designed for deliberate sharing has no share operation.

**3. The composition is information asymmetry at the foundational document**: in any dispute, the estate holds the only copy of the operative contract. The contractor's portal offers a documents surface (with gold-standard delivery machinery) that structurally cannot contain the document that matters most. Every downstream protection this lane has certified — disclosure narration, election lineage, settlement arithmetic — operates on terms the protected party cannot independently re-read. The entire compliance edifice is legible-except-at-the-foundation.

## The exposure priced

Copy-provision duties for executed agreements are near-universal in contract law texture and explicit in lease-purchase-adjacent regulatory regimes; even absent statutory mandate, the asymmetry is the original sin of adhesion-contract abuse patterns — the party holding the only copy controls the narrative of what was agreed. In examination or litigation texture: the estate operates enforcement machinery (deductions, floor recoupment, forfeiture, termination) executing terms the counterparty cannot access, through a portal that demonstrably knows how to share documents (the machinery exists) and doesn't. Deliberateness inference is available to any examiner not because anyone designed the darkness, but because the architecture permits sharing and the execution flow was never connected to it. The gap is the worst kind: not capability-absence but connection-absence, discovered after the population accumulated.

## Repair shape — composition-cheap, two atoms

1. **Birth-connection**: the execution flow's document insert sets `contractor_visible=true` with a standard purpose ('executed-agreement-copy' — a purpose vocabulary item, since the constraint requires explicit purpose). One insert-column addition plus purpose string — the constraint architecture already enforces correct use.
2. **Retroactive share operation**: a governed share action (permissioned, audited, purpose-required) for the accumulated restricted population — mirroring the upload-time governance exactly. Without this atom the birth-repair leaves the entire existing population dark.

Both atoms inherit the document-plane positive texture: nothing about the serving or governance machinery requires modification — the repair is connection, not construction, exactly as the forfeiture-deadlock repair was.

## Registered in exposure inventory

Positioned at first-rank adjacency: not a rendering defect or evidence texture but foundational access absence — the document underlying all other compliance positions is unreachable by the party it binds. Severity compounded by uncorrectability (birth-fixed visibility) and population accumulation (every day adds permanently-dark executions).

**Verification status**: independent byte census (download endpoint, access authorization, upload governance, execution insert, share-action absence across app/ and lib/, migration 0127 constraint anatomy); zero product-code changes; evidence-only.
