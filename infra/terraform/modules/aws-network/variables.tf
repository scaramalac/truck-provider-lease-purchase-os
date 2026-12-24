variable "name_prefix" { type = string }
variable "environment" { type = string }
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
