variable "environment" {
  description = "Exact isolated environment name."
  type        = string

  validation {
    condition     = contains(["development", "test", "staging", "production"], var.environment)
    error_message = "environment must be development, test, staging, or production"
  }
}

variable "app_url" {
  description = "Canonical HTTPS application URL for the environment."
  type        = string

  validation {
    condition     = can(regex("^https://[a-z0-9.-]+(:[0-9]+)?$", var.app_url))
    error_message = "app_url must be an HTTPS URL without a path"
  }
}

variable "region" {
  description = "Approved infrastructure region identifier."
  type        = string
}

variable "secret_namespace" {
  description = "Provider-neutral secret namespace for this environment; values themselves must never be stored in Terraform state."
  type        = string

  validation {
    condition     = can(regex("^lpos/(development|test|staging|production)/[a-z0-9/-]+$", var.secret_namespace))
    error_message = "secret_namespace must use the lpos/<environment>/<name> form"
  }
}

variable "synthetic_data_only" {
  description = "Whether only synthetic or approved anonymized fixture data may exist in this environment."
  type        = bool
  default     = true
}

variable "activation_enabled" {
  description = "Consequential production workflow activation. Must remain false in this skeleton."
  type        = bool
  default     = false

  validation {
    condition     = var.activation_enabled == false
    error_message = "activation_enabled must remain false; launch gates and external approvals control any future activation"
  }
}

variable "backup_retention_days" {
  description = "Desired backup retention period for planning/provider implementation."
  type        = number
  default     = 30

  validation {
    condition     = var.backup_retention_days >= 7 && var.backup_retention_days <= 365
    error_message = "backup_retention_days must be between 7 and 365"
  }
}

variable "monthly_cost_ceiling_usd" {
  description = "Approved monthly cost ceiling used for budget alerts."
  type        = number
  default     = 250

  validation {
    condition     = var.monthly_cost_ceiling_usd > 0
    error_message = "monthly_cost_ceiling_usd must be positive"
  }
}
