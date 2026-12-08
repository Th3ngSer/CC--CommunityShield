variable "aws_region" {
  type    = string
  default = "ap-southeast-1"
}
variable "environment" {
  type    = string
  default = "sandbox"
  validation {
    condition     = var.environment == "sandbox"
    error_message = "This root is only for sandbox."
  }
}
variable "owner" {
  type        = string
  description = "Individual owner identifier for isolated resources."
}
