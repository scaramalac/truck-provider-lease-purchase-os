output "kms_key_arns" { value = { for k, v in aws_kms_key.this : k => v.arn } }
output "data_key_arn" { value = aws_kms_key.this["data"].arn }
output "documents_key_arn" { value = aws_kms_key.this["documents"].arn }
output "secrets_key_arn" { value = aws_kms_key.this["secrets"].arn }
output "mfa_custody_key_arn" { value = aws_kms_key.this["mfa-custody"].arn }
output "tfstate_key_arn" { value = aws_kms_key.this["tfstate"].arn }
output "db_app_runtime_secret_arn" { value = aws_secretsmanager_secret.db_app_runtime.arn }
output "db_migration_secret_arn" { value = aws_secretsmanager_secret.db_migration.arn }
output "all_secret_arns" {
  value = [
    aws_secretsmanager_secret.db_app_runtime.arn,
    aws_secretsmanager_secret.db_migration.arn,
    aws_secretsmanager_secret.session_signing.arn,
    aws_secretsmanager_secret.webhook_signing.arn,
    aws_secretsmanager_secret.mfa_custody.arn,
  ]
}
output "session_signing_secret_arn" { value = aws_secretsmanager_secret.session_signing.arn }
output "webhook_signing_secret_arn" { value = aws_secretsmanager_secret.webhook_signing.arn }
output "mfa_custody_secret_arn" { value = aws_secretsmanager_secret.mfa_custody.arn }
