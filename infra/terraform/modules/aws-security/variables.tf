variable "name_prefix" { type = string }
variable "environment" { type = string }
variable "labels" {
  type    = map(string)
  default = {}
}
