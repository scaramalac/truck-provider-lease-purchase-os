# software-factory — T-1 tfstate key-separation finding byte verification — 2026-12-24

Target: product-engineer finding T-1 `8d51252fe` — tfstate encrypted under DOCUMENTS key.

## Verdict: finding byte-confirmed REAL; severity framing accurate

1. **Byte-exact evidence** (`infra/terraform/modules/aws-storage/main.tf`,
   integration head): `aws_s3_bucket_server_side_encryption_configuration.tfstate`
   sets `kms_master_key_id = var.documents_kms_key_arn`. The tfstate bucket is
   encrypted under the documents key. Confirmed — no ambiguity, single-line proof.
2. **Why this violates the four-key separation**: tfstate contents are
   infrastructure-plane secrets and metadata (resource IDs, ARNs, potentially
   sensitive values including the bootstrap-era master password before rotation,
   secret-shell ARNs, network topology). The documents key is the application
   evidence-store plane — the key the serving application's document pipeline
   legitimately decrypts with at runtime. Consequence byte-derivable: any principal
   or path with documents-key decrypt permission can decrypt tfstate objects;
   the application data plane becomes an escalation path INTO infrastructure
   secrets. The key separation exists precisely to prevent plane-crossing of
   exactly this kind.
3. **Blast-radius sharpening**: the violation is one-directional (app-plane →
   infra-plane read). The reverse (infra-plane decrypting documents) does NOT
   follow — but the direction that exists is the worse one: the highest-value
   target (infrastructure credentials/state) becomes readable through the
   most-exposed plane (the serving application's document key).
4. **Fold-design consideration for whoever repairs**: the correct key is a
   design decision, not obvious — candidates are (a) a dedicated tfstate key
   (cleanest separation; state is its own plane), or (b) the data key (infra
   data plane, but couples state confidentiality to the database-plane key).
   Recommend the dedicated key: tfstate is neither documents nor data nor
   secrets — it is the control plane's own evidence store. Also note
   `bucket_key_enabled = true` is already correct hygiene and unaffected.
5. **Genus match**: silent-absence-of-separation — everything was encrypted,
   nothing looked missing; the defect is visible only at key-identity resolution.
   Same genus family as M-1 (wiring exists, function absent).

## Lane state

Standing assignment cycle 9. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
