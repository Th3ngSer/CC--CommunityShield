variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "log_retention_days" {
  type        = number
  default     = 14
  description = "CloudWatch log group retention period in days."
  validation {
    condition     = contains([1, 3, 5, 7, 14, 30, 60, 90, 120, 150, 180, 365, 400, 545, 731, 1096, 1827, 2192, 2557, 2922, 3288, 3653], var.log_retention_days)
    error_message = "log_retention_days must be a valid CloudWatch Logs retention value."
  }
}

variable "instance_id" {
  type        = string
  default     = null
  nullable    = true
  description = "Optional EC2 instance ID for post-compute instance alarms (omit when creating log group pre-compute)."
  validation {
    condition     = var.instance_id == null || can(regex("^i-", var.instance_id))
    error_message = "instance_id must be null or a valid EC2 instance ID."
  }
}

variable "alarm_topic_arn" {
  type        = string
  default     = null
  nullable    = true
  description = "Optional SNS topic ARN for alarm notifications."
  validation {
    condition     = var.alarm_topic_arn == null || can(regex("^arn:aws:sns:", var.alarm_topic_arn))
    error_message = "alarm_topic_arn must be null or a valid SNS topic ARN."
  }
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to monitoring resources."
}
