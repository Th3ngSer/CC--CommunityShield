# Compute module contract

Owner: PANG Lythong. Planned resources are one IMDSv2-only EC2 instance without
public SSH, an internet-facing ALB across two public subnets, target group, and
HTTPS listener using an approved ACM certificate. Planned outputs:
`instance_id`, `alb_dns_name`, and `target_group_arn`. This scaffold creates no
resources. ALB, EC2, EBS, data transfer, and public IPv4 incur cost.
