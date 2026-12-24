# WS1-D1 fix: static final-snapshot names collide on the second destroy of any same-prefix
# environment (staging/validation rebuild cycles; prod/staging share the lpos prefix).
# random_id is stable for the environment's lifetime but regenerates on rebuild,
# so every destroy produces a unique snapshot identifier.
resource "random_id" "final_snapshot" {
  byte_length = 4
}

resource "aws_db_subnet_group" "this" {
  name       = "${var.name_prefix}-db-subnets"
  subnet_ids = var.data_subnet_ids
  tags       = merge(var.labels, { Name = "${var.name_prefix}-db-subnets" })
}

resource "aws_db_parameter_group" "this" {
  name   = "${var.name_prefix}-pg16"
  family = "postgres16"
  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }
  parameter {
    name  = "log_statement"
    value = "ddl" # ddl-only logging: no financial parameter values in logs
  }
  tags = merge(var.labels, { Name = "${var.name_prefix}-pg16-params" })
}

resource "aws_db_instance" "this" {
  identifier     = "${var.name_prefix}-postgres"
  engine         = "postgres"
  engine_version = "16"
  instance_class = var.instance_class

  allocated_storage     = var.allocated_storage_gb
  max_allocated_storage = var.max_allocated_storage_gb
  storage_type          = "gp3"
  storage_encrypted = true
  kms_key_id        = var.kms_key_arn

  db_name  = "lease_purchase_os"
  username = var.master_username
  password = var.master_password

  db_subnet_group_name   = aws_db_subnet_group.this.name
  vpc_security_group_ids = [var.db_sg_id]
  parameter_group_name   = aws_db_parameter_group.this.name
  publicly_accessible    = false
  multi_az               = var.multi_az

  backup_retention_period  = var.backup_retention_days
  backup_window            = "06:00-06:30"
  maintenance_window       = "sun:07:00-sun:07:30"
  copy_tags_to_snapshot    = true
  delete_automated_backups = false

  deletion_protection       = var.deletion_protection
  skip_final_snapshot       = false
  final_snapshot_identifier = "${var.name_prefix}-final-${random_id.final_snapshot.hex}"

  performance_insights_enabled          = true
  performance_insights_retention_period = 7
  enabled_cloudwatch_logs_exports       = ["postgresql"]

  tags = merge(var.labels, { Name = "${var.name_prefix}-postgres" })
}
