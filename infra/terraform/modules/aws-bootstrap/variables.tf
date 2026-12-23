variable "name_prefix" {
  type    = string
  default = "lpos"
}
variable "github_repo" {
  type    = string
  default = "scaramalac/truck-provider-lease-purchase-os"
}
variable "ecr_repository_arns" {
  type    = list(string)
  default = [] # wired after ecr exists — bootstrap and app infra have a chicken-egg order documented below
}
variable "labels" {
  type    = map(string)
  default = {}
}
