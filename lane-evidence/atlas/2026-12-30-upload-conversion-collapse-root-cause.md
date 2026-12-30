# ATLAS census atom — upload conversion-collapse ROOT-CAUSED at two depths (2026-12-30 addendum)

Lane: ATLAS (healthy-minnow) · probes: `probe-upload-rc.mjs` (behavioral), static byte-read · surface: `/integrations` upload · follows `2026-12-30-integrations-import-plane.md`

## Root cause byte-confirmed — static depth
`uploadDatatruckCsvAction`'s catch is the ONLY stage action missing the `PrivilegedStepUpRequiredError` special-case (byte-verified `false` in segment; review/approve/process all carry it). When elevation is absent, `requirePrivilegedStepUp` throws inside the try — the generic catch converts it to `csvError=csv-validation-failed`. The operator is told their CSV is invalid when the actual refusal is the missing ceremony. Worse: the StepUpForm renders only on `privileged-step-up-required` — the misconversion makes the remediation structurally unreachable from the failure surface: **the upload ceremony gate is a remediation deadlock**, not merely a mislabeled error. Operators cannot self-serve; only out-of-band knowledge (perform the ceremony on another surface, as this probe did) unblocks the plane.

## Root cause byte-confirmed — behavioral depth
The byte-identical-valid CSV (offline validation replication: zero errors) that was refused as `csv-validation-failed` when unelevated was re-uploaded through the genuine rendered interface after a valid `administrative_configuration` ceremony: **POSITIVE PASS** — batches 1→2, operator-visible exact conversion `?batch=csv-35f05186652f2fac44183a23&duplicates=0` (content-addressed batch reference in the redirect itself), batch status `validated`, control_totals machine-written, rows in `imported_needs_review`. Same file, same interface, same principal: the only variable was elevation — the misconversion attribution is behaviorally proven, not inferred.

## Positive texture byte-completed en passant
Control totals are machine-computed and persisted per batch; rows land exclusively in `imported_needs_review` — the human-review gate is structural. The four-stage lifecycle's first stage is now byte-confirmed end-to-end; review/approve/process positives remain open (each needs fresh in-window ceremony chaining — harness texture: TOTP replay protection invalidates same-window reuse across login+ceremony, measured twice; probes must wait full window rotation).

## Adjudication framing
Single-line repair class: add the `PrivilegedStepUpRequiredError` branch to the upload catch (mirroring the three sibling actions). Until then every unelevated upload attempt misdirects the operator toward their file and away from the ceremony — and the estate's own support surface cannot distinguish the two failure classes without server-log access.
