# Negative-fixture witness (PAPER-1): the aws-data module interface must NOT
# accept a master_password input -- a variable that does not exist cannot be
# laundered (the PR161 genus). Unsupported module arguments are validate-visible
# arity defects (the PR159-F1 precedent), so unlike cross-variable validation
# conditions this witness is enforceable at terraform validate, no plan needed.
# CI asserts this probe FAILS validation; success would mean the plaintext-
# credential interface has regressed into existence.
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
module "data" {
  source            = "../../modules/aws-data"
  name_prefix       = "probe-validation"
  environment       = "validation"
  data_subnet_ids   = ["subnet-probe"]
  db_sg_id          = "sg-probe"
  kms_key_arn       = "arn:aws:kms:us-east-1:000000000000:key/probe"
  secrets_kms_key_arn = "arn:aws:kms:us-east-1:000000000000:key/probe"
  master_password   = "this-input-must-not-exist"
}
