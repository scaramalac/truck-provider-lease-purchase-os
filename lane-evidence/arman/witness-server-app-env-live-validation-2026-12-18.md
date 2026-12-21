# ARMAN — server-app-env UI witness live validation addendum (2026-12-18)

**Reviewer:** Arman, independent non-implementer lane.  
**Object under test:** v3 staged witness patch, specifically `witness-server-app-env-ui.mjs` and the `freeze-journal.mjs witness --kind server-app-env` integration.  
**Base checkout:** disposable clone `arman-patch-revalidate-v2-2026-12-18` at `0fc578849fe06b51902d9c24c48f7d954f12a118`, with the v3 patch applied in the working tree.  
**Result:** live positive path **PASS** for the mechanism, plus two live fail-closed negative controls. This is mechanism validation only, not a binding-run certification.

## Bottom line

The previously unexecuted live positive path is no longer uncertified as a mechanism:

1. a real Next.js dev server was started from the patched disposable checkout;
2. the witness authenticated through the owner login/MFA flow against a disposable copied synthetic database;
3. it reached `/dashboard`;
4. it extracted exactly one server-rendered environment badge: `development`;
5. the journal integration recorded `serverAppEnv="development"` as a machine witness;
6. journal chain verification returned `chainIntact: true`;
7. wrong-credential and server-down invocations failed closed nonzero.

The extracted value matches the server `.env` setting `APP_ENV=development`. The server-side wiring remains the unmodified product line in `app/(authenticated)/layout.tsx` passing `process.env.APP_ENV ?? 'development'` into `AppShell` as `environment` (layout sha256 below).

## Exact code/data identity

| object | identity |
|---|---|
| base commit | `0fc578849fe06b51902d9c24c48f7d954f12a118` |
| `witness-server-app-env-ui.mjs` | sha256 `2d1fe9e3968db542ea70bf25e59bb8f999ed821448874c42265b74fb52fb26b5` |
| `freeze-journal.mjs` | sha256 `ca66e9ecaac347d0a9a6de7f815f2789d03af63a973bcae8e52852321ec4bf64` |
| `harness2.mjs` | sha256 `13a81910048d8ff0d349dc79be341ea7223d9bcf1a88bdac0fabd0a01e01eda6` |
| `app/(authenticated)/layout.tsx` | sha256 `7f3c2e1dc5fb712d86301e55385c74770a5b59d46791ee1a3697f221ad17e7c4`, unmodified in disposable checkout |
| Node | `v24.15.0` |
| npm | `11.12.1` |
| git | `2.56.1.windows.2` |
| server | Next.js `16.5.1` dev server, loopback port 3110 |

Database handling:

- source database: `lease_purchase_os_rc_7f33a19f` (245 MB, zero active connections before copy)
- positive-path disposable copy: `lease_purchase_os_arman_uiw_rc_232615`
- initial wrong-source disposable copy: `lease_purchase_os_arman_uiw_225727`
- both scratch databases were left in place for forensic review; no shared database was intentionally mutated

Containment proof after execution, counted as confirmed MFA enrollments for `info@truckprovider.com`:

```text
lease_purchase_os_rc_7f33a19f 0
lease_purchase_os_arman_uiw_rc_232615 1
lease_purchase_os_arman_uiw_225727 0
```

The `1` in the positive-path copy is expected: the owner login flow performed MFA setup in that disposable database. The source database remained `0`, so the mutation did not leak into the shared source copy.

## Positive direct-helper execution

Command shape, with secrets supplied through local files/environment and never written to evidence:

```bash
node lane-evidence/atlas/uat-execution/harness/witness-server-app-env-ui.mjs
```

Relevant environment: loopback `UAT_BASE_URL`, disposable `UAT_DB_NAME`, explicit local `UAT_PSQL_BIN`, outside-repo `UAT_OUTPUT_DIR`, owner password through `UAT_OWNER_PW_FILE`.

Result: exit `0`.

Raw stdout artifact: `lane-evidence/arman/arman-server-app-env-ui-live-2026-12-18.log`  
sha256 `19c948b254d884eb3d7158808c950a5eda89a956a98122d8cd7e2fc636af3b8b`

```json
{"artifactType":"server-app-env-ui-witness/1","observedAt":"2026-12-18T07:31:09.325Z","mechanism":"authenticated AppShell server-rendered environment badge extraction","baseUrl":"http://127.0.0.1:3110","pageUrl":"http://127.0.0.1:3110/dashboard","serverRenderedEnvironment":"development","exactEnvironmentSpanCount":1,"syntheticDevelopmentEvidenceOnly":true}
```

## Positive freeze-journal integration execution

A fresh journal was initialized at the validation base pin and the actual patched witness command was executed:

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs init \
  --file scratch/arman-uiw-freeze-journal.json \
  --pin 0fc578849fe06b51902d9c24c48f7d954f12a118 \
  --db lease_purchase_os_arman_uiw_rc_232615 \
  --run-id bbbb2222-cccc-4222-8222-222222222222
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/arman-uiw-freeze-journal.json --kind server-app-env
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs verify \
  --file scratch/arman-uiw-freeze-journal.json
```

Raw log: `lane-evidence/arman/arman-server-app-env-journal-live-2026-12-18.log`  
sha256 `253f35ad617dbeff7236fce8cad293ccb25c24286ddcc58ac3997a0fda3902d2`

```text
witnessed: serverAppEnv = "development"
{
 "chainIntact": true,
 "entries": 1,
 "state": {
  "serverAppEnv": "development"
 }
}
```

Copied journal artifact: `lane-evidence/arman/arman-server-app-env-live-journal-2026-12-18.json`  
sha256 `3f34a834ba8bb4435965e1621409d2c6e6b063306302b303c381ff932db484a1`

The journal entry has `witness.type="machine"`, `witness.kind="server-app-env"`, command `authenticated server-rendered AppShell environment badge observation`, page URL `/dashboard`, and exactly one environment span.

## Live negative controls

### Wrong credential/database boundary

The first attempt used a database copied from `lease_purchase_os`, whose owner password hash did not match the available controlled owner-password file. The helper repeatedly received `invalid` login results and exited nonzero:

```text
server-app-env UI witness fails closed: loginOwnerAs exhausted attempts
```

Artifacts:

- stdout `arman-server-app-env-ui-live-wrongdb-negative-2026-12-18.log`, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (empty)
- stderr `arman-server-app-env-ui-live-wrongdb-negative-2026-12-18.stderr`, sha256 `f534937001b24d0fd93b06e874ea129576e298bbc4a98cbaff272a0a0b9545f0`

This was not a witness defect: bcrypt comparison was used locally to identify that the controlled password matched `lease_purchase_os_rc_7f33a19f`, not the first source database. The positive run therefore used a fresh disposable copy of the correct source database.

### Server down

After the positive evidence was captured, the server process was terminated and the helper was run again. It exited `1` with connection refused:

```text
server-app-env UI witness fails closed: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:3110/login
```

Artifacts:

- stdout `arman-server-app-env-ui-serverdown-negative-2026-12-18.log`, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (empty)
- stderr `arman-server-app-env-ui-serverdown-negative-2026-12-18.stderr`, sha256 `eb7be50a4f2167b2bd349dbb7fa6818486af1a579db243f2704502e830092830`

## Setup evidence and Windows/Next gotcha

Raw server log: `lane-evidence/arman/arman-server-app-env-live-server-log-2026-12-18.log`  
sha256 `62fab8a3f0462689f224fdd1842ee2a1a795d4c0add3b5bb4830a11450ab23ef`

Containment/version note: `lane-evidence/arman/arman-server-app-env-live-containment-2026-12-18.txt`  
sha256 `b681f11c412951229cc7feb5ff6bee21a1181ffb917cd6ada162092662d7b688`

Operationally relevant reproduction gotcha: a `node_modules` junction pointing outside the disposable checkout was insufficient. Next/Turbopack rejected resolution because the package tree resolved outside the workspace root, producing missing dev-manifest 500s. The server only became valid after copying the exact `node_modules` tree into the disposable checkout (package-lock hashes matched exactly). This is setup evidence, not a product verdict.

## Honest scope

This addendum certifies only the live mechanism:

- PASS: authenticated extraction can execute end-to-end against a real local server and database copy.
- PASS: journal integration records the extracted value as a machine witness and preserves chain integrity.
- PASS: wrong-login and server-down paths fail closed nonzero.

It does **not** certify:

- a production build or `next start` path (this was a dev server);
- every `APP_ENV` value (only `development` was live-exercised);
- fresh disposable-database provisioning, migration truth, or any other binding-run gate;
- exact-pin/server identity for a future binding run;
- the still-open exact-worktree and git-executable trust boundaries documented in the exact-worktree report/adjudication input.

No product or harness bytes were committed. All evidence is confined to `lane-evidence/arman/`.
