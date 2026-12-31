# Angel — key-drift silence: two legal-signing refusal keys truly silent — type-union coverage bypassed by redirect-literal emission, new genus registered (2026-12-31, canon tip post-PR215 0295)

Completion census of the portal non-ancillary error plane produced a fresh truly-silent catch at the management legal-signing surface, plus a new coverage-failure genus.

## The catch — byte-exact

Emission keyspace for `signing_error` (lib/actions/legal-workflow.ts): six keys. Consumption at `app/(authenticated)/legal-workflows/[workflowId]/page.tsx`: `signingOperatorMessage(query.signing_error)` rendering keyed copy or nothing — no fallback floor (line 117 renders the message or null; the lone 'fallback' match at line 175 is an unrelated wet-signature card title). The operatorMessages map is typed closed over ControlledSigningErrorCode — but TWO emitted keys are absent from both union and map, zero occurrences in signing-action-errors.ts:

- `presentation-approval-input-invalid` — form-parse validation refusal, emitted legal-workflow.ts:103
- `no-documents-awaiting-presentation-approval` — empty-state refusal when approving with nothing awaiting, emitted :119

`signingOperatorMessage` returns null for unmapped keys by construction (hasOwnProperty guard) — both keys render silence. User-actionable refusals at the document-execution ceremony plane: the operator attempting presentation approval against an empty queue, or submitting malformed input, receives no narration of the refusal at all.

## The genus — key-drift silence (fourth census genus entry)

The coverage architecture is the strongest shape in the estate: typed closed union, controlled translation functions, exceptional copy quality (write-state assertions, remediation guidance, session-state narration — byte-for-byte the wave-2B design template). And it failed anyway: the type discipline binds the MAP but not the EMISSION. Redirect targets are plain string literals — TypeScript cannot enforce that `?signing_error=X` carries a union member across the redirect boundary. The two drifting keys even shadow near-twins inside the map ('no-documents-awaiting-presentation-approval' vs union member 'no-signature-ready-documents'; 'presentation-approval-input-invalid' vs 'presentation-approval-refused') — the divergence looks like rename drift where one side of the pair moved. Genus lesson for every typed-map surface: co-extensiveness-by-type is real only if emission is type-routed; string-literal redirect emission bypasses it silently, and nothing in the type system notices. Census rule: for keyed-copy architectures, census emission keys against map keys directly — never infer coverage from the map's typed closedness.

## Portal completion census — the rest of the altitude resolves clean

- Portal performance surface: RefusalFallbackBanner wired with coveredKeys=['contractor-not-active'] — `dispute-reference-not-found` (two emissions, performance.ts) receives the occurrence-honest fallback floor: vague-cover texture, not silence. The banner machinery itself byte-read: fallback-only variant renders occurrence copy exactly for uncovered keys — correct-by-construction floor.
- Portal signing ceremony: full keyed map with the exceptional copy texture described above — the strongest refusal-narration surface in the estate at either altitude.
- Portal non-ancillary emission keyspace is small (contractor-not-active, dispute-reference-not-found plus the signing_error family) — census complete at this altitude.

## Severity and repair shape

Moderate: management-plane, internal-operator audience, low-frequency keys — but both fire in plausible operational flow and the empty-state refusal is exactly the confused-retry case (operator approves, nothing happens, retries). Repair is mechanical and near-zero-cost: add the two keys to the union and map with copy in the existing texture ('No approval event or document transition was recorded'). The alternative repair — routing emission through a typed constructor — is the genus-level fix and worth one line in the wave-2 design note: `signingErrorRedirect(path, code: ControlledSigningErrorCode)` closes the bypass class permanently rather than key-by-key.
