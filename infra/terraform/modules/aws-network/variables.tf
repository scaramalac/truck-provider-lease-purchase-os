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
variable "vpc_cidr" { type = string }
variable "azs" { type = list(string) }
variable "single_nat" {
  type    = bool
  default = true # cost-approved pilot deviation; false = one NAT per AZ
}
variable "app_port" {
  type    = number
  default = 3000
}
variable "labels" {
  type    = map(string)
  default = {}
}

variable "aws_region" {
  type    = string
  default = "us-east-1" # owner directive: single primary region
}
