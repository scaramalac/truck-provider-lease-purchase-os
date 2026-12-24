output "db_instance_endpoint" { value = aws_db_instance.this.endpoint }
output "db_instance_arn" { value = aws_db_instance.this.arn }
output "db_name" { value = aws_db_instance.this.db_name }
output "master_user_secret_arn" {
  value       = aws_db_instance.this.master_user_secret[0].secret_arn
  description = "secretsmanager arn of the RDS-managed master credential — input to the controlled rotation procedure; never readable through terraform state"
}
