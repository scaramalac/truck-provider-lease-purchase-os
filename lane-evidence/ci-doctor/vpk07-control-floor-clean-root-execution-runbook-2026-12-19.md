# vpk-07 control-floor re-execution — clean exact-pin-root procedure

**Date:** 2026-12-19T07:10Z  
**Lane:** ci-doctor  
**Status:** transport-procedure input only; no probe/oracle byte mutation proposed here

## Why a procedure is necessary

vpk-07 resolves the control harness relative to the probe file location. `positive-controls-env-attestation.mjs` then resolves `REPO` relative to that harness and requires `.next/BUILD_ID` plus `node_modules`. Therefore the execution root is part of the measurement environment.

The two procedures used so far are not acceptable final shapes:

- primary executed from a long-lived working repository, making ignored `.env` residue possible and unrecorded;
- noe first used clean detached pack checkouts lacking `.next`, then a fullclone at integration tip with a copied pin build.

After the real-launcher EA-C21 corrective, the launcher will correctly refuse dotenv residue. The control-floor execution must therefore use a clean, disposable, exact-pin root rather than a long-lived working root.

## Recommended supplemental execution shape

Use the already-disposable `VPK_REPO` pin checkout as the probe-resident root. This makes the probe, control harness, product checkout, pin, node_modules, and production build all resolve to the same root.

1. Verify target correctness:

   ```bash
   test "$(git -C "$VPK_REPO" rev-parse HEAD)" = "4d5fb191232258b5ee9a7cea54bb2a2f4ef45810"
   ```

2. Machine-inventory the complete dotenv-loadable set before execution. All eight must be absent:

   ```bash
   for f in .env .env.local .env.production .env.production.local .env.development .env.development.local .env.test .env.test.local; do
     test ! -e "$VPK_REPO/$f" || { echo "dotenv residue: $f"; exit 2; }
   done
   ```

   Record the successful empty inventory in the transcript. Do not delete or create these files as part of the control run.

3. Ensure `node_modules` and `.next/BUILD_ID` exist in `VPK_REPO`.

4. Supplement harness bytes into `VPK_REPO` exactly as before, using canonical blob extraction and sha256 verification. If the real-launcher corrective is accepted, the env-attestation control must be the third-repin bytes; until then, use whichever CTO re-pin is authoritative. Do not use working-tree copies.

5. Copy the byte-exact frozen probe file into the probe-pack path inside `VPK_REPO`:

   ```bash
   mkdir -p "$VPK_REPO/lane-evidence/viktor/probe-pack"
   git show <canon>:lane-evidence/viktor/probe-pack/vpk-07-controls.mjs > "$VPK_REPO/lane-evidence/viktor/probe-pack/vpk-07-controls.mjs"
   sha256sum "$VPK_REPO/lane-evidence/viktor/probe-pack/vpk-07-controls.mjs"
   # must equal a89635c97885991a14c57c1af9e2a718ecb97a4d5d8680d4b3596b39268caec2
   ```

   `VPK_REPO` is disposable per the pack contract; this supplementation is analogous to the already-required harness supplementation. Record both the source canon commit and resulting sha256.

6. Execute the probe from that root, not from a separate canon pack checkout:

   ```bash
   env -i PATH="$PATH" HOME="$HOME" \
     VPK_REPO="$VPK_REPO" \
     VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 \
     VPK_GIT=/usr/bin/git VPK_SS=/usr/bin/ss VPK_GETCONF=/usr/bin/getconf \
     VPK_PORT=41100 VPK_ARTIFACT_DIR="$VPK_ARTIFACT_DIR" \
     node "$VPK_REPO/lane-evidence/viktor/probe-pack/vpk-07-controls.mjs"
   ```

7. Preserve, in addition to stdout/stderr/transcript:
   - the pre-execution empty dotenv inventory output;
   - sha256 output for the supplemented control and probe files;
   - every `ea-c21-server-pid*.log` copied into `VPK_ARTIFACT_DIR` when the real-launcher corrective is under test;
   - a post-run process/port sweep.

## Expected readings

- If using current second-repin bytes (manual spawn without application env), a clean root should be expected to fail readiness. That failure is oracle defect evidence, not host flake.
- If using the proposed real-launcher corrective bytes, green requires the genuine launcher path to pass its own dotenv/env/probe gates. That is the intended control-floor meaning.
- Any failure caused by pre-existing dotenv residue is a transport-environment failure and cannot be repaired by retrying; the residue state must be machine-recorded and the checkout reset/reprovisioned.

This procedure does not modify frozen v3 pack bytes and does not authorize run-2. It only makes the already-required vpk-07 supplemental measurement target the correct, clean root.
