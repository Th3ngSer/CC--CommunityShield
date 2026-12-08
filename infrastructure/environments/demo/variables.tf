variable "aws_region" {
  type    = string
  default = "ap-southeast-1"
}
variable "environment" {
  type    = string
  default = "demo"
  validation {
    condition     = var.environment == "demo"
    error_message = "This root is only for demo."
  }
}
variable "owner" {
  type    = string
  default = "PANG-Lythong"
}
