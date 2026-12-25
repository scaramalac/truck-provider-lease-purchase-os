# Production environment — NOT APPLIED until owner approves itemized cost estimate
# and bootstrap access exists. Applying is a provisioning act gated by owner directive.
terraform {
  required_version = ">= 1.9"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  # backend wired at bootstrap: s3 + locking, state in the tfstate bucket.
  # backend "s3" block intentionally absent until bootstrap values exist —
  # partial configuration supplied via backend.tf generated at bootstrap time.
}

provider "aws" {
  region = "us-east-1" # owner directive: single primary region
  default_tags {
    tags = {
      project     = "lease-purchase-os"
      environment = "production"
      managed-by  = "terraform"
    }
  }
}

variable "alert_email" { type = string } # owner operations email — supplied at apply time
# master password: RDS-managed since the PAPER-1 repair — no credential variable exists to supply

locals {
  name_prefix = "lpos-production"
  environment = "production"
  azs         = ["us-east-1a", "us-east-1b"]
}

module "network" {
  source      = "../../modules/aws-network"
  name_prefix = local.name_prefix
  environment = local.environment
  vpc_cidr    = "10.20.0.0/16"
  azs         = local.azs
  single_nat  = true # pilot cost deviation — documented in architecture diagrams
}

module "security" {
  source      = "../../modules/aws-security"
  name_prefix = local.name_prefix
  environment = local.environment
}

module "data" {
  source          = "../../modules/aws-data"
  name_prefix     = local.name_prefix
  environment     = local.environment
  data_subnet_ids = module.network.data_subnet_ids
  db_sg_id        = module.network.db_sg_id
  kms_key_arn     = module.security.data_key_arn
  secrets_kms_key_arn = module.security.secrets_key_arn
  instance_class  = "db.t4g.micro" # pilot tier — scales per cost estimate
  multi_az        = false          # pilot single-AZ per owner directive
}

module "compute" {
  source               = "../../modules/aws-compute"
  name_prefix          = local.name_prefix
  environment          = local.environment
  vpc_id               = module.network.vpc_id
  public_subnet_ids    = module.network.public_subnet_ids
  app_subnet_ids       = module.network.app_subnet_ids
  alb_sg_id            = module.network.alb_sg_id
  app_sg_id            = module.network.app_sg_id
  db_secret_arn        = module.security.db_app_runtime_secret_arn
  migration_secret_arn = module.security.db_migration_secret_arn
  secrets_arns         = module.security.all_secret_arns
  certificate_arn      = "" # wired after ACM validation — dns rows documented in owner checklist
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
  name_prefix           = local.name_prefix
  environment           = local.environment
  documents_kms_key_arn = module.security.documents_key_arn
  tfstate_kms_key_arn   = module.security.tfstate_key_arn
}

module "monitoring" {
  source           = "../../modules/aws-monitoring"
  name_prefix      = local.name_prefix
  environment      = local.environment
  alert_email      = var.alert_email
  ecs_cluster_name = module.compute.ecs_cluster_name
  ecs_service_name = module.compute.ecs_service_name
  alb_arn_suffix   = module.compute.alb_arn_suffix
  db_instance_id   = "${local.name_prefix}-postgres"
  log_group_name   = module.compute.log_group_name
}

module "budgets" {
  source      = "../../modules/aws-budgets"
  name_prefix = local.name_prefix
  environment = local.environment
  alert_email = var.alert_email
}


module "cloudtrail" {
  source                = "../../modules/aws-cloudtrail"
  name_prefix           = local.name_prefix
  environment           = local.environment
  kms_key_arns_to_watch = values(module.security.kms_key_arns)
  documents_bucket_arn  = module.storage.documents_bucket_arn
  alerts_topic_arn      = module.monitoring.alerts_topic_arn
}

output "alb_dns_name" { value = module.compute.alb_dns_name }
output "ecr_repository_url" { value = module.compute.ecr_repository_url }
output "db_endpoint" {
  value     = module.data.db_instance_endpoint
  sensitive = true
}
