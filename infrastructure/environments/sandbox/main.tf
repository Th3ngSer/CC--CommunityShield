locals {
  name = "communityshield-${var.environment}"
  common_tags = {
    Project     = "CommunityShield"
    Environment = var.environment
    Owner       = var.owner
    ManagedBy   = "Terraform"
  }
}

# No modules are called until their resources are implemented and reviewed.
