variable "name_prefix" { type = string }
variable "environment" {
  type = string
  # PAPER-2 environment-scoped naming invariant -- machine-asserted at the module
  # interface (terraform >= 1.9 cross-variable validation, same doctrine as the
  # backup-custody repair): the prefix must end with the environment as its final
  # hyphen-delimited component or be exactly the environment string. Non-launderable
  # because fact-computed from the actual inputs; an operator cannot silently apply
  # staging and production into one namespace. Cross-root disjointness follows
  # mechanically: two distinct environment strings can never both be the final
  # component of one prefix.
  validation {
    condition     = length(var.environment) > 0 && can(regex(format("(^|-)%s$", var.environment), var.name_prefix))
    error_message = "environment-scoped naming invariant VIOLATED: name_prefix must end with the environment as its final hyphen-delimited component (for example lpos-<environment>) -- single-account co-tenancy safety depends on mechanical namespace separation (PAPER-2)."
  }
}
variable "vpc_id" { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "app_subnet_ids" { type = list(string) }
variable "alb_sg_id" { type = string }
variable "app_sg_id" { type = string }
variable "app_port" {
  type    = number
  default = 3000
}
variable "task_cpu" {
  type    = number
  default = 512
}
variable "task_memory" {
  type    = number
  default = 1024
}
variable "desired_count" {
  type    = number
  default = 1
}
variable "image_tag" {
  type    = string
  default = "bootstrap" # exact-commit sha tags in real deploys
}
variable "certificate_arn" {
  type    = string
  default = "" # ACM cert arn; empty until cert validated
}
variable "secrets_arns" {
  type    = list(string)
  default = []
}
variable "secret_env_bindings" {
  # exact secret-to-env injection map: env var name -> secretsmanager secret arn.
  # wired per environment after secret shells exist; the mechanism is complete here,
  # the inventory of WHICH bindings exist is environment configuration, not module design.
  type    = map(string)
  default = {}
}
variable "migration_lane_secret_bindings" {
  # actor-lane runtime credentials injected into the migration (controlled-operations)
  # task: the provisioning and runtime-privilege verification procedures execute in
  # the migration plane and must connect as each lane to verify least-privilege
  # conformance. Never injected here: the app-runtime credential — the migration
  # plane must not carry serving-plane identity.
  type    = map(string)
  default = {}
}
variable "db_secret_arn" { type = string }
variable "migration_secret_arn" {
  type        = string
  description = "secretsmanager arn of the migration_owner database credential shell — injected as MIGRATION_DATABASE_URL into the one-off migration task only"
}
variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "log_retention_days" {
  type    = number
  default = 30
}
variable "labels" {
  type    = map(string)
  default = {}
}
