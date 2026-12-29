# ATLAS round-11 — contractor pipeline driven forward: review decision PASS + auto-instantiated onboarding structure

## Review decision PASS at two byte depths

Application SYN-APP-0002 transitioned submitted→`onboarding` with reviewed_by + reviewed_at stamped. **Cross-table propagation genuine**: the contractor master record itself transitioned to `onboarding` with onboarding_started_at stamped in the same atomic execution — lifecycle state doesn't drift between application and master records.

## Auto-instantiated onboarding structure byte-confirmed

The review transition doesn't merely flip status — it **instantiates the onboarding task structure**: insurance + registration tasks created byte-exact at the review timestamp, each carrying required_document_type linkage (document-evidence-required task completion). The pipeline is generative: decision execution produces the downstream work structure automatically. Compare the escrow termination final-accounting generation — same estate-wide doctrine: lifecycle transitions manufacture their own evidentiary artifacts.

## Pipeline status

application submitted → reviewed → onboarding with 2 open tasks (insurance, registration). Continuing: task completion (document-required), activation gate verification.
