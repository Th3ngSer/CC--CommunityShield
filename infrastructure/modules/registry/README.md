# Registry module contract

- **Owner:** PANG Lythong
- **Status:** Contract only (no resources or `outputs.tf` implemented yet)

## Planned resources

- Private Amazon ECR repositories for `web` and `api`
- Immutable image tags (`IMMUTABLE`), scan-on-push enabled, and image lifecycle retention policy

## Dependencies

- None (standalone regional service; outputs are consumed by `iam` and CI/CD deployment)

## Inputs

| Name                    | Type          | Default          | Description                         |
| ----------------------- | ------------- | ---------------- | ----------------------------------- |
| `name`                  | `string`      | —                | Resource name prefix                |
| `repository_names`      | `set(string)` | `["web", "api"]` | Repository suffixes                 |
| `image_retention_count` | `number`      | `10`             | Images retained by lifecycle policy |
| `tags`                  | `map(string)` | `{}`             | Common tags                         |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented. Planned outputs:

- `repository_urls` (map of repo name to URL)
- `repository_arns` (set/map of repository ARNs for `iam`)

## Example usage (target interface)

```hcl
module "registry" {
  source = "../../modules/registry"

  name                  = local.name
  repository_names      = ["web", "api"]
  image_retention_count = 10
  tags                  = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** Stored container images (GB-month), data transfer, and enhanced scanning (if enabled) incur charges.
- **Cleanup:** Empty or allow `force_delete` only in disposable sandboxes before running `terraform destroy`.
