# Database module contract

- **Owner:** SOPHAT Odom
- **Status:** Contract only (no resources or `outputs.tf` implemented yet)

## Planned resources

- Private, encrypted, single-AZ RDS PostgreSQL instance (`publicly_accessible = false`)
- DB subnet group spanning two private DB subnets across two availability zones
- Parameter group enforcing TLS and AWS-managed master credentials in Secrets Manager

## Dependencies

- `networking`: `private_db_subnet_ids`, `db_sg_id`

## Inputs

| Name                    | Type           | Default           | Description                        |
| ----------------------- | -------------- | ----------------- | ---------------------------------- |
| `name`                  | `string`       | —                 | Resource name prefix               |
| `private_db_subnet_ids` | `list(string)` | —                 | Two private DB subnet IDs          |
| `db_sg_id`              | `string`       | —                 | Database security group ID         |
| `instance_class`        | `string`       | `db.t4g.micro`    | RDS instance class                 |
| `db_name`               | `string`       | `communityshield` | Initial PostgreSQL database name   |
| `backup_retention_days` | `number`       | `7`               | Automated backup retention in days |
| `deletion_protection`   | `bool`         | `true`            | Prevent accidental DB deletion     |
| `tags`                  | `map(string)`  | `{}`              | Common tags                        |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented. Planned outputs:

- `endpoint`
- `port`
- `db_name`
- `secret_arn`

Never output secret values or use master credentials for routine application traffic.

## Example usage (target interface)

```hcl
module "database" {
  source = "../../modules/database"

  name                  = local.name
  private_db_subnet_ids = module.networking.private_db_subnet_ids
  db_sg_id              = module.networking.db_sg_id
  deletion_protection   = false
  tags                  = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** RDS instance hours, EBS/GP storage, and backup storage beyond provisioned size incur charges.
- **Cleanup:** Disable `deletion_protection` and configure `skip_final_snapshot` only in disposable personal sandboxes; final snapshots incur storage charges if retained.
