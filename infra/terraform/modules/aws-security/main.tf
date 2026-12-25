# KMS keys — five-key separation per owner directive + arman custody adjudication:
# data (rds), documents (s3), secrets (secrets manager), mfa-custody (envelope encryption),
# tfstate (infrastructure-plane state — T-1: tfstate under the documents key let the
# application key-plane decrypt infrastructure secrets; cross-plane exposure closed)
locals {
  key_purposes = {
    data        = "rds and general data encryption"
    documents   = "s3 document and backup encryption"
    secrets     = "secrets manager encryption"
    mfa-custody = "mfa enrollment envelope encryption — versioned key custody per adjudication"
    tfstate     = "terraform state encryption — infrastructure-plane isolation (T-1 repair)"
  }
}

resource "aws_kms_key" "this" {
  for_each                = local.key_purposes
  description             = "${var.name_prefix} ${each.key}: ${each.value}"
  deletion_window_in_days = 30 # maximum protection against accidental deletion
  enable_key_rotation     = true
  tags                    = merge(var.labels, { Name = "${var.name_prefix}-kms-${each.key}" })
}

resource "aws_kms_alias" "this" {
  for_each      = aws_kms_key.this
  name          = "alias/${var.name_prefix}-${each.key}"
  target_key_id = each.value.key_id
}

# key policy: account administration + key-use logging binding (arman adjudication).
# usage restricted per-service by iam, audited via cloudtrail data events.
data "aws_caller_identity" "current" {}

resource "aws_kms_key_policy" "this" {
  for_each = aws_kms_key.this
  key_id   = each.value.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "account-administration"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action   = "kms:*"
        Resource = "*"
      },
      {
        Sid    = "service-use-via-iam"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action = [
          "kms:Encrypt", "kms:Decrypt", "kms:ReEncrypt*",
          "kms:GenerateDataKey*", "kms:DescribeKey"
        ]
        Resource = "*"
        Condition = {
          StringEquals = { "aws:PrincipalAccount" = data.aws_caller_identity.current.account_id }
        }
      }
    ]
  })
}

# secrets manager — secret shells only. values are populated through controlled
# rotation procedures, never through terraform state.
resource "aws_secretsmanager_secret" "db_app_runtime" {
  name        = "${var.name_prefix}/${var.environment}/db/app-runtime"
  description = "application runtime database credentials"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-app-runtime" })
}

resource "aws_secretsmanager_secret" "db_migration" {
  name        = "${var.name_prefix}/${var.environment}/db/migration"
  description = "migration owner database credentials — controlled execution only"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-migration" })
}

resource "aws_secretsmanager_secret" "session_signing" {
  name        = "${var.name_prefix}/${var.environment}/auth/session-signing"
  description = "session signing keys — independent per owner directive"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-session-signing" })
}

resource "aws_secretsmanager_secret" "webhook_signing" {
  name        = "${var.name_prefix}/${var.environment}/auth/webhook-signing"
  description = "webhook signing secrets — independent per owner directive"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-webhook-signing" })
}

resource "aws_secretsmanager_secret" "mfa_custody" {
  name        = "${var.name_prefix}/${var.environment}/auth/mfa-custody"
  description = "mfa enrollment envelope key references — versioned custody"
  kms_key_id  = aws_kms_key.this["mfa-custody"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-mfa-custody" })
}

# actor-lane runtime credential shells — per migration 0223 role-derived actor identity
# and lib/db.ts lane expectation. Values are populated ONLY through the controlled
# rotation/provisioning procedure (docs/PHASE13_ACTOR_LANE_CREDENTIAL_CUSTODY.md),
# never through terraform state. Shell-first wiring is deliberate: the custody path
# exists before first deployment so provisioning writes into governed shells rather
# than ad-hoc secrets.
resource "aws_secretsmanager_secret" "db_runtime_management" {
  name        = "${var.name_prefix}/${var.environment}/db/runtime-management"
  description = "management actor-lane database credential (lpos_runtime_management) — controlled rotation only"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-runtime-management" })
}

resource "aws_secretsmanager_secret" "db_runtime_contractor" {
  name        = "${var.name_prefix}/${var.environment}/db/runtime-contractor"
  description = "contractor actor-lane database credential (lpos_runtime_contractor) — controlled rotation only"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-runtime-contractor" })
}

resource "aws_secretsmanager_secret" "db_runtime_anonymous" {
  name        = "${var.name_prefix}/${var.environment}/db/runtime-anonymous"
  description = "anonymous actor-lane database credential (lpos_runtime_anonymous) — controlled rotation only"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-runtime-anonymous" })
}

resource "aws_secretsmanager_secret" "db_runtime_system" {
  name        = "${var.name_prefix}/${var.environment}/db/runtime-system"
  description = "system actor-lane database credential (lpos_runtime_system) — controlled rotation only"
  kms_key_id  = aws_kms_key.this["secrets"].arn
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-runtime-system" })
}
