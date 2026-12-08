locals {
  name = "communityshield-${var.environment}"
  common_tags = {
    Project     = "CommunityShield"
    Environment = var.environment
    Owner       = var.owner
    ManagedBy   = "Terraform"
  }
}

# Shared module calls are added only after implementation, sandbox validation,
# cost review, and lead approval.
