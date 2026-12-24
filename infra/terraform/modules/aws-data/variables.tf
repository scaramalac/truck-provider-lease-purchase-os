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
variable "max_allocated_storage_gb" {
  type    = number
  default = 100 # WS1-D2: autoscaling headroom — free until used; 5x the 20GB base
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
variable "secrets_kms_key_arn" {
  type        = string
  description = "secrets-plane CMK encrypting the RDS-managed master-user secret (PAPER-1: managed password never enters state)"
}
variable "deletion_protection" {
  type    = bool
  default = true
}
variable "labels" {
  type    = map(string)
  default = {}
}
