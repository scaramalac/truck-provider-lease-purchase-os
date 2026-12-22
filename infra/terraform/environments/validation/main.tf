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

module "data" {
  source          = "../../modules/aws-data"
  name_prefix     = "validate"
  environment     = "validation"
  data_subnet_ids = module.network.data_subnet_ids
  db_sg_id        = module.network.db_sg_id
  kms_key_arn     = "arn:aws:kms:us-east-1:000000000000:key/validation"
  master_password = "validation-only-not-real"
}

module "compute" {
  source            = "../../modules/aws-compute"
  name_prefix       = "validate"
  environment       = "validation"
  vpc_id            = module.network.vpc_id
  public_subnet_ids = module.network.public_subnet_ids
  app_subnet_ids    = module.network.app_subnet_ids
  alb_sg_id         = module.network.alb_sg_id
  app_sg_id         = module.network.app_sg_id
  db_secret_arn     = "arn:aws:secretsmanager:us-east-1:000000000000:secret:validation"
}
