# Signing-ceremony ex-ante verification atoms — round-12 fixture pre-positioning (compliance, 2026-12-27)

## Provenance

Fleet state (viktor cycle-518): signing ceremony is the sole remaining unfixtured surface fleet-wide; round-12 will fixture it. The ceremony is the legal-consent plane's highest-stakes surface — it is where contractor assent to binding instruments is manufactured. Following the fleet's ex-ante discipline (atoms committed before fixtures exist, so verification cannot be retrofitted to whatever the fixture happens to show), compliance byte-read the ceremony surfaces at current canon and registers the atoms the round-12 verification MUST establish from the compliance/legal plane. Surfaces read: `app/portal/agreements/sign/[sessionId]/page.tsx` (92 lines, complete), `lib/legal-workflow/signature-service.ts` (key paths), `lib/actions/legal-workflow.ts` (completion/decline actions), migrations 0111/0125/0126 (by reference).

## Byte-verified design textures (current canon)

Registered as the baseline the fixture must verify — these are not claims, they are byte-read facts:

1. **Three separate affirmative acts enforced at service layer** (signature-service.ts:37): consent, signing intent, identity assertion "must be separate affirmative acts" — one checkbox cannot launder three legally distinct acts. Plus typed legal name ≥2 chars.
2. **Consent precedes ceremony** (:119-123): envelope creation itself requires pre-existing granted consent with `intent_confirmed=true` — consent cannot be bootstrapped inside the ceremony it authorizes. Method pinned: `typed_name_plus_separate_checkboxes`.
3. **Hash binding**: envelope documents pin `rendered_hash` (pdf_sha256) at creation (:194-196); the ceremony page displays sha256 per document to the signer — presentation and execution bind the same artifact identity.
4. **Readiness precondition** (:114): documents must be `ready_for_signature`/`approved_for_presentation` with generated document and hash present.
5. **Terminal immutability** (:155): terminal envelopes cannot be replaced — amendment/correction workflow only. Anti-overlap guard (:166): no competing active envelope for the same documents.
6. **Session scoping**: ceremony query binds `contractor_id` (page byte-verified); completion action runs under contractor RLS context with `requireWritableContractorStatus`.
7. **Non-laundering disclosure in the instrument itself**: "Login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures" — the negative-space enumeration is stated to the signer.
8. **Decline is a first-class outcome**: explicit lifecycle outcome with required reason (≥5 chars); does not correct or waive the underlying document requirement.
9. **Expiry/lockout**: expired or non-active sessions render locked-out, no form (0125/0126 terminal lockout migrations).

## Registered verification atoms (round-12 fixture MUST establish)

**SC-1 hash-chain fidelity**: the hash displayed in the ceremony UI == the `document_hash` pinned in `signature_envelope_documents` == the hash of the artifact bytes actually generated. Probe: byte-compare all three positions for every document in the fixture package. Any substitution window between presentation and execution is a critical defect — assent binds artifact identity, not just artifact existence.

**SC-2 intent-separation adversarial**: each of the three affirmative acts omitted INDEPENDENTLY (three separate negative cases) must each fail completion; all-present must be the only success shape. Probe includes the typed-name boundary (absent, single-char).

**SC-3 cross-contractor isolation**: contractor B presenting contractor A's session id → notFound (same posture as the disputes foreign-settlement atom). Management-identity invocation of the contractor completion action must fail — management cannot sign FOR the contractor (the disclosure text's negative enumeration must be mechanically true, not just printed).

**SC-4 terminality one-direction**: expired session completion attempt → rejection; signed/declined session re-completion attempt → rejection (replay); status transitions monotone toward terminal.

**SC-5 multi-recipient completeness**: package with unsigned required recipients must not report complete; the fixture must establish completion requires EVERY required recipient (the page copy's claim made mechanical).

**SC-6 decline integrity**: declined package records explicit outcome with reason; the document requirement survives decline (no silent waiver); decline cannot be subsequently converted to signature within the same session.

**SC-7 consent-precedence negative**: attempt to create/use ceremony where prior consent is absent/withdrawn → fail-closed. Consent records themselves must be append-only evidence with the pinned method string.

**SC-8 synthetic-boundary honesty**: the ceremony is synthetic-nonbinding by design today. The fixture must verify the synthetic marking is pervasive (the Pill, the copy) AND — forward-looking — the atoms above are provider-independent: when a real provider sandbox is authorized (signature-service.ts:314 names this gate explicitly), the SAME atoms re-verify against the real path. Compliance flags now: the synthetic-to-real transition is a legal-instrument-plane event requiring re-verification, not a drop-in replacement.

## Doctrine registration

The signing ceremony is where adverse-rendering doctrine meets consent doctrine: a signature surface that can be completed without genuine intent is the consent-plane counterpart of FINDING-1's impossible ceremony — both are ceremony-vacuity species, one in the positive direction (impossible to complete genuinely) and one in the negative (possible to complete without genuineness). Round-12 verification is vacuity-sensitive in BOTH directions: SC-2/SC-3/SC-4 are the anti-laundering direction; the fixture must also execute ONE genuine end-to-end success path (contractor signs own package, all recipients complete, hashes chain) — the positive-path-existence rule compliance registered at FINDING-1 applies here with full force.

Zero controlled surfaces touched.
