# owner directive: five alert thresholds, EMAIL ONLY, no auto-actions.
# budgets never shut anything down — they inform. explicit owner text:
# "Do not automatically shut down production financial systems, databases
# or security services solely because a budget alert fires."
resource "aws_budgets_budget" "monthly_total" {
  for_each     = toset(var.thresholds_usd)
  name         = "${var.name_prefix}-monthly-alert-${each.value}"
  budget_type  = "COST"
  limit_amount = each.value
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  cost_filter {
    name   = "RecordType"
    values = ["Usage"]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.alert_email]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.alert_email]
  }
}

# anomaly detection — catches unexpected spikes faster than fixed thresholds
resource "aws_ce_anomaly_monitor" "service" {
  name              = "${var.name_prefix}-service-anomaly"
  monitor_type      = "DIMENSIONAL"
  monitor_dimension = "SERVICE"
}

resource "aws_ce_anomaly_subscription" "alerts" {
  name             = "${var.name_prefix}-anomaly-alerts"
  frequency        = "DAILY"
  monitor_arn_list = [aws_ce_anomaly_monitor.service.arn]
  subscriber {
    type    = "EMAIL"
    address = var.alert_email
  }
  threshold_expression {
    dimension {
      key           = "ANOMALY_TOTAL_IMPACT_ABSOLUTE"
      values        = ["10"] # dollar impact floor — ignore sub-$10 noise
      match_options = ["GREATER_THAN_OR_EQUAL"]
    }
  }
}
