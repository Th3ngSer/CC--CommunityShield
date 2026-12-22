# Proposal and Architecture Design

- **Team:** Team 6
- **App name:** CommunityShield
- **Team repository URL:** https://github.com/Th3ngSer/CC--CommunityShield
- **Report written by:** CommunityShield Team 6; draft for team review
- **Date:** 22 December 2026

## 1. The problem and the users

Flood reports in Cambodia can be scattered across messages and calls, making it
hard for a small response team to see which reports have been checked and who is
working on them. CommunityShield is an academic prototype for citizens to submit
reports, administrators to verify and assign them, and responders to record
progress. A shared cloud database, private photo storage and a web application
let those roles see the same status from different devices. The prototype uses
synthetic data and does not dispatch real emergency help.

## 2. Features

### Minimum features (we commit to these)

| #   | User story                                                                                                                      | How we will show it works in the demo                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | As a citizen, I want to submit a flood report with a location and optional photo so that an administrator can review it.        | Submit a report with manual location entry; show it as `SUBMITTED` in the citizen and administrator views. |
| 2   | As an administrator, I want to verify or reject a report and assign a verified report so that a responder knows what to handle. | Verify one synthetic report, reject another with a reason, and assign the verified one.                    |
| 3   | As a responder, I want to see my assignments and mark work in progress or resolved so that the citizen can follow the outcome.  | Sign in as the assigned responder, start and resolve the report, then refresh the citizen view.            |
| 4   | As an administrator, I want a map and status counts so that I can see the demo workload.                                        | Show synthetic incident pins and counts that agree with the report list.                                   |

### Stretch goals (only after the minimum works)

- Khmer interface text for the established workflow.
- Additional map filters and accessibility polish beyond the minimum mobile and keyboard checks.

## 3. Architecture

[Explore the architecture in Archboard](https://archboard.rathpisey.site/share/QIQEqw3aldwWJGFBtEVoMA)

![Architecture diagram](../architecture/architecture.svg)

The diagram is the **proposed course design**. It adds `team6-app-b` in a second
Availability Zone to the repository's earlier one-host baseline. Team review and
an architecture decision are required before changing the infrastructure. Each
EC2 host would run the Next.js web app, NestJS API and reverse proxy in Docker;
the load balancer would distribute HTTPS requests between them. One private
single-AZ RDS instance stores application data. Two private database subnets
provide its subnet group. The S3 bucket, Lambda, SNS, ECR and CloudWatch are
regional services outside the VPC subnets.

### How a request moves through it

For user story 1:

1. The citizen's browser (`team6-users`) sends an HTTPS report request to `team6-alb`.
2. `team6-alb` forwards it to `team6-app-a` or `team6-app-b`; the NestJS API validates the session, report and location.
3. The API writes the incident to `team6-db` (RDS PostgreSQL), and the citizen sees its `SUBMITTED` status.
4. If the citizen adds a photo, the API validates it and stores it in private `team6-incident-photos` (S3); the database keeps an attachment reference.

**Event flow.** A successful `photos/` object PUT in `team6-incident-photos`
triggers the asynchronous S3 event to `team6-record-photo` (Lambda). The
function writes a metadata manifest back to the bucket's `metadata/` prefix;
it does not decide incident status or expose the photo publicly. The function
is planned and locally tested, but this proposal does not claim it is deployed.

### Design decisions

| Decision                                                          | Why                                                                                                                       | What we give up                                                                                      |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Two Availability Zones with one EC2 application host in each      | The ALB can route to the surviving host if one application host or AZ fails; this meets the course diagram requirement.   | A second host and its EBS volume cost more, and deployment must keep both hosts on the same version. |
| One private single-AZ RDS PostgreSQL database                     | Relational tables and transactions fit incident status history and assignments; private subnets restrict database access. | The database remains an AZ single point of failure; a standby would cost more.                       |
| Public EC2 subnets with security groups restricted to ALB ingress | The hosts can reach ECR, S3 and SSM without a NAT gateway in the demo account.                                            | Public IP charges and stricter host hardening are needed; no public SSH or app ingress is allowed.   |
| S3 event to Lambda for photo metadata                             | A short background task can run after a successful upload, independently of the report request.                           | Event delivery is asynchronous and can repeat; the manifest writer must be idempotent and monitored. |

### If one Availability Zone fails

If `us-east-1b` fails, `team6-app-b` stops and `team6-alb` can use
`team6-app-a`; the database in `us-east-1a` remains available. If
`us-east-1a` fails, `team6-app-b` may still serve basic pages, but
`team6-db` is unavailable, so report and assignment operations stop. This
design does not claim full high availability.

## 4. AWS services

| Service                   | Block name(s) in the diagram                | What it does in our app                                                          | Why this service (one line)                                  |
| ------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Amazon VPC                | `team6-vpc`, its public and private subnets | Separates load balancer, application and database network access across two AZs. | Security groups and subnet boundaries restrict traffic.      |
| Application Load Balancer | `team6-alb`                                 | Terminates HTTPS and distributes web/API requests.                               | Health checks can route away from a failed application host. |
| Amazon EC2                | `team6-app-a`, `team6-app-b`                | Runs the Dockerized Next.js, NestJS and reverse proxy stack.                     | Keeps the academic prototype simple to operate.              |
| Amazon RDS for PostgreSQL | `team6-db`                                  | Stores users, incidents, assignments and status history.                         | Managed relational storage supports transactions.            |
| Amazon S3                 | `team6-incident-photos`                     | Stores private incident photos and Lambda metadata manifests.                    | Object storage keeps photo bytes out of the database.        |
| AWS Lambda                | `team6-record-photo`                        | Writes a manifest after a photo upload event.                                    | The short asynchronous job need not run on EC2.              |
| Amazon SNS                | `team6-alerts`                              | Sends generic demo emails to confirmed test subscribers.                         | Managed fan-out avoids maintaining a mail server.            |
| Amazon ECR                | `team6-images`                              | Stores versioned web and API container images.                                   | Deployment can pull immutable build artifacts.               |
| Amazon CloudWatch         | `team6-observability`                       | Collects application/Lambda logs, metrics and basic alarms.                      | The team can diagnose demo failures.                         |

## 5. Cost estimate

The one-month `us-east-1` AWS Pricing Calculator estimate assumes both
application hosts, the ALB and RDS run for all 730 hours. It also
includes 5 GB of S3 Standard storage with 1,000 writes and 5,000 reads, 1,000
Lambda invocations, and 2 GB of ECR images. These are planning assumptions,
not measured usage.

- **Shared link to the estimate:** https://calculator.aws/#/estimate?id=c40d6d6dabb3b6aec8535261f10ecdfba5ddc2e7
- **Monthly total (USD):** **$64.88 for the six services in the calculator**.
- **The three most expensive items:** EC2 with EBS, ALB, then RDS PostgreSQL.

| Item           | Settings                                            | Monthly cost (USD) |
| -------------- | --------------------------------------------------- | ------------------ |
| EC2 and EBS    | Two On-Demand Linux `t3.small`, 20 GB gp3 each.     | 33.57              |
| ALB            | One public ALB across two AZs with demo traffic.    | 17.01              |
| RDS PostgreSQL | One single-AZ `db.t4g.micro`, 20 GB gp2 storage.    | 13.98              |
| Other included | S3 $0.12, ECR $0.20, Lambda $0.00 at assumed usage. | 0.32               |

![Pricing Calculator estimate summary](images/01-cost-estimate.png)

The calculator subtotal **excludes public IPv4, CloudWatch, SNS and data
transfer**. At least four public IPv4 addresses are expected: two EC2 hosts and
one ALB address in each AZ. At [AWS's published $0.005 per address-hour](https://aws.amazon.com/vpc/pricing/), those
four addresses add about **$14.60 for 730 hours**, making the known monthly
amount at least **$79.48** before the other omitted charges. The team must
confirm actual addresses and service permissions in Learner Lab before
deployment.

Each Learner Lab account has **50 USD**. After every lab session, delete the
ALB, EC2 hosts, RDS instance and any unneeded EBS volumes, snapshots, public
IPv4 addresses, test objects and log groups following the team's approved
cleanup procedure. Stopping an EC2 instance alone does not remove all attached
storage and address charges. Never delete shared state or resources without
lead approval.

## 6. Team and roles

Student IDs are left blank for members to add before submission.

| Member          | Student ID | Role                                 | Owns in the diagram                                        | Backup for      |
| --------------- | ---------- | ------------------------------------ | ---------------------------------------------------------- | --------------- |
| PANG Lythong    |            | Infrastructure and integration lead  | VPC, subnets, ALB, EC2, IAM, ECR, deployment               | API integration |
| SOPHAT Odom     |            | Backend and database                 | NestJS incident/assignment flow, RDS schema and migrations | API integration |
| GUOV Houysang   |            | Admin frontend and quality           | Admin portal, map, CloudWatch validation                   | Portal QA       |
| MENG Leangei    |            | Citizen frontend and storage         | Citizen portal, location/photo flow, S3                    | Photo upload QA |
| NETH Tithyarita |            | Responder frontend and notifications | Responder portal, SNS integration, design                  | Notification QA |

The S3-triggered Lambda is an integration task shared by Lythong and Leangei;
its current plan is in `docs/lambda/lambda-plan.md`. The team must assign one
editor for each diagram revision to prevent conflicting SVG exports.

## 7. Risks

| Risk                                                          | What we will do if it happens                                                                                              |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Learner Lab blocks ALB, RDS, IAM or Lambda permissions.       | Check permissions with a small isolated test; ask the lecturer before changing the documented architecture.                |
| A full-month two-host estimate exceeds the 50 USD lab credit. | Review the calculator, run the demo only in scheduled sessions, and destroy disposable resources afterward.                |
| One AZ holds the single-AZ database.                          | Demonstrate the limitation honestly; retain migrations and backups, and avoid claiming database failover.                  |
| Optional photo events or SNS notifications fail.              | Keep the committed report intact, log the failure without private content, and retry/replay synthetic events after review. |
| The SVG and read-only link diverge after editing.             | Re-export the SVG, reopen it, create a new share link, and commit both changes together.                                   |

## 8. Plan until the next milestone

| Task                                                                  | Owner                         | Done when                                                                          | Due                                |
| --------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------- |
| Review and approve the proposed second EC2 host and diagram.          | Lythong and team              | Architecture decision and Terraform interfaces match the agreed design.            | Before infrastructure changes      |
| Confirm ERD/API contracts and complete report workflow.               | Odom and Lythong              | Submit → verify → assign → start → resolve works locally with authorization tests. | Next course milestone              |
| Integrate citizen, admin and responder views.                         | Leangei, Houysang, Tithyarita | Each role completes its part of the synthetic demo flow.                           | Next course milestone              |
| Validate private S3 photo flow and first Lambda event.                | Leangei and Lythong           | Local tests pass; approved lab test shows one manifest for a synthetic upload.     | Next course milestone              |
| Add student IDs; review and submit the proposal, link and screenshot. | Lythong and team              | Required files are Ready on the course site; leader sends the latest version.      | 22 Dec 2026, 5:00 PM Cambodia time |

## AI note (optional)

An AI tool suggested that two EC2 hosts alone would make the app highly
available. We checked the design and rejected that claim: the single-AZ RDS
instance is still a shared failure point. The diagram notes and failure section
state that limit explicitly.

---

## Before the leader sends

- [x] The read-only Archboard link opens without signing in and shows the same version as the SVG.
- [x] The diagram was exported from Archboard with **Export SVG picture** and is at `docs/architecture/architecture.svg`.
- [x] The SVG reopens in Archboard with editable blocks, zones and connections.
- [x] The team has added a real AWS Pricing Calculator link and screenshot at `docs/proposal/images/01-cost-estimate.png`.
- [ ] Student IDs and the two-host architecture change have been reviewed by the team.
- [ ] GitHub displays both images; **Check the repository** shows every file as **Ready**.
- [ ] A teammate has reviewed the pull request, it is merged into the default branch, and the leader has sent this version on the course site.
