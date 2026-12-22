variable "name_prefix" { type = string }
variable "alert_email" { type = string }
variable "thresholds_usd" {
  type    = list(string)
  default = ["50", "75", "100", "125", "150"] # owner-directed alert ladder
}
variable "labels" {
  type    = map(string)
  default = {}
}
