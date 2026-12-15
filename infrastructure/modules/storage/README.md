# Storage module contract

- **Owner:** MENG Leangei
- **Status:** Contract only (no resources or `outputs.tf` implemented yet)

## Planned resources

- Private S3 photo bucket with all public access blocked, default encryption, versioning, and configurable lifecycle rules
- Globally unique bucket name derived from `var.name` and account/region/random suffix

## Dependencies

- None (outputs are consumed by `iam` and application runtime config)

## Inputs

| Name             | Type          | Default | Description                                     |
| ---------------- | ------------- | ------- | ----------------------------------------------- |
| `name`           | `string`      | —       | Resource name prefix                            |
| `retention_days` | `number`      | `30`    | Object/non-current lifecycle retention in days  |
| `force_destroy`  | `bool`        | `false` | Allow emptying bucket on destroy (sandbox only) |
| `tags`           | `map(string)` | `{}`    | Common tags                                     |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented. Planned outputs:

- `bucket_name`
- `bucket_arn`

## Example usage (target interface)

```hcl
module "storage" {
  source = "../../modules/storage"

  name           = local.name
  retention_days = 14
  force_destroy  = true
  tags           = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** S3 storage, PUT/GET requests, and data transfer incur charges.
- **Cleanup:** Never place Terraform state in the photo bucket. Empty sandbox buckets or enable `force_destroy` only for disposable synthetic uploads before `terraform destroy`.
