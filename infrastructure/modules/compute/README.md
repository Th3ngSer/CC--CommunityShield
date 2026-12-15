# Compute module contract

- **Owner:** PANG Lythong
- **Status:** Contract only (no resources or `outputs.tf` implemented yet; scheduled for LYT-03)

## Planned resources

- One IMDSv2-only EC2 application host (`t4g.small` default) in a public subnet with no public SSH
- Internet-facing Application Load Balancer across two public subnets
- Target group routing to EC2 proxy port (`8080`) and HTTPS listener using an approved ACM certificate

## Dependencies

- `networking`: `vpc_id`, `public_subnet_ids`, `alb_sg_id`, `app_sg_id`
- `iam`: `instance_profile_name`
- `monitoring`: `log_group_name` (created before compute to avoid cycles)
- External prerequisite: validated ACM certificate (`certificate_arn`) and ARM64/compatible `ami_id`

## Inputs

| Name                    | Type           | Default     | Description                                     |
| ----------------------- | -------------- | ----------- | ----------------------------------------------- |
| `name`                  | `string`       | —           | Resource name prefix                            |
| `vpc_id`                | `string`       | —           | VPC ID from `networking`                        |
| `public_subnet_ids`     | `list(string)` | —           | Two public subnet IDs across two AZs            |
| `alb_sg_id`             | `string`       | —           | ALB security group ID                           |
| `app_sg_id`             | `string`       | —           | EC2 application security group ID               |
| `instance_profile_name` | `string`       | —           | IAM instance profile name from `iam`            |
| `ami_id`                | `string`       | —           | Approved AMI ID                                 |
| `instance_type`         | `string`       | `t4g.small` | EC2 instance type                               |
| `certificate_arn`       | `string`       | —           | Validated ACM certificate ARN                   |
| `log_group_name`        | `string`       | —           | Pre-created CloudWatch log group name           |
| `tags`                  | `map(string)`  | `{}`        | Common tags (`Project`, `Environment`, `Owner`) |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented in LYT-03. Planned outputs:

- `instance_id`
- `alb_dns_name`
- `target_group_arn`

## Example usage (target interface)

```hcl
module "compute" {
  source = "../../modules/compute"

  name                  = local.name
  vpc_id                = module.networking.vpc_id
  public_subnet_ids     = module.networking.public_subnet_ids
  alb_sg_id             = module.networking.alb_sg_id
  app_sg_id             = module.networking.app_sg_id
  instance_profile_name = module.iam.instance_profile_name
  ami_id                = var.ami_id
  certificate_arn       = var.certificate_arn
  log_group_name        = module.monitoring.log_group_name
  tags                  = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** ALB hourly + LCU charges, EC2 instance hours, EBS volume, data transfer, and public IPv4 incur charges.
- **Cleanup:** Destroy only personal sandbox stacks after review (`terraform destroy` in sandbox); never destroy shared `dev` or `demo` stacks without lead approval.
