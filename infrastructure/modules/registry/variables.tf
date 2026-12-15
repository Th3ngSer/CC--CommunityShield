variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "repository_names" {
  type        = set(string)
  default     = ["web", "api"]
  description = "Short repository suffixes created under <name>/<repo>."
  validation {
    condition     = length(var.repository_names) > 0 && alltrue([for r in var.repository_names : can(regex("^[a-z0-9._-]+$", r))])
    error_message = "repository_names must contain non-empty lowercase ECR-safe names."
  }
}

variable "image_retention_count" {
  type        = number
  default     = 10
  description = "Maximum number of tagged images kept per repository by the lifecycle policy."
  validation {
    condition     = var.image_retention_count >= 1 && floor(var.image_retention_count) == var.image_retention_count
    error_message = "image_retention_count must be an integer >= 1."
  }
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to ECR repositories."
}
