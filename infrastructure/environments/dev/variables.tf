variable "aws_region" {
  type    = string
  default = "ap-southeast-1"
}
variable "environment" {
  type    = string
  default = "dev"
  validation {
    condition     = var.environment == "dev"
    error_message = "This root is only for dev."
  }
}
variable "owner" {
  type    = string
  default = "PANG-Lythong"
}
