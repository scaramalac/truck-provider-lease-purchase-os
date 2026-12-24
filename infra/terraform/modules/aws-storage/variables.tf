variable "name_prefix" { type = string }
variable "environment" { type = string }
variable "documents_kms_key_arn" { type = string }
variable "object_lock_retention_years" {
  type    = number
  default = 1 # compliance-mode retention applied PER-OBJECT at commit time (R5-1 adjudication);
  # not a bucket default — exported for the adapter's commit-transition documentation
}
variable "labels" {
  type    = map(string)
  default = {}
}
