# LYT-02 networking validation

**Checked:** 2026-12-16 (Asia/Phnom_Penh)

**Scope:** Local validation of the committed networking module and its standalone example root. This record does not attest to an AWS sandbox plan, apply, or cleanup.

## Observed results

| Check                                                                                                     | Result                                                                                                      |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `terraform version`                                                                                       | Terraform v1.14.3 on linux_amd64.                                                                           |
| `terraform fmt -check -recursive infrastructure`                                                          | Passed.                                                                                                     |
| `terraform -chdir=infrastructure/examples/networking init -backend=false -input=false -lockfile=readonly` | Passed; used the previously installed, locked `hashicorp/aws` v6.75.0 provider. No backend was initialized. |
| `terraform -chdir=infrastructure/examples/networking validate`                                            | Passed: “The configuration is valid.”                                                                       |
| `terraform -chdir=infrastructure/examples/networking providers`                                           | The example root and networking module both require `hashicorp/aws >= 6.0.0, < 7.0.0`.                      |
| `git ls-files '*.tfstate*' '*.tfplan' '*.plan' '*.env' '*.pem' '*.key'`                                   | No matching tracked files. This is a limited repository check, not a complete secret scan.                  |

The [networking module](../../infrastructure/modules/networking/README.md) contains a VPC, two public subnets, two private database subnets, an internet gateway and route tables, plus ALB, application, and database security groups. The [standalone example](../../infrastructure/examples/networking/README.md) consumes the module and exposes its six documented outputs.

## Evidence still needed for the assignment

The [LYT-02 submission requirements](../01-PANG-Lythong.md) ask for sandbox validation evidence. This checkout contains no recorded AWS account/region check, redacted plan summary, or sandbox apply/cleanup result for LYT-02. That absence does not show whether a sandbox run occurred elsewhere. Add only redacted evidence if it is available; do not commit state, plan files, credentials, or account secrets.
