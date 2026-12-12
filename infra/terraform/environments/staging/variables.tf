variable "app_url" {
  description = "Staging HTTPS URL placeholder supplied by the operator after hosting approval."
  type        = string
}

variable "region" {
  description = "Approved staging region placeholder supplied by the operator after provider selection."
  type        = string
  default     = "us-east-1"
}
