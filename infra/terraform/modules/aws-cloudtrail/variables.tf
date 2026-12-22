variable "name_prefix" { type = string }
variable "environment" { type = string }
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
