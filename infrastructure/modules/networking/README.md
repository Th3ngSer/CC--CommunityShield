# Networking module

- **Owner:** PANG Lythong
- **Status:** Implemented (test in an isolated sandbox or example root before integrating into shared `dev`/`demo`)

## Resources

- VPC (`enable_dns_support = true`, `enable_dns_hostnames = true`)
- Internet gateway attached to the VPC (no NAT gateway)
- Two public subnets across two availability zones (`map_public_ip_on_launch = true`) with a public route table (`0.0.0.0/0 -> IGW`)
- Two private database subnets across two availability zones (`map_public_ip_on_launch = false`) with a local-only route table
- Three least-privilege security groups:
  - `alb_sg`: inbound TCP `443` (and optional `80` when `enable_http_redirect = true`) from `0.0.0.0/0`; outbound TCP `var.app_port` (`8080`) only to `app_sg`
  - `app_sg`: inbound TCP `var.app_port` (`8080`) only from `alb_sg` (no public SSH); outbound TCP `5432` to `db_sg` and TCP `443` for AWS managed services (SSM, ECR, S3, SNS, CloudWatch, Secrets Manager)
  - `db_sg`: inbound TCP `5432` only from `app_sg`; no public access or public egress

## Dependencies

- None (foundational network layer consumed by `compute` and `database`)

## Inputs

| Name                      | Type           | Default | Description                                |
| ------------------------- | -------------- | ------- | ------------------------------------------ |
| `name`                    | `string`       | —       | Resource name prefix                       |
| `vpc_cidr`                | `string`       | —       | VPC IPv4 CIDR block                        |
| `availability_zones`      | `list(string)` | —       | Two distinct availability zones            |
| `public_subnet_cidrs`     | `list(string)` | —       | Two public subnet IPv4 CIDRs               |
| `private_db_subnet_cidrs` | `list(string)` | —       | Two private DB subnet IPv4 CIDRs           |
| `app_port`                | `number`       | `8080`  | EC2 reverse proxy TCP port                 |
| `enable_http_redirect`    | `bool`         | `true`  | Allow port 80 on ALB SG for HTTPS redirect |
| `tags`                    | `map(string)`  | `{}`    | Common tags                                |

## Outputs

| Name                    | Description                              |
| ----------------------- | ---------------------------------------- |
| `vpc_id`                | VPC ID                                   |
| `public_subnet_ids`     | Two public subnet IDs                    |
| `private_db_subnet_ids` | Two private DB subnet IDs                |
| `alb_sg_id`             | ALB security group ID                    |
| `app_sg_id`             | EC2 application security group ID        |
| `db_sg_id`              | Private RDS PostgreSQL security group ID |

## Example usage

See [infrastructure/examples/networking](../../examples/networking/README.md) for a standalone runnable example root.

```hcl
module "networking" {
  source = "../../modules/networking"

  name                    = local.name
  vpc_cidr                = "10.20.0.0/16"
  availability_zones      = ["ap-southeast-1a", "ap-southeast-1b"]
  public_subnet_cidrs     = ["10.20.1.0/24", "10.20.2.0/24"]
  private_db_subnet_cidrs = ["10.20.11.0/24", "10.20.12.0/24"]
  tags                    = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** VPC, subnets, internet gateway, route tables, and security groups carry no hourly fee by themselves; public IPv4 addresses and the future ALB/EC2/RDS resources attached to these subnets incur charges.
- **Cleanup:** Destroy only personal sandbox/example stacks (`terraform destroy` inside that isolated root) after confirming no EC2, ALB, or RDS ENIs remain attached. Never target shared `dev` or `demo` environments without lead approval.
