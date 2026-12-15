variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "bucket_arn" {
  type        = string
  description = "Private S3 photo bucket ARN from the storage module."
  validation {
    condition     = can(regex("^arn:aws:s3:::", var.bucket_arn))
    error_message = "bucket_arn must be a valid S3 bucket ARN."
  }
}

variable "topic_arn" {
  type        = string
  description = "SNS notification topic ARN from the notifications module."
  validation {
    condition     = can(regex("^arn:aws:sns:", var.topic_arn))
    error_message = "topic_arn must be a valid SNS topic ARN."
  }
}

variable "secret_arns" {
  type        = set(string)
  default     = []
  description = "ARNs of approved Secrets Manager secrets or SSM parameters the EC2 role may read."
}

variable "log_group_arn" {
  type        = string
  description = "CloudWatch log group ARN from the monitoring module."
  validation {
    condition     = can(regex("^arn:aws:logs:", var.log_group_arn))
    error_message = "log_group_arn must be a valid CloudWatch Logs ARN."
  }
}

variable "repository_arns" {
  type        = set(string)
  description = "ECR repository ARNs from the registry module."
  validation {
    condition     = length(var.repository_arns) > 0 && alltrue([for arn in var.repository_arns : can(regex("^arn:aws:ecr:", arn))])
    error_message = "repository_arns must contain valid ECR repository ARNs."
  }
}

variable "github_repository" {
  type        = string
  default     = null
  nullable    = true
  description = "Optional owner/repo string for scoping the GitHub OIDC deployment role."
  validation {
    condition     = var.github_repository == null || can(regex("^[^/]+/[^/]+$", var.github_repository))
    error_message = "github_repository must be null or formatted as owner/repo."
  }
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to IAM resources."
}
