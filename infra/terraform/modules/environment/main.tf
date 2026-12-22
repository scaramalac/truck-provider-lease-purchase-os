locals {
  environment_labels = {
    environment         = var.environment
    data_classification = var.synthetic_data_only ? "synthetic-or-anonymized-only" : "mixed-requires-separate-approval"
    activation_enabled  = "false"
    managed_by          = "phase13-infrastructure-skeleton"
  }

  environment_contract = {
    environment              = var.environment
    app_url                  = var.app_url
    region                   = var.region
    secret_namespace         = var.secret_namespace
    synthetic_data_only      = var.synthetic_data_only
    activation_enabled       = var.activation_enabled
    backup_retention_days    = var.backup_retention_days
    monthly_cost_ceiling_usd = var.monthly_cost_ceiling_usd
    labels                   = local.environment_labels
  }
}
