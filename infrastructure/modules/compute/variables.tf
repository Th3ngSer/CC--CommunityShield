variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "vpc_id" {
  type        = string
  description = "VPC ID from the networking module."
  validation {
    condition     = can(regex("^vpc-", var.vpc_id))
    error_message = "vpc_id must be a valid AWS VPC ID."
  }
}

variable "public_subnet_ids" {
  type        = list(string)
  description = "Two public subnet IDs across two availability zones for the ALB and EC2 host."
  validation {
    condition     = length(var.public_subnet_ids) == 2 && alltrue([for id in var.public_subnet_ids : can(regex("^subnet-", id))])
    error_message = "Exactly two valid public subnet IDs are required."
  }
}

variable "alb_sg_id" {
  type        = string
  description = "Security group ID attached to the internet-facing ALB."
  validation {
    condition     = can(regex("^sg-", var.alb_sg_id))
    error_message = "alb_sg_id must be a valid AWS security group ID."
  }
}

variable "app_sg_id" {
  type        = string
  description = "Security group ID attached to the EC2 application host."
  validation {
    condition     = can(regex("^sg-", var.app_sg_id))
    error_message = "app_sg_id must be a valid AWS security group ID."
  }
}

variable "instance_profile_name" {
  type        = string
  description = "IAM instance profile name from the iam module."
  validation {
    condition     = length(trimspace(var.instance_profile_name)) > 0
    error_message = "instance_profile_name must not be empty."
  }
}

variable "ami_id" {
  type        = string
  description = "Approved AMI ID for the EC2 host (ARM64 when using t4g instances)."
  validation {
    condition     = can(regex("^ami-", var.ami_id))
    error_message = "ami_id must be a valid AWS AMI ID."
  }
}

variable "instance_type" {
  type        = string
  default     = "t4g.small"
  description = "EC2 instance type for the single application host."
  validation {
    condition     = length(trimspace(var.instance_type)) > 0
    error_message = "instance_type must not be empty."
  }
}

variable "certificate_arn" {
  type        = string
  description = "Validated ACM certificate ARN for HTTPS termination on the ALB."
  validation {
    condition     = can(regex("^arn:aws:acm:", var.certificate_arn))
    error_message = "certificate_arn must be an ACM certificate ARN."
  }
}

variable "log_group_name" {
  type        = string
  description = "CloudWatch log group name created before compute to avoid dependency cycles."
  validation {
    condition     = length(trimspace(var.log_group_name)) > 0
    error_message = "log_group_name must not be empty."
  }
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to compute resources."
}
