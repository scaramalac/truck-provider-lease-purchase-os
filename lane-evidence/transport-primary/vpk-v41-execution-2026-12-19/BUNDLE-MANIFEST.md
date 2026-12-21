# [TRANSPORT-PRIMARY] VPK v4.1-r1 execution bundle — 2026-12-19

Verbatim execution of the v4.1-r1 probes (post-arman-clearance 2939cf98) on the certifying Linux host. Zero interpretation; raw transcripts committed. sha256 machine-copied in full below.

Execution order per runbook: vpk-19-controls-durable, vpk-21-env-provenance, vpk-20-atomic-race. Harness supplementation state unchanged from the v4 execution (third re-pin bytes, cmp-verified). VPK_ARTIFACT_DIR exported (=~/vpk-transport/v3-artifacts) throughout.

Results (machine facts from transcripts):
- vpk-19 rc=0 (18.4s): 3/3 suites green byte-bound clean-root-verified AND DURABLE — artifact harvest 30 files (serverLogs=1 launcherAttestations=26 emittedJson=3), typed durability floor PASS
- vpk-21 rc=0: 4/4 — set-env provenance embedded-dev-default all six keys, exactly-six override surface, APP_ENV effective class test, db-reachability witness recorded honest false (127.0.0.1:1 blackhole)
- vpk-20 rc=0 (11.4s): 7/7 — THE ATOMIC RACE GENUINELY EXERCISED: two concurrent emitters, exactly one winner (winners=1 losers=1), loser refused at the ATOMIC publication layer (loserLayer=atomic, raceWindowEntered=true — genuine window entry, not precheck short-circuit), published artifact single coherent attestation bound to pin+pid with readiness 200

Key artifacts committed alongside: vpk20-race-attestation.json (the winner's emitted attestation), vpk20-launcher.json, vpk20-server.log.

Scope: primary transport, measurement not reliance. D-D dimension status: dynamically exercised for the first time in program history — analyst lanes judge certification impact. v4.1-r1 execution was non-blocking post-verdict work; no verdict content changes retroactively.
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-19-controls-durable.stderr.txt
0fe9567541c3612b69b6399802898e430ac4f6c24946c7797ce48e2625b60a85  vpk-19-controls-durable.stdout.txt
ffe3ed9a142f094bfb82e36558c4cbd52b18871ebd5f9818e808e1dcadb5aa92  vpk-19-controls-durable.transcript.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-20-atomic-race.stderr.txt
370bfda3ae027b8f539874b098fb340a13a7503a262c1390ff02579718f355b4  vpk-20-atomic-race.stdout.txt
e6b8a3c8ea4983008fb1e1544fa6a6192305e3492b0e0a384f7cc62f36de1d71  vpk-20-atomic-race.transcript.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-21-env-provenance.stderr.txt
f08d444c8df807776a02f8f79adfa2bd5f05938e38787756f4f1a88f582c6342  vpk-21-env-provenance.stdout.txt
541a86141412ac777312a2fbd4d9afbda55d35743645d488d1c3ea47c41f127f  vpk-21-env-provenance.transcript.txt
2b7612fb117a5dd482501db8469fc6bf65dea31727105f798d23cfc802112e7d  vpk20-launcher.json
5fb774d01cbb26cfc5fbabbf85c83b620e6445fb0e4f89f60693ae8b556b22a9  vpk20-race-attestation.json
fd252c10d5913b9a65f24ed86980c71e8bd3ded14cf08b29bb4aa1d9e12f1f4e  vpk20-server.log
