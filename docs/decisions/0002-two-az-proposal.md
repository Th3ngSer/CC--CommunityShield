# ADR 0002: Two application hosts in the course proposal

**Status:** Proposed; team lead approval pending

**Date:** 2026-12-22

## Context

The repository foundation in [ADR 0001](0001-foundation.md) has one EC2
application host in one public subnet and a private single-AZ RDS database.
The updated course proposal instructions require the diagram to show instances
in two Availability Zones. Section 3 of the course proposal and its Archboard
SVG therefore need one coherent proposed design.

## Proposed decision

Show `team6-app-a` and `team6-app-b`, one EC2 host in each public subnet,
behind an internet-facing ALB spanning both public subnets. Each host would run
the same Next.js, NestJS and reverse-proxy containers. Restrict application
ingress to the ALB security group, close public SSH, and use SSM for management.
Both APIs would use the same private single-AZ RDS PostgreSQL instance in
`team6-db-a`; `team6-db-b` completes the RDS subnet group. Keep the private S3
photo bucket and S3-triggered Lambda outside VPC subnets.

## Consequences and approval gate

A failed application host or its AZ can leave the other host serving traffic.
The database is still a single-AZ failure point, so this is not full high
availability. A second host, EBS volume and public IPv4 address increase cost.
The [proposal estimate](../proposal/proposal.md) is already $64.88 per month
before public IPv4 and other omitted charges, above the 50 USD lab credit.
Deployment must keep both hosts on the same image versions and health
checks. This proposal does not authorize Terraform changes or deployment.

PANG Lythong and the team must approve the design and record the decision
before changing infrastructure. If they choose another permitted architecture,
update the proposal, SVG and read-only link together before submission.
