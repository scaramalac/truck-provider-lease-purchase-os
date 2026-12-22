variable "name_prefix" { type = string }
variable "environment" { type = string }
variable "documents_kms_key_arn" { type = string }
variable "object_lock_default_years" {
  type    = number
  default = 1 # compliance mode — legal hold binding per arbitration-grade evidence
}
variable "labels" {
  type    = map(string)
  default = {}
}
