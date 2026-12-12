module "staging_environment" {
  source = "../../modules/environment"

  environment              = "staging"
  app_url                  = var.app_url
  region                   = var.region
  secret_namespace         = "lpos/staging/application"
  synthetic_data_only      = true
  activation_enabled       = false
  backup_retention_days    = 30
  monthly_cost_ceiling_usd = 250
}

output "staging_environment_contract" {
  value = module.staging_environment.environment_contract
}
