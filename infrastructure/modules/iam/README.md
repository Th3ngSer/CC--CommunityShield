# IAM module contract

- **Owner:** PANG Lythong
- **Status:** Contract only (no resources or `outputs.tf` implemented yet; scheduled for LYT-03)

## Planned resources

- Least-privilege EC2 instance role and instance profile (SSM Session Manager, ECR pull, S3 photo object access, SNS publish, CloudWatch log writes, approved secret reads)
- Optional GitHub Actions OIDC deployment role restricted to `github_repository`, approved refs, and environments

## Dependencies

- `storage`: `bucket_arn`
- `notifications`: `topic_arn`
- `monitoring`: `log_group_arn`
- `registry`: `repository_arns`
- Optional secret storage ARNs (`secret_arns`)

## Inputs

| Name                | Type          | Default | Description                                        |
| ------------------- | ------------- | ------- | -------------------------------------------------- |
| `name`              | `string`      | —       | Resource name prefix                               |
| `bucket_arn`        | `string`      | —       | Private S3 bucket ARN                              |
| `topic_arn`         | `string`      | —       | SNS topic ARN                                      |
| `secret_arns`       | `set(string)` | `[]`    | Secret Manager / SSM parameter ARNs                |
| `log_group_arn`     | `string`      | —       | CloudWatch log group ARN                           |
| `repository_arns`   | `set(string)` | —       | ECR repository ARNs                                |
| `github_repository` | `string`      | `null`  | Optional `owner/repo` for GitHub OIDC trust policy |
| `tags`              | `map(string)` | `{}`    | Common tags                                        |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented in LYT-03. Planned outputs:

- `instance_profile_name`
- `deployment_role_arn`

No AWS credentials or access keys are accepted as inputs or exposed as outputs.

## Example usage (target interface)

```hcl
module "iam" {
  source = "../../modules/iam"

  name              = local.name
  bucket_arn        = module.storage.bucket_arn
  topic_arn         = module.notifications.topic_arn
  secret_arns       = [module.database.secret_arn]
  log_group_arn     = module.monitoring.log_group_arn
  repository_arns   = module.registry.repository_arns
  github_repository = var.github_repository
  tags              = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** IAM roles and policies have no direct hourly fee.
- **Cleanup:** Destroy via `terraform destroy` in personal sandboxes after verifying dependent compute/CI resources no longer reference the roles.
