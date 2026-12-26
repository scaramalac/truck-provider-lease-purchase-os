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
variable "kms_key_arns_to_watch" {
  type        = list(string)
  description = "kms keys whose data events (Encrypt/Decrypt/GenerateDataKey) must be audited — key-use logging binding per arman adjudication"
}
variable "documents_bucket_arn" { type = string }
variable "alerts_topic_arn" { type = string }
variable "log_retention_days" {
  type    = number
  default = 2555 # 7 years — legal evidence retention posture; lifecycle-archived not deleted
}
variable "labels" {
  type    = map(string)
  default = {}
}
