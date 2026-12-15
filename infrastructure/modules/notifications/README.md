# Notifications module contract

- **Owner:** NETH Tithyarita
- **Status:** Contract only (no resources or `outputs.tf` implemented yet)

## Planned resources

- Encrypted Amazon SNS topic for demo status notifications
- Optional email subscription for `var.test_email` (requires manual email confirmation)

## Dependencies

- None (output `topic_arn` is consumed by `iam`, `monitoring`, and API runtime config)

## Inputs

| Name         | Type          | Default | Description                              |
| ------------ | ------------- | ------- | ---------------------------------------- |
| `name`       | `string`      | —       | Resource name prefix                     |
| `test_email` | `string`      | `null`  | Optional sensitive test subscriber email |
| `tags`       | `map(string)` | `{}`    | Common tags                              |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented. Planned output:

- `topic_arn`

## Example usage (target interface)

```hcl
module "notifications" {
  source = "../../modules/notifications"

  name = local.name
  tags = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** SNS email notifications are low-volume/low-cost; test deliveries can still incur charges.
- **Cleanup:** Email subscriptions stay pending until confirmed or deleted with `terraform destroy` in personal sandboxes.
