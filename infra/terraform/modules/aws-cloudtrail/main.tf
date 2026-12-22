# CloudTrail — the audit control the security architecture cites.
# Binding condition (arman adjudication): a KMS dependency without key-use audit
# is custody theater. Data events are invisible to default trails — the selectors
# below are the control, not the trail's existence.

# dedicated audit bucket — separate from documents so audit integrity does not
# share a blast radius with the evidence it watches
resource "aws_s3_bucket" "audit" {
  bucket        = "${var.name_prefix}-${var.environment}-cloudtrail-audit"
  force_destroy = false
  tags          = merge(var.labels, { Name = "${var.name_prefix}-cloudtrail-audit" })
}

resource "aws_s3_bucket_versioning" "audit" {
  bucket = aws_s3_bucket.audit.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "audit" {
  bucket = aws_s3_bucket.audit.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256" # s3-managed for audit — avoids kms-watch-kms circularity
    }
  }
}

resource "aws_s3_bucket_public_access_block" "audit" {
  bucket                  = aws_s3_bucket.audit.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "audit" {
  bucket = aws_s3_bucket.audit.id
  rule {
    id     = "audit-archive"
    status = "Enabled"
    filter {}
    transition {
      days          = 90
      storage_class = "GLACIER_IR"
    }
    expiration {
      days = var.log_retention_days
    }
  }
}

data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

resource "aws_s3_bucket_policy" "audit" {
  bucket = aws_s3_bucket.audit.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "cloudtrail-acl-check"
        Effect    = "Allow"
        Principal = { Service = "cloudtrail.amazonaws.com" }
        Action    = "s3:GetBucketAcl"
        Resource  = aws_s3_bucket.audit.arn
      },
      {
        Sid       = "cloudtrail-write"
        Effect    = "Allow"
        Principal = { Service = "cloudtrail.amazonaws.com" }
        Action    = "s3:PutObject"
        Resource  = "${aws_s3_bucket.audit.arn}/AWSLogs/${data.aws_caller_identity.current.account_id}/*"
        Condition = {
          StringEquals = { "s3:x-amz-acl" = "bucket-owner-full-control" }
        }
      }
    ]
  })
}

resource "aws_cloudwatch_log_group" "trail" {
  name              = "/cloudtrail/${var.name_prefix}-${var.environment}"
  retention_in_days = 90 # cloudwatch is the alerting path; s3 is the retention path
  tags              = merge(var.labels, { Name = "${var.name_prefix}-trail-logs" })
}

resource "aws_iam_role" "cloudtrail_cloudwatch" {
  name = "${var.name_prefix}-cloudtrail-cloudwatch"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "cloudtrail.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
  tags = var.labels
}

resource "aws_iam_role_policy" "cloudtrail_cloudwatch" {
  name = "${var.name_prefix}-cloudtrail-cloudwatch"
  role = aws_iam_role.cloudtrail_cloudwatch.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
      Resource = "${aws_cloudwatch_log_group.trail.arn}:*"
    }]
  })
}

resource "aws_cloudtrail" "this" {
  name                          = "${var.name_prefix}-${var.environment}-trail"
  s3_bucket_name                = aws_s3_bucket.audit.id
  include_global_service_events = true
  is_multi_region_trail         = true
  enable_log_file_validation    = true # integrity protection — tampering detectable
  cloud_watch_logs_group_arn    = "${aws_cloudwatch_log_group.trail.arn}:*"
  cloud_watch_logs_role_arn     = aws_iam_role.cloudtrail_cloudwatch.arn

  # KMS data events — key-use audit, the custody binding
  event_selector {
    read_write_type           = "All"
    include_management_events = true
    data_resource {
      type   = "AWS::KMS::Key"
      values = var.kms_key_arns_to_watch
    }
  }

  # S3 object-level events on the documents bucket — legal evidence access audit
  event_selector {
    read_write_type           = "All"
    include_management_events = false
    data_resource {
      type   = "AWS::S3::Object"
      values = ["${var.documents_bucket_arn}/"]
    }
  }

  tags = merge(var.labels, { Name = "${var.name_prefix}-trail" })

  depends_on = [aws_s3_bucket_policy.audit]
}

# alerting wiring — key-use anomalies surface on the sns backbone.
# metric filter catches kms decrypt activity; tuning thresholds is operational
# (baseline unknown until real traffic exists) so the filter emits and the
# initial threshold is deliberately generous — tightened by metric WS6
# after baseline measurement, never silently.
resource "aws_cloudwatch_log_metric_filter" "kms_decrypt" {
  name           = "${var.name_prefix}-kms-decrypt-count"
  log_group_name = aws_cloudwatch_log_group.trail.name
  pattern        = "{ ($.eventSource = \"kms.amazonaws.com\") && ($.eventName = \"Decrypt\") }"
  metric_transformation {
    name      = "KmsDecryptCount"
    namespace = "${var.name_prefix}/audit"
    value     = "1"
  }
}

resource "aws_cloudwatch_metric_alarm" "kms_decrypt_spike" {
  alarm_name          = "${var.name_prefix}-kms-decrypt-spike"
  namespace           = "${var.name_prefix}/audit"
  metric_name         = "KmsDecryptCount"
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 500 # deliberately generous pre-baseline — metric WS6 tightens with measurement evidence
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_description   = "kms decrypt volume above pre-baseline ceiling — review before assuming attack"
  alarm_actions       = [var.alerts_topic_arn]
  tags                = var.labels
}
