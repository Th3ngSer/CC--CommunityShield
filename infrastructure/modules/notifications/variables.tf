variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "test_email" {
  type        = string
  default     = null
  nullable    = true
  sensitive   = true
  description = "Optional test subscriber email address (requires manual confirmation; never send private incident details)."
  validation {
    condition     = var.test_email == null || can(regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", var.test_email))
    error_message = "test_email must be null or a valid email address."
  }
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to notification resources."
}
