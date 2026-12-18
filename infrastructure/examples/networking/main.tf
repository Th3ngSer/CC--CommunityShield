locals {
  name = "communityshield-net-example"
  common_tags = {
    Project     = "CommunityShield"
    Environment = "example"
    Owner       = var.owner
    ManagedBy   = "Terraform"
  }
}

module "networking" {
  source = "../../modules/networking"

  name                    = local.name
  vpc_cidr                = var.vpc_cidr
  availability_zones      = var.availability_zones
  public_subnet_cidrs     = var.public_subnet_cidrs
  private_db_subnet_cidrs = var.private_db_subnet_cidrs
  tags                    = local.common_tags
}
