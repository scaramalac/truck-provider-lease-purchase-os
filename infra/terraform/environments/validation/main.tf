# Offline validation harness — terraform validate only, never applied.
# Instantiates all aws modules with synthetic values so `terraform validate`
# verifies module correctness in CI without any AWS credentials or state.
terraform {
  required_version = ">= 1.9"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}
provider "aws" {
  region                      = "us-east-1"
  skip_credentials_validation = true
  skip_requesting_account_id  = true
  skip_metadata_api_check     = true
  access_key                  = "validation-only"
  secret_key                  = "validation-only"
}

module "network" {
  source      = "../../modules/aws-network"
  name_prefix = "validate"
  environment = "validation"
  vpc_cidr    = "10.20.0.0/16"
  azs         = ["us-east-1a", "us-east-1b"]
}

module "security" {
  source      = "../../modules/aws-security"
  name_prefix = "validate"
  environment = "validation"
}

module "data" {
  source          = "../../modules/aws-data"
  name_prefix     = "validate"
  environment     = "validation"
  data_subnet_ids = module.network.data_subnet_ids
  db_sg_id        = module.network.db_sg_id
  kms_key_arn         = module.security.data_key_arn
  secrets_kms_key_arn = module.security.secrets_key_arn
}

module "compute" {
  source               = "../../modules/aws-compute"
  name_prefix          = "validate"
  environment          = "validation"
  vpc_id               = module.network.vpc_id
  public_subnet_ids    = module.network.public_subnet_ids
  app_subnet_ids       = module.network.app_subnet_ids
  alb_sg_id            = module.network.alb_sg_id
  app_sg_id            = module.network.app_sg_id
  db_secret_arn        = module.security.db_app_runtime_secret_arn
  migration_secret_arn = module.security.db_migration_secret_arn
  secrets_arns         = module.security.all_secret_arns
  # actor-lane database credential custody: the four runtime lanes are bound into the
  # serving container from governed shells. Shells are provisioned through the controlled
  # rotation procedure BEFORE first service deployment per
  # docs/PHASE13_ACTOR_LANE_CREDENTIAL_CUSTODY.md — unfilled shells are an intentional
  # fail-closed deployment gate, not a wiring defect.
  secret_env_bindings = {
    DATABASE_URL           = module.security.db_app_runtime_secret_arn
    AUTH_SECRET            = module.security.session_signing_secret_arn
    DATABASE_URL_MANAGEMENT = module.security.db_runtime_management_secret_arn
    DATABASE_URL_CONTRACTOR = module.security.db_runtime_contractor_secret_arn
    DATABASE_URL_ANONYMOUS  = module.security.db_runtime_anonymous_secret_arn
    DATABASE_URL_SYSTEM     = module.security.db_runtime_system_secret_arn
  }
  # the controlled migration/provisioning plane connects as each lane to verify
  # least-privilege conformance — lane credentials in the migration task, never the
  # app-runtime serving credential.
  migration_lane_secret_bindings = {
    DATABASE_URL_MANAGEMENT = module.security.db_runtime_management_secret_arn
    DATABASE_URL_CONTRACTOR = module.security.db_runtime_contractor_secret_arn
    DATABASE_URL_ANONYMOUS  = module.security.db_runtime_anonymous_secret_arn
    DATABASE_URL_SYSTEM     = module.security.db_runtime_system_secret_arn
  }
}

module "storage" {
  source                = "../../modules/aws-storage"
  name_prefix           = "validate"
  environment           = "validation"
  documents_kms_key_arn = module.security.documents_key_arn
  tfstate_kms_key_arn   = module.security.tfstate_key_arn
}

module "monitoring" {
  source           = "../../modules/aws-monitoring"
  name_prefix      = "validate"
  environment      = "validation"
  alert_email      = "validation@example.invalid"
  ecs_cluster_name = module.compute.ecs_cluster_name
  ecs_service_name = module.compute.ecs_service_name
  alb_arn_suffix   = "app/validate-alb/0000000000000000"
  db_instance_id   = "validate-postgres"
  log_group_name   = module.compute.log_group_name
}

module "budgets" {
  source      = "../../modules/aws-budgets"
  name_prefix = "validate"
  alert_email = "validation@example.invalid"
}

module "bootstrap" {
  source = "../../modules/aws-bootstrap"
  # SF-1 repair: bootstrap is account-singleton infrastructure applied exactly once with
  # the default prefix — it is never instantiated per-environment. validating it with the
  # contract-only "validate" prefix verified a composition that can never exist: deploy-role
  # patterns expanded to validate-production-cluster, matching nothing real, and the
  # verification bound to patterns rather than instances. the truthful validation uses the
  # real singleton prefix so the enumerated patterns (lpos-production-cluster,
  # lpos-staging-cluster) bind to the exact resources the environment roots create.
  name_prefix = "lpos"
  github_repo = "scaramalac/truck-provider-lease-purchase-os"
}

module "cloudtrail" {
  source                = "../../modules/aws-cloudtrail"
  name_prefix           = "validate"
  environment           = "validation"
  kms_key_arns_to_watch = values(module.security.kms_key_arns)
  documents_bucket_arn  = module.storage.documents_bucket_arn
  alerts_topic_arn      = module.monitoring.alerts_topic_arn
}
