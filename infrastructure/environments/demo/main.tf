locals {
  name = "communityshield-${var.environment}"
  common_tags = {
    Project     = "CommunityShield"
    Environment = var.environment
    Owner       = var.owner
    ManagedBy   = "Terraform"
  }
}

# Keep this root empty unless the final demonstration needs a reviewed deployment.
