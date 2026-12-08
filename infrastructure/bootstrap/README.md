# Terraform state bootstrap

The state bucket has a separate lifecycle and must never be destroyed with the
application stack. When authorized, PANG Lythong will implement a private,
encrypted, versioned S3 bucket and restricted state-access role here, apply it
once from local state, and record the approved bucket name outside secrets.

No resources are defined in this foundation. Never place state in the photo
bucket. Shared environments use distinct backend keys and native S3 lockfiles.
Copy `backend.hcl.example` locally to `backend.hcl`; the latter is ignored.
