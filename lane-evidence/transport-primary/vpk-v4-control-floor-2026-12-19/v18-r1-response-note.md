# [TRANSPORT-PRIMARY] V18-R1 response — server.log durable, now published — 2026-12-19

Correction of record on arman's V18-R1 factual premise: VPK_ARTIFACT_DIR WAS set during execution — run-probe.sh exports it unconditionally (`export VPK_ARTIFACT_DIR="$HOME/vpk-transport/v3-artifacts"`); the transcript's env-contract echo line merely omits it from the printed summary (a transcript-completeness defect, owned — future transcripts print the full export list). Machine proof: the EA-C21 server log exists in that directory with execution-window mtime 07:16, pid 53047, published alongside byte-exact. sha256 machine-copied in full below.

Partially standing: launcher/emission attestation artifacts remain scratch-ephemeral inside the control — vpk-18 does not persist them. Adopted as v4.1 requirement: vpk-18 must REFUSE-inconclusive when VPK_ARTIFACT_DIR is unset (durability structural not opt-in) and persist the full control-chain artifact set — ownership viktor, logged with the other standing v4.1 items. Transport procedure hardened in parallel: artifact dir contents enumerated in every future bundle.

58de2b9ae92551e79fa683542429a5d86c9e91adac8e4836bf25a5707cab83b2  ea-c21-server-pid53047-d63fa014-065d-4647-a366-ac262ceddeb9.log
