# sns alerting backbone — email-only at pilot (owner directive: alerts inform, never auto-act)
resource "aws_sns_topic" "alerts" {
  name = "${var.name_prefix}-${var.environment}-alerts"
  tags = merge(var.labels, { Name = "${var.name_prefix}-alerts" })
}

# M-1 dead-alert-plane repair (2026-12-23): a topic without a resource policy is a dead
# channel — cloudwatch alarms, eventbridge rules and rds event subscriptions all publish
# through SERVICE principals that must be explicitly granted. terraform validate cannot see
# cross-service authorization (offline-validation blindness, third independent demonstration);
# existence-of-wiring is not evidence-of-function. Scoped by SourceAccount to the owner account.
data "aws_caller_identity" "current" {}

data "aws_iam_policy_document" "alerts_topic_policy" {
  statement {
    sid    = "AllowCloudWatchAlarmsPublish"
    effect = "Allow"
    principals {
      type        = "Service"
      identifiers = ["cloudwatch.amazonaws.com"]
    }
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.alerts.arn]
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceAccount"
      values   = [data.aws_caller_identity.current.account_id]
    }
  }
  statement {
    sid    = "AllowEventBridgePublish"
    effect = "Allow"
    principals {
      type        = "Service"
      identifiers = ["events.amazonaws.com"]
    }
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.alerts.arn]
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceAccount"
      values   = [data.aws_caller_identity.current.account_id]
    }
  }
  statement {
    sid    = "AllowRdsEventSubscriptionPublish"
    effect = "Allow"
    principals {
      type        = "Service"
      # transport-primary FAIL verdict (correct): RDS event notifications publish as
      # events.rds.amazonaws.com per AWS documentation (USER_Events.GrantingPermissions) —
      # rds.amazonaws.com is the control-plane principal and cannot publish event
      # subscription notifications. the original grant was a dead permission path.
      identifiers = ["events.rds.amazonaws.com"]
    }
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.alerts.arn]
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceAccount"
      values   = [data.aws_caller_identity.current.account_id]
    }
  }
}

resource "aws_sns_topic_policy" "alerts" {
  arn    = aws_sns_topic.alerts.arn
  policy = data.aws_iam_policy_document.alerts_topic_policy.json
}

resource "aws_sns_topic_subscription" "alerts_email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

# --- ecs health: service instability + task failures ---
resource "aws_cloudwatch_metric_alarm" "ecs_cpu_high" {
  alarm_name  = "${var.name_prefix}-ecs-cpu-high"
  namespace   = "AWS/ECS"
  metric_name = "CPUUtilization"
  dimensions = {
    ClusterName = var.ecs_cluster_name
    ServiceName = var.ecs_service_name
  }
  statistic           = "Average"
  period              = 300
  evaluation_periods  = 3
  threshold           = 85
  comparison_operator = "GreaterThanThreshold"
  alarm_description   = "ecs service sustained high cpu — investigate before scaling"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  ok_actions          = [aws_sns_topic.alerts.arn]
  tags                = var.labels
}

resource "aws_cloudwatch_metric_alarm" "alb_unhealthy_hosts" {
  alarm_name          = "${var.name_prefix}-alb-unhealthy-hosts"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "UnHealthyHostCount"
  dimensions          = { LoadBalancer = var.alb_arn_suffix }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 2
  threshold           = 0
  comparison_operator = "GreaterThanThreshold"
  alarm_description   = "no healthy targets — service down"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  tags                = var.labels
}

resource "aws_cloudwatch_metric_alarm" "alb_5xx" {
  alarm_name          = "${var.name_prefix}-alb-5xx"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "HTTPCode_ELB_5XX_Count"
  dimensions          = { LoadBalancer = var.alb_arn_suffix }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 2
  threshold           = 10
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  tags                = var.labels
}

# --- rds health: storage + connections + cpu ---
resource "aws_cloudwatch_metric_alarm" "rds_free_storage" {
  alarm_name          = "${var.name_prefix}-rds-free-storage-low"
  namespace           = "AWS/RDS"
  metric_name         = "FreeStorageSpace"
  dimensions          = { DBInstanceIdentifier = var.db_instance_id }
  statistic           = "Minimum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 2147483648 # 2 GiB bytes
  comparison_operator = "LessThanThreshold"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  tags                = var.labels
}

resource "aws_cloudwatch_metric_alarm" "rds_cpu_high" {
  alarm_name          = "${var.name_prefix}-rds-cpu-high"
  namespace           = "AWS/RDS"
  metric_name         = "CPUUtilization"
  dimensions          = { DBInstanceIdentifier = var.db_instance_id }
  statistic           = "Average"
  period              = 300
  evaluation_periods  = 3
  threshold           = 80
  comparison_operator = "GreaterThanThreshold"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  tags                = var.labels
}

# --- application error detection: ERROR lines in app logs ---
resource "aws_cloudwatch_log_metric_filter" "app_errors" {
  name           = "${var.name_prefix}-app-errors"
  log_group_name = var.log_group_name
  pattern        = "ERROR"
  metric_transformation {
    name      = "AppErrorCount"
    namespace = "${var.name_prefix}/app"
    value     = "1"
  }
}

resource "aws_cloudwatch_metric_alarm" "app_errors" {
  alarm_name          = "${var.name_prefix}-app-errors"
  namespace           = "${var.name_prefix}/app"
  metric_name         = "AppErrorCount"
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 20
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_description   = "elevated application error rate"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  tags                = var.labels
}

# --- R6-1: backup-failure tripwire (RPO-5min control's only detection) ---
# RDS event subscription: instance backup/maintenance failure events -> alerts topic.
resource "aws_db_event_subscription" "backup_failures" {
  name        = "${var.name_prefix}-backup-failures"
  sns_topic   = aws_sns_topic.alerts.arn
  source_type = "db-instance"
  source_ids  = [var.db_instance_id]
  # failure covers automated-backup failure; backup covers backup start/stop notices
  event_categories = ["failure", "backup"]
  tags             = var.labels
}

# --- R6-3: security control-plane events (audit-plane seizure detection) ---
# Single EventBridge rule over CloudTrail management API calls covering the
# highest-severity security-shaped operational events for a legal-evidence system:
#   cloudtrail StopLogging        -> audit blind; evidence integrity incident
#   kms DisableKey/ScheduleKeyDeletion/PutKeyPolicy -> data-plane seizure, compromise, or principal-injection signal
#   s3 object-lock/public-access-block config mutation -> evidence-store integrity drift
resource "aws_cloudwatch_event_rule" "security_control_plane" {
  name        = "${var.name_prefix}-security-control-plane"
  description = "security control-plane mutations — audit/kms/object-lock drift"
  event_pattern = jsonencode({
    source      = ["aws.cloudtrail", "aws.kms", "aws.s3"]
    detail-type = ["AWS API Call via CloudTrail"]
    detail = {
      eventName = [
        "StopLogging",
        "DeleteTrail",
        "UpdateTrail",
        "PutEventSelectors",
        "DisableKey",
        "ScheduleKeyDeletion",
        "PutKeyPolicy",
        "PutBucketObjectLockConfiguration",
        "PutPublicAccessBlock",
        "DeletePublicAccessBlock",
        "PutBucketVersioning"
      ]
    }
  })
  tags = var.labels
}

resource "aws_cloudwatch_event_target" "security_control_plane_sns" {
  rule      = aws_cloudwatch_event_rule.security_control_plane.name
  target_id = "alerts-sns"
  arn       = aws_sns_topic.alerts.arn
}
