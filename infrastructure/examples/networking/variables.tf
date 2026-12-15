variable "aws_region" {
  type        = string
  default     = "ap-southeast-1"
  description = "AWS region for the isolated networking example."
}

variable "owner" {
  type        = string
  default     = "example-owner"
  description = "Owner tag for isolated example resources."
  validation {
    condition     = length(trimspace(var.owner)) > 0
    error_message = "owner must not be empty."
  }
}

variable "vpc_cidr" {
  type        = string
  default     = "10.20.0.0/16"
  description = "Synthetic VPC CIDR block for example validation."
}

variable "availability_zones" {
  type        = list(string)
  default     = ["ap-southeast-1a", "ap-southeast-1b"]
  description = "Two availability zones in the selected region."
}

variable "public_subnet_cidrs" {
  type        = list(string)
  default     = ["10.20.1.0/24", "10.20.2.0/24"]
  description = "Two public subnet CIDRs."
}

variable "private_db_subnet_cidrs" {
  type        = list(string)
  default     = ["10.20.11.0/24", "10.20.12.0/24"]
  description = "Two private database subnet CIDRs."
}
