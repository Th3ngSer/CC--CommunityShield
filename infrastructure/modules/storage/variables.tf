variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "retention_days" {
  type        = number
  default     = 30
  description = "Lifecycle retention period in days for temporary or non-current uploaded objects."
  validation {
    condition     = var.retention_days >= 1 && floor(var.retention_days) == var.retention_days
    error_message = "retention_days must be an integer >= 1."
  }
}

variable "force_destroy" {
  type        = bool
  default     = false
  description = "Allow Terraform destroy to delete non-empty buckets (true only in disposable sandboxes)."
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to storage resources."
}
