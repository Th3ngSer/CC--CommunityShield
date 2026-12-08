# IAM module contract

Owner: PANG Lythong. Planned resources are a least-privilege EC2 instance role,
instance profile, and an optional GitHub OIDC deployment role restricted to the
approved repository, refs, and environments. Planned outputs:
`instance_profile_name` and `deployment_role_arn`. No credentials are inputs or
outputs. This scaffold creates no resources.
