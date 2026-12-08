# Monitoring module contract

Owner: GUOV Houysang. Planned resources are a CloudWatch log group and basic
instance/application alarms. Create the log group before compute; instance
dependent alarms must be added after compute to avoid cycles. Planned outputs:
`log_group_name` and alarm identifiers. This scaffold creates no resources.
Logs, metrics, and alarms can incur cost; retention defaults to 14 days.
