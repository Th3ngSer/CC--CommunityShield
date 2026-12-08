# Deployment template

Deployment is intentionally disabled until AWS account, budget, domain/ACM
certificate, OIDC role, state backend, and GitHub environments are approved. No
workflow automatically runs Terraform apply.

The intended sequence is:

1. Run CI and review an authorized Terraform plan in the same environment that
   would apply it.
2. Build web/API images from the root context, tag them with the full commit SHA,
   scan, and push to private ECR using GitHub OIDC temporary credentials.
3. Run migrations once using separately injected least-privilege application DB
   credentials and a documented backup. Never auto-rollback destructive schemas.
4. Use SSM Run Command (no SSH) to pull the immutable tags and start
   `compose.deploy.yaml` on EC2.
5. Check `/api/v1/health` through HTTPS and record the commit/image tags.

The deployment Compose file expects all `${...:?}` variables and secrets to be
injected at runtime from an approved secret mechanism. It listens on EC2 port
8080 only for the ALB security group; the ALB terminates HTTPS. Do not expose a
public login before HTTPS/domain validation. The current workflow is a validation
template and does not push, migrate, invoke SSM, or provision infrastructure.

Rollback means redeploying a previous immutable application image after checking
schema compatibility. Database rollback and data loss require explicit review.
