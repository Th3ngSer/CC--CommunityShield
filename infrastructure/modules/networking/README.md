# Networking module contract

Owner: PANG Lythong. Planned resources are a VPC, internet gateway, two public
subnets, two private database subnets, route tables, and ALB/app/database
security groups. Planned outputs: `vpc_id`, `public_subnet_ids`,
`private_db_subnet_ids`, `alb_sg_id`, `app_sg_id`, and `db_sg_id`.

This scaffold defines inputs only and creates no resources. Implement and test
it in an isolated sandbox before adding it to an environment root. Expected
cost: VPC primitives are generally unmetered, while public IPv4 and the future
ALB are billed. Cleanup must not target shared environments.
