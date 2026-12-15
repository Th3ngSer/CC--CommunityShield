variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "vpc_cidr" {
  type        = string
  description = "IPv4 CIDR block for the CommunityShield VPC."
  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "vpc_cidr must be valid IPv4 CIDR."
  }
}

variable "availability_zones" {
  type        = list(string)
  description = "Two distinct availability zones for the public ALB/EC2 and private DB subnets."
  validation {
    condition     = length(var.availability_zones) == 2 && length(distinct(var.availability_zones)) == 2
    error_message = "Exactly two distinct availability zones are required."
  }
}

variable "public_subnet_cidrs" {
  type        = list(string)
  description = "Two IPv4 CIDRs for the public subnets across two availability zones."
  validation {
    condition     = length(var.public_subnet_cidrs) == 2 && alltrue([for cidr in var.public_subnet_cidrs : can(cidrnetmask(cidr))])
    error_message = "Exactly two valid public subnet IPv4 CIDRs are required."
  }
}

variable "private_db_subnet_cidrs" {
  type        = list(string)
  description = "Two IPv4 CIDRs for the private RDS database subnets across two availability zones."
  validation {
    condition     = length(var.private_db_subnet_cidrs) == 2 && alltrue([for cidr in var.private_db_subnet_cidrs : can(cidrnetmask(cidr))])
    error_message = "Exactly two valid private DB subnet IPv4 CIDRs are required."
  }
}

variable "app_port" {
  type        = number
  default     = 8080
  description = "TCP port where the EC2 reverse proxy receives forwarded traffic from the ALB."
  validation {
    condition     = var.app_port >= 1 && var.app_port <= 65535 && floor(var.app_port) == var.app_port
    error_message = "app_port must be a TCP port integer between 1 and 65535."
  }
}

variable "enable_http_redirect" {
  type        = bool
  default     = true
  description = "Allow inbound HTTP (port 80) on the ALB security group for HTTPS redirect."
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to networking resources."
}
