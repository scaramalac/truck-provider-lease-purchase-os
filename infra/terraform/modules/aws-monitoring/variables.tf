variable "name_prefix" { type = string }
variable "environment" { type = string }
variable "alert_email" { type = string }
variable "ecs_cluster_name" { type = string }
variable "ecs_service_name" { type = string }
variable "alb_arn_suffix" { type = string }
variable "db_instance_id" { type = string }
variable "log_group_name" { type = string }
variable "labels" {
  type    = map(string)
  default = {}
}
