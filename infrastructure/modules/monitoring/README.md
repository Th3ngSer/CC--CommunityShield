# Monitoring module contract

- **Owner:** GUOV Houysang
- **Status:** Contract only (no resources or `outputs.tf` implemented yet)

## Planned resources

- CloudWatch log group (`/communityshield/<environment>` or `<name>`) created before `compute` to avoid dependency cycles
- Basic EC2/application CloudWatch metric alarms (attached post-compute when `instance_id` is provided, or via a separate alarm invocation)

## Dependencies

- Pre-compute log group: no dependencies (`log_group_name` and `log_group_arn` are consumed by `compute` and `iam`)
- Optional alarms: `compute` (`instance_id`) and `notifications` (`alarm_topic_arn`)

## Inputs

| Name                 | Type          | Default | Description                                    |
| -------------------- | ------------- | ------- | ---------------------------------------------- |
| `name`               | `string`      | —       | Resource name prefix                           |
| `log_retention_days` | `number`      | `14`    | CloudWatch log retention in days               |
| `instance_id`        | `string`      | `null`  | Optional EC2 instance ID for alarms            |
| `alarm_topic_arn`    | `string`      | `null`  | Optional SNS topic ARN for alarm notifications |
| `tags`               | `map(string)` | `{}`    | Common tags                                    |

## Planned outputs (not yet implemented)

No `outputs.tf` is present until resources are implemented. Planned outputs:

- `log_group_name`
- `log_group_arn` (required by `iam`)
- `alarm_ids` (or `alarm_arns` when alarms are enabled)

## Example usage (target interface)

```hcl
module "monitoring" {
  source = "../../modules/monitoring"

  name               = local.name
  log_retention_days = 14
  tags               = local.common_tags
}
```

## Expected cost and cleanup

- **Cost:** Log ingestion/storage and standard CloudWatch alarms incur charges beyond small free allowances; 14-day retention limits sandbox growth.
- **Cleanup:** `terraform destroy` removes the log group and alarms in disposable sandboxes.
