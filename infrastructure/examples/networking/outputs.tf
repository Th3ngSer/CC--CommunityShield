output "vpc_id" {
  value       = module.networking.vpc_id
  description = "ID of the example VPC."
}

output "public_subnet_ids" {
  value       = module.networking.public_subnet_ids
  description = "IDs of the two public subnets."
}

output "private_db_subnet_ids" {
  value       = module.networking.private_db_subnet_ids
  description = "IDs of the two private DB subnets."
}

output "alb_sg_id" {
  value       = module.networking.alb_sg_id
  description = "ALB security group ID."
}

output "app_sg_id" {
  value       = module.networking.app_sg_id
  description = "EC2 application security group ID."
}

output "db_sg_id" {
  value       = module.networking.db_sg_id
  description = "RDS database security group ID."
}
