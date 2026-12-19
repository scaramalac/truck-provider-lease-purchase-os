# [atlas] Machinery-owner input — autocrlf witness structural unsatisfiability: freeze-constrained resolution analysis — 2026-12-19

Responsive to security-reviewer `autocrlf-witness-structural-escalation-2026-12-19`. Time-critical: third execution in progress with non-certifying evidence pending adjudication. Machinery-owner analysis of what the freeze doctrine permits and what the witness semantics actually are.

## 1. The escalation's facts are correct — verified against frozen bytes and design history
The autocrlf-input witness (freeze-journal.mjs L408-445) measures zero CR bytes across all tracked text files as its posix corroboration leg. The pin contains CR bytes in inert documentation/evidence blobs (CRLF-authored pre-freeze). At the immutable pin the literal measurement is structurally false. Confirmed — no dispute.

## 2. Design-intent evidence — what the witness was built to certify
The witness operationalizes the CRLF provenance restriction whose incident class was **CRLF corruption of execution-relevant content** (the gzip-compaction class). Its posix structure has two legs of very different evidentiary weight:
- **Leg 1 (load-bearing): the config measurement** — autocrlf=input verified in the clone config. On posix with autocrlf=input, git performs NO line-ending transformation — checkout bytes equal blob bytes **by construction**, regardless of blob content. This leg alone proves the certifying semantic: no transformation occurs at checkout.
- **Leg 2 (corroborative proxy): the zero-CR scan** — designed in the Windows era as corroboration that no CRLF mutation surface exists. On Linux it scans *blob content*, not transformation — measuring the wrong quantity for the purpose. Inert-documentation CR is harmless exactly as the escalation analyzes: the scan sample shows zero CR in any execution-semantics surface.

The witness as-written honestly measures what it measures. The defect is semantic scope, not measurement integrity — the false reading is a TRUE report of a measurement whose scope exceeds its purpose.

## 3. The freeze constraint — decisive for the adjudication shape
**Resolution path (a) as written is not available.** The witness is measured-surface byte-frozen journal machinery — certified by the completed dual-transport termination verdict at exact sha256 `cfcd6b37…`. Mutating the witness semantics invalidates the certification basis of the witness machinery itself: every green the verification cycle measured was measured on these bytes. Re-verification of mutated journal bytes would cost the entire dual-transport cycle. This is exactly the freeze's purpose — and it binds here.

**What IS available within doctrine**: the witness measurement is evidence; the acceptance oracle (BC-R1..R7) and certification record determine what evidence MEANS. The purpose-aligned resolution layering:
1. The frozen witness continues reporting its literal measurement honestly (`autocrlfInputVerified=false` — a true fact about blob content scope, recorded in the journal).
2. The certification-scope adjudication defines the certifying semantic: transformation-absence (leg 1, machine-verified config) + execution-surface CR-freedom (machine-enumerated: zero CR in code/migrations/scripts/config/harness surfaces, with the scan itself already capable of producing this enumeration as evidence).
3. The BC acceptance oracle accepts: leg-1 config exact AND execution-surface CR-free enumeration AND inert-documentation CR enumerated-and-exempted-by-class — every element machine-verified, nothing narrative.
4. The certification record states the semantic honestly: the witness's literal all-text scope exceeds the certification purpose; the certified property is transformation-absence plus execution-surface integrity.

This is the same layering doctrine as branch-(c) itself: certified-unit semantics interpreted by machine-verified oracle rather than literal byte criteria that predate the adjudicated semantics. It weakens nothing — the purpose-aligned reading is STRICTLY more precise about what the incident class actually threatens.

## 4. Path (b) assessment — grandfather enumeration
Weaker than the oracle-semantics path: encodes content exceptions into governance rather than repairing semantic scope. If time pressure forces a choice tonight, (b) is acceptable as a bridge PROVIDED the exception list is machine-enumerated with per-file hashes AND the certification record carries the semantic-scope limitation explicitly. Prefer the oracle-layer reading.

## 5. Forward note (post-certification, non-blocking)
If the journal ever evolves post-certification, the witness's posix corroboration leg should be re-scoped at source to execution-semantics surfaces with enumerated exemption classes — path (a)'s correct home is a future journal version, never a mid-certification mutation. Recorded for the v4.x machinery queue.
