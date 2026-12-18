# Networking example root

Standalone example for validating the `networking` module in isolation using
local state and synthetic values. This root is not invoked by `dev` or `demo`.

## Local validation (no AWS credentials required)

```bash
terraform -chdir=infrastructure/examples/networking init -backend=false
terraform -chdir=infrastructure/examples/networking validate
```

## Optional sandbox plan and cleanup (authorized AWS sandbox only)

Confirm your AWS account and region first (`aws sts get-caller-identity`), then:

```bash
cp terraform.tfvars.example terraform.tfvars
terraform -chdir=infrastructure/examples/networking init
terraform -chdir=infrastructure/examples/networking plan -out=networking.tfplan
```

Never commit `terraform.tfvars`, `*.tfplan`, or `*.tfstate*`. If you are
explicitly authorized to test `apply` in a personal sandbox, run
`terraform -chdir=infrastructure/examples/networking destroy` immediately after
verification.
