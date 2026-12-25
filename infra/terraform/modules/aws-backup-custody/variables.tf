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

# Custody-separation parameters. The invariants below are MACHINE-ASSERTED at
# validate/plan time through variable validation blocks -- a custody configuration
# inside the blast radius of the primary credentials is refused by the module
# interface itself, before any resource expression. Cross-variable validation
# requires terraform >= 1.9 (pinned in all roots) -- the direct comparisons below
# are the correct machine-assertion mechanism; caller-attested booleans would be
# strictly weaker (launderable by unconditional true) and are deliberately absent
# (ariel PR159-F2).

variable "primary_region" { type = string }
variable "custody_region" {
  type = string
  validation {
    condition     = var.custody_region != var.primary_region
    error_message = "custody-separation invariant VIOLATED: custody region must differ from primary region -- regional loss must not take both copies."
  }
}
variable "primary_account_id" { type = string }
variable "custody_account_id" {
  type = string
  validation {
    condition     = var.custody_account_id != var.primary_account_id
    error_message = "custody-separation invariant VIOLATED: custody account must differ from primary account -- same-account copies are inside the blast radius of primary credential compromise and do not satisfy independent custody. If cross-account custody is not yet provisioned, leave the module uninstantiated rather than weakening this invariant."
  }
}

variable "source_db_instance_arn" { type = string }
variable "source_documents_bucket_arn" { type = string }
variable "custody_vault_kms_key_arn" {
  type = string
  description = "KMS key for the custody backup vault. Must be custody-plane, never a primary-plane key."
  validation {
    condition     = var.custody_vault_kms_key_arn != var.primary_data_kms_key_arn
    error_message = "custody-separation invariant VIOLATED: custody vault key must differ from the primary data key -- key-plane sharing puts custody decryption inside the primary blast radius."
  }
}
variable "custody_documents_kms_key_arn" {
  type = string
  description = "KMS key encrypting replicated document objects in the custody region/account."
  validation {
    condition     = var.custody_documents_kms_key_arn != var.primary_data_kms_key_arn
    error_message = "custody-separation invariant VIOLATED: custody documents key must differ from the primary data key."
  }
}
variable "primary_data_kms_key_arn" {
  type = string
  description = "primary-plane data key, carried ONLY so the module can refuse custody keys that collide with it."
}

variable "monthly_recovery_retention_days" {
  type    = number
  default = 365
  validation {
    condition     = var.monthly_recovery_retention_days >= 365
    error_message = "owner requirement: monthly recovery points retained 12 months minimum."
  }
}
variable "pit_minimum_retention_days" {
  type    = number
  default = 35
  validation {
    condition     = var.pit_minimum_retention_days >= 35
    error_message = "owner requirement: point-in-time recovery coverage 35 days minimum -- this variable asserts the CALLER's RDS automated-backup posture expectation; the module refuses plans that understate it."
  }
}
variable "labels" {
  type    = map(string)
  default = {}
}
