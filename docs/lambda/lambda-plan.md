# Lambda Plan

- **Team:** Team 6
- **Project name:** CommunityShield — Cloud-Based Emergency and Disaster Management System
- **Team repository URL:** https://github.com/Th3ngSer/CC--CommunityShield
- **Lab session date:** Week 16
- **Members present:** team roster: PANG Lythong, GUOV Houysang, NETH Tithyarita, SOPHAT Odom, MENG Leangei
- **Report written by:** PANG Lythong

---

## 1. Our app and where Lambda fits

CommunityShield is an academic web application for flood incident reporting in Cambodia: citizens submit reports with optional photos, administrators verify and assign incidents, and responders update their progress. Next.js and NestJS run in Docker on EC2, with PostgreSQL on RDS and private S3 photo storage; the API handles authentication, validation and incident status changes. Recording photo upload metadata and sending incident notifications are background jobs that can run independently of the user's request, so Lambda is a suitable complement to the web server.

## 2. Event inventory

| #   | When ___ happens (the event)                                             | Event source (service and event type)                                                         | Function name             | Then ___ (what the function does)              | Result goes to                       | Now / Later                                       |
| --- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ------------------------- | ---------------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| 1   | A citizen's incident photo is successfully uploaded                      | S3 `team6-incident-photos-<Account ID>`, `s3:ObjectCreated:Put`, prefix `photos/`             | `team6-record-photo`      | Records upload metadata as a JSON manifest     | Same private S3 bucket, `metadata/`  | Now — first function                              |
| 2   | A photo is explicitly removed from an unversioned demo bucket            | S3 `team6-incident-photos-<Account ID>`, `s3:ObjectRemoved:Delete`, prefix `photos/`          | `team6-record-deletion`   | Records the deletion as a separate audit event | Same private S3 bucket, `deletions/` | Now — design only; not enabled for first function |
| 3   | A citizen submits a valid incident and the RDS transaction commits       | EventBridge custom event, source `communityshield.incidents`, detail-type `IncidentSubmitted` | `team6-notify-admin`      | Publishes a generic new-report notification    | SNS admin test topic                 | Later                                             |
| 4   | An administrator assigns a verified incident and the transaction commits | EventBridge custom event, source `communityshield.incidents`, detail-type `IncidentAssigned`  | `team6-notify-responder`  | Publishes an assignment notification           | SNS responder test topic             | Later                                             |
| 5   | An assigned responder resolves an incident and the transaction commits   | EventBridge custom event, source `communityshield.incidents`, detail-type `IncidentResolved`  | `team6-notify-resolution` | Publishes a generic resolution notification    | SNS confirmed test subscription      | Later                                             |

Rows 1–2 support the citizen's optional photo workflow and its auditability; rows 3–5 support reporting, administrator assignment and responder resolution. Now means the trigger uses the S3 mechanism learned in Lab 6, not that the function is already deployed. Only row 1 is selected for this milestone. Row 2 is a future extension of the Lab 6 pattern; a versioned bucket would require an explicit delete-marker policy and appropriate event type. The application does not currently promise photo deletion to users. Later means outside the current lab mechanism, not necessarily outside the four-week project. SNS demo subscribers are not a per-user notification routing system.

## 3. The first function we will build

| Item                              | Our answer                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Function name                     | `team6-record-photo`                                                                                                                                                                                                                                                                                                                                  |
| User story it serves              | As a citizen, I want to attach a photo to my flood report so administrators can assess the situation; as an administrator, I want reliable upload metadata for troubleshooting and audit.                                                                                                                                                             |
| Trigger                           | Bucket: `team6-incident-photos-<Account ID>` · Event type: `s3:ObjectCreated:Put` · Prefix filter: `photos/` · Suffix filter: none (handler accepts `.jpg`, `.jpeg`, `.png`).                                                                                                                                                                         |
| What it reads from the event      | Each record's `eventSource`, `eventName`, `eventTime`, `s3.bucket.name`, `s3.object.key`, `size`, `eTag` and `sequencer`. Decode the object key with `unquote_plus`.                                                                                                                                                                                  |
| What it does, step by step        | 1. Check source, bucket, PUT event and prefix. 2. Decode the key; skip unsupported suffixes or sizes outside 1–5 MiB. 3. Create a deterministic ID from bucket, key and sequencer; build a JSON record of the upload. 4. Write it to `metadata/<event-id>.json`. 5. Log one success line with the event ID and size.                                  |
| What it writes, and where         | A private JSON upload manifest in the same S3 bucket under `metadata/`, plus a CloudWatch log line. It does not move, delete or alter the original photo or update RDS.                                                                                                                                                                               |
| Runtime                           | Python 3.12                                                                                                                                                                                                                                                                                                                                           |
| Execution role                    | `LabRole` for the course lab (subject to available permissions); a scoped Lambda execution role for the integrated deployment.                                                                                                                                                                                                                        |
| Memory and timeout                | 128 MB, 10 seconds initially; the function parses small JSON and makes one S3 PUT per matching record, without downloading the image. Verify in the lab and adjust only if measurements require it.                                                                                                                                                   |
| What it writes to CloudWatch Logs | `/aws/lambda/team6-record-photo`: `recorded photo event=<event-id> size=52310 bytes`; do not log names, locations, object keys or report content.                                                                                                                                                                                                     |
| What happens if it fails          | S3 upload remains intact. Propagate unexpected errors so Lambda can retry; asynchronous function errors are retried twice by default. Replaying a record writes the same manifest key and content. After retries are exhausted, inspect errors and replay a retained synthetic event manually; an on-failure destination can be added after approval. |

**Input/output contract.** Set the environment variable `PHOTO_BUCKET` to the exact deployed bucket name. The API remains responsible for checking actual JPEG/PNG content, size, authorization and storing the attachment's S3 key in RDS. Use a server-generated opaque unique key under `photos/` for each upload and a single `PutObject` call (maximum 5 MiB); no multipart trigger is needed for this design. The manifest is a historical upload record, not a proof of image validity, current existence or successful RDS attachment association. An upload can succeed even if a later database write fails; orphan cleanup is separate work. No raw image, user identifier, incident description or coordinates appear in logs. Manifest data stays private; retention follows the approved demo cleanup policy.

Example result (synthetic values):

```json
{
  "schemaVersion": 1,
  "bucket": "team6-incident-photos-123456789012",
  "objectKey": "photos/test.jpg",
  "sizeBytes": 52310,
  "eTag": "example-etag",
  "sequencer": "0000000000000001",
  "uploadedAt": "2026-12-11T09:00:00Z"
}
```

The deterministic ID includes the S3 sequencer so two distinct PUT operations do not overwrite each other's audit record. Duplicate delivery of the same event produces the same logical manifest; a versioned bucket may retain extra identical versions and logs may repeat. This is not an exactly-once execution guarantee.

### Loop check

- Does it write into the bucket that triggers it? **Yes.**
- The notification watches only PUT events under `photos/`; all outputs are under `metadata/`. Therefore the manifest PUT cannot start the function again. The handler also checks the prefix defensively. Never configure an unfiltered PUT trigger for this function.

## 4. Event flow

![Event flow for the first function](images/01-event-flow.png)

The citizen uploads through the authenticated NestJS API; after S3 stores the photo it asynchronously invokes Lambda through its filtered notification. The API records the attachment reference in RDS independently, while Lambda writes the audit manifest. The administrator uses the existing authorized application to see the photo, not a public bucket URL.

![CommunityShield architecture and CI/CD](images/04-aws-architecture.png)

The first function extends the current EC2/Docker architecture, not replaces it. GitHub Actions validates and builds web/API images for ECR; approved deployment uses SSM to update EC2. Terraform provisions resources. In the lab use the provided LabRole; in the shared deployment grant Lambda only `s3:PutObject` on the bucket's `metadata/*` and CloudWatch logging permissions. Grant S3 invocation through the function resource policy constrained to the source bucket ARN and account. Keep the bucket private, enable encryption, and use the EC2 role for photo access. The function does not require VPC or database connectivity. Terraform's storage owner configures the bucket notification only after the Lambda invocation permission exists; avoid competing notification resources for the same bucket. Name the function and bucket according to the course rules and tag supported resources `Project=team6`. EventBridge/SNS incident notifications remain a Later branch.

## 5. Test plan

| #   | What we do                                     | What we expect to see                                                                                                      |
| --- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1   | PUT a synthetic `photos/test.jpg` (valid size) | One logical manifest in `metadata/`, original photo unchanged and a `recorded photo` log line                              |
| 2   | PUT `photos/test.txt` or a zero-byte image     | Handler skips the record; no manifest                                                                                      |
| 3   | PUT `metadata/manual.json`                     | Trigger does not run; no recursive invocation                                                                              |
| 4   | Replay the same valid event twice              | Same manifest key and content; no additional logical record                                                                |
| 5   | PUT `photos/test photo.png`                    | Manifest contains decoded key with space                                                                                   |
| 6   | Mock an S3 write failure                       | Handler raises error; original photo remains; CloudWatch records failure on AWS                                            |
| 7   | PUT fifty small synthetic photos in one minute | Eventually one logical manifest per distinct upload, subject to concurrency and retry limits; inspect Errors and Throttles |
| 8   | Submit a citizen report without a photo        | Incident workflow works; no photo event is generated                                                                       |

Local tests cover the handler using a mocked S3 client. Actual S3 trigger, IAM, CloudWatch and integrated application checks require a permitted AWS environment. Evidence should be captured from the actual lab; never use synthetic screenshots as deployment proof.

## 6. Evidence (if you built a prototype today)

No AWS prototype has been deployed or verified for this report yet; diagrams are design illustrations, not console evidence. A draft handler and offline tests are supplied separately. Add actual `images/02-trigger.png` and `images/03-log.png` only after a successful lab run.

## 7. Who did what

The table below is a proposed allocation for the lab/report; replace it with confirmed contributions after the team session, rather than claiming work not performed.

| Member          | Part of the work today                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| PANG Lythong    | Proposed: architecture review, Lambda trigger/IAM and Terraform integration, submission coordination |
| GUOV Houysang   | Proposed: report editing, test plan, CloudWatch evidence and peer review                             |
| NETH Tithyarita | Proposed: Python handler and Later SNS notification design                                           |
| SOPHAT Odom     | Proposed: backend upload contract, RDS attachment consistency and Later event publishing             |
| MENG Leangei    | Proposed: citizen photo upload story, private S3 bucket and trigger integration                      |

## 8. Questions

1. **Why is the work of your first function better done by a Lambda function than by the code on your EC2 web server?** The photo upload manifest is short background work that does not need to delay the citizen's response. S3 invokes Lambda when an upload succeeds, so the web server can concentrate on authentication and incident persistence. The function scales separately and does not need a continuously running worker.
2. **Choose one event from your table that would not suit Lambda, or that you marked Later. Why not, or what is missing?** `IncidentAssigned` is Later because the assignment is a business transaction in NestJS and RDS, not an S3 event. We need a custom EventBridge event published after the transaction succeeds, a matching rule and SNS permissions, which go beyond Lab 6. The assignment itself must stay in the API; Lambda handles only its notification.
3. **Fifty users upload a file in the same minute. What does Lambda do, and what would your EC2 web server have to do to handle the same work itself?** S3 sends upload events and Lambda can run multiple invocations concurrently, subject to account and function limits; excess work may be queued or retried. Our deterministic manifest IDs tolerate duplicate delivery. Without Lambda, EC2 would need a background worker, a queue or scheduling mechanism and sufficient capacity to process the burst alongside web requests.

---

## Before the leader sends

- [ ] Every name follows the naming rules above.
- [ ] The event inventory has at least four rows from at least two user stories.
- [ ] Section 3 is complete, including the loop check.
- [ ] Every picture shows in the Workspace tab of the course website.
- [ ] The pull request is merged into `main`.
- [ ] The Lab 6 resources are deleted, and any prototype function and bucket are either deleted or named by the rules above.

References: [Course instructions](https://github.com/RathpiseyAlpha/ITC-I5GIC-CC/blob/main/labs/project/lambda-plan.md), [S3 event structure](https://docs.aws.amazon.com/AmazonS3/latest/userguide/notification-content-structure.html), [S3 notifications](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html), [Lambda with S3](https://docs.aws.amazon.com/lambda/latest/dg/with-s3.html), [Lambda retries](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html).
