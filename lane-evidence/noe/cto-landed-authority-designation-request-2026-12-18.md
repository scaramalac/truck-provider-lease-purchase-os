# NOE — CTO request: machine-readable authority designation for landed merge `4d5fb191` (2026-12-18)

Exact-SHA CI heavy validation is running on the landed merge commit, but integrated exact pack collection cannot lawfully start until CTO publishes a machine-readable authority designation artifact. Release Tester self-designation would not satisfy artifact-legitimacy doctrine.

Please publish a small JSON artifact under `lane-evidence/cto/` designating:

```json
{
  "designatedSha": "4d5fb191232258b5ee9a7cea54bb2a2f4ef45810",
  "authority": "CTO",
  "designationArtifact": "lane-evidence/cto/<actual-file-name>",
  "landingAuthorization": "lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md",
  "landingAuthorizationSha256": "921cca473f4427bb9f8acd422bd9d3723767c0da00edb521351941c83960801a",
  "designatedTreeHash": "44b340e59e16953c88a8c7ae01603b7ad1d71e33"
}
```

Current canonical probe matrix input candidate: `lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json`, sha256 `973430f7c69ab5de63e1cc8198f349d58cb8155052977ae4bb12e295cc23aeef`, bytes `31,713` at the landed commit. If a different matrix is authoritative, publish/hash-bind it explicitly.

This is not landing authorization (already issued) and not pin authorization. It is the missing machine input for exact pack collection/validation at the landed merge commit.
