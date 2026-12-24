variable "name_prefix" {
  type    = string
  default = "lpos"
}
variable "github_repo" {
  type    = string
  default = "scaramalac/truck-provider-lease-purchase-os"
}
variable "ecr_repository_arns" {
  type    = list(string)
  default = [] # wired after ecr exists — bootstrap and app infra have a chicken-egg order documented below
}
variable "labels" {
  type    = map(string)
  default = {}
}

variable "deploy_environments" {
  type        = list(string)
  default     = ["staging", "production"]
  description = "environments the deploy role may reach — explicit enumeration per OIDC-S3; staging-first promotion path is workflow-gated, and a per-environment role split remains the registered provisioning-time hardening decision"
}
