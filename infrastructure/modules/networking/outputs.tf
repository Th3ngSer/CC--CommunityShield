output "vpc_id" {
  value       = aws_vpc.this.id
  description = "ID of the CommunityShield VPC."
}

output "public_subnet_ids" {
  value       = aws_subnet.public[*].id
  description = "IDs of the two public subnets across two availability zones."
}

output "private_db_subnet_ids" {
  value       = aws_subnet.private_db[*].id
  description = "IDs of the two private database subnets across two availability zones."
}

output "alb_sg_id" {
  value       = aws_security_group.alb.id
  description = "Security group ID for the internet-facing ALB."
}

output "app_sg_id" {
  value       = aws_security_group.app.id
  description = "Security group ID for the EC2 application host."
}

output "db_sg_id" {
  value       = aws_security_group.db.id
  description = "Security group ID for the private RDS PostgreSQL instance."
}
