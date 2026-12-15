variable "name" {
  type        = string
  description = "Resource name prefix, typically communityshield-<environment>."
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "name must not be empty."
  }
}

variable "private_db_subnet_ids" {
  type        = list(string)
  description = "Two private database subnet IDs across two availability zones from networking."
  validation {
    condition     = length(var.private_db_subnet_ids) == 2 && alltrue([for id in var.private_db_subnet_ids : can(regex("^subnet-", id))])
    error_message = "Exactly two valid private DB subnet IDs are required."
  }
}

variable "db_sg_id" {
  type        = string
  description = "Database security group ID allowing PostgreSQL 5432 only from app_sg_id."
  validation {
    condition     = can(regex("^sg-", var.db_sg_id))
    error_message = "db_sg_id must be a valid AWS security group ID."
  }
}

variable "instance_class" {
  type        = string
  default     = "db.t4g.micro"
  description = "RDS PostgreSQL instance class."
  validation {
    condition     = can(regex("^db\\.", var.instance_class))
    error_message = "instance_class must start with db. (for example db.t4g.micro)."
  }
}

variable "db_name" {
  type        = string
  default     = "communityshield"
  description = "Initial PostgreSQL database name."
  validation {
    condition     = can(regex("^[a-zA-Z][a-zA-Z0-9_]{0,62}$", var.db_name))
    error_message = "db_name must start with a letter and contain only letters, numbers, or underscores."
  }
}

variable "backup_retention_days" {
  type        = number
  default     = 7
  description = "Automated RDS backup retention period in days (0 disables automated backups)."
  validation {
    condition     = var.backup_retention_days >= 0 && var.backup_retention_days <= 35 && floor(var.backup_retention_days) == var.backup_retention_days
    error_message = "backup_retention_days must be an integer between 0 and 35."
  }
}

variable "deletion_protection" {
  type        = bool
  default     = true
  description = "Whether RDS deletion protection is enabled (set false only in disposable sandboxes)."
}

variable "tags" {
  type        = map(string)
  default     = {}
  description = "Common tags applied to database resources."
}
