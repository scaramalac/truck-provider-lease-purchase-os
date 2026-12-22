variable "name_prefix" { type = string }
variable "environment" { type = string }
variable "data_subnet_ids" { type = list(string) }
variable "db_sg_id" { type = string }
variable "instance_class" {
  type    = string
  default = "db.t4g.micro"
}
variable "allocated_storage_gb" {
  type    = number
  default = 20
}
variable "backup_retention_days" {
  type    = number
  default = 35
}
variable "multi_az" {
  type    = bool
  default = false # pilot single-AZ per owner directive
}
variable "kms_key_arn" { type = string }
variable "master_username" {
  type    = string
  default = "lpos_bootstrap"
}
variable "master_password" {
  type      = string
  sensitive = true
  # bootstrap only — rotated into per-role credentials immediately after first apply;
  # value supplied via TF var at apply time, never stored in source
}
variable "deletion_protection" {
  type    = bool
  default = true
}
variable "labels" {
  type    = map(string)
  default = {}
}
