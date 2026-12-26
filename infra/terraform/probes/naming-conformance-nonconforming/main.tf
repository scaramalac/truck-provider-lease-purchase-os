# Plan-time witness probe (PAPER-2): NON-conforming instantiation must be refused
# variable-validation stage. terraform validate does NOT evaluate cross-variable
# validation conditions (empirically established 2026-12-25) -- enforcement is
# plan-time, so the witness must be plan-shaped. The offline provider boundary
# fails AFTER variable validation; the witness asserts only the validation-stage
# outcome, never provider success.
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
  access_key                  = "probe-only"
  secret_key                  = "probe-only"
}
module "network" {
  source      = "../../modules/aws-network"
  name_prefix = "probe-nonconforming"
  environment = "validation"
  vpc_cidr    = "10.99.0.0/16"
  azs         = ["us-east-1a"]
}
