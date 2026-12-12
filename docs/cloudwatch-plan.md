# HOU-02: CloudWatch Module Planning

## 1. Introduction

This document explains how we plan to use Amazon CloudWatch in the CommunityShield project.

CloudWatch will help us monitor application logs, check for errors, and identify problems that may happen while the system is running.

For this task, I will focus on planning the monitoring setup. The actual Terraform configuration will be done later as part of HOU-06.

## 2. Objectives

The main goals of this monitoring plan are to:

- Collect application logs from the backend.
- Identify errors that happen when the API is running.
- Monitor the health of the backend service.
- Organize application logs using CloudWatch Log Groups.
- Set up alarms to detect important problems.
- Help the team find and fix issues during testing.

## 3. Application Logs

The main application we plan to monitor is the CommunityShield backend API, which is built with NestJS.

The logs should provide useful information about what happens in the application, such as:

| Log information    | Description                                         |
| ------------------ | --------------------------------------------------- |
| Timestamp          | Shows when an event happens.                        |
| Log level          | Shows whether the message is INFO, WARN, or ERROR.  |
| API errors         | Helps the team understand errors from API requests. |
| Application events | Records important activities in the backend.        |
| Health status      | Helps check whether the backend API is working.     |

I will coordinate with the Backend Engineer to confirm which log information is available.

## 4. CloudWatch Log Group

For the backend application, I propose using the following log group:

| Log Group              | Purpose                                           |
| ---------------------- | ------------------------------------------------- |
| `/communityshield/api` | Stores logs from the CommunityShield backend API. |

This will keep the backend logs in one place so the team can check them when problems occur.

Other log groups can be added later if the project needs to monitor more services.

## 5. Metrics to Monitor

The following metrics are planned for monitoring:

| Metric            | Purpose                                                |
| ----------------- | ------------------------------------------------------ |
| API error count   | Shows how many API errors occur.                       |
| API request count | Helps the team understand API activity.                |
| API health status | Helps check whether the backend service is responding. |

The final metrics will depend on the backend logging and AWS configuration.

## 6. CloudWatch Alarm

I plan to use a CloudWatch alarm to detect an increase in backend API errors.

The proposed alarm will have the following settings:

- **Purpose:** Detect repeated or increased API errors.
- **Metric:** Backend API error count.
- **Threshold:** To be decided with the team.
- **Evaluation period:** To be confirmed during implementation.
- **Action:** Send a notification when the alarm is triggered.

The final alarm settings will be configured during HOU-06.

## 7. Notification Plan

Amazon SNS may be used to send notifications when a CloudWatch alarm is triggered.

The expected process is:

1. CloudWatch monitors the selected metric.
2. The alarm checks whether the metric reaches the configured threshold.
3. The alarm changes to the ALARM state.
4. Amazon SNS sends a notification to the configured subscribers.

The notification setup will be discussed with the Project Lead before implementation.

## 8. Security Considerations

When collecting application logs, we need to consider security:

- Do not include passwords or authentication tokens in logs.
- Avoid recording sensitive personal information.
- Use IAM permissions to control access to CloudWatch.
- Allow only authorized team members to view monitoring information.
- Use synthetic data for testing and project demonstrations.
- Set an appropriate log retention period.

## 9. Team Coordination

The CloudWatch module depends on work from other team members.

| Team member   | Responsibility                                                      |
| ------------- | ------------------------------------------------------------------- |
| PANG Lythong  | AWS architecture, Terraform, IAM permissions, and deployment.       |
| SOPHAT Odom   | Backend application logs and API error information.                 |
| GUOV Houysang | CloudWatch planning, log groups, alarm planning, and documentation. |

I will coordinate with Odom to understand the backend logs and with Lythong to confirm the AWS monitoring setup.

## 10. Next Steps

The following tasks are planned for HOU-06:

1. Create the CloudWatch Log Group using Terraform.
2. Connect the backend application logs to CloudWatch.
3. Configure the required monitoring metrics.
4. Create a CloudWatch alarm for API errors.
5. Connect the alarm to Amazon SNS if approved.
6. Test whether logs are received correctly.
7. Test the alarm and capture screenshots as evidence.

## 11. Expected Result

After implementation, the team should be able to view CommunityShield backend logs in CloudWatch, identify application errors, and demonstrate an alarm when a configured problem occurs.

This document describes the monitoring plan for HOU-02. The actual AWS configuration and testing will be completed later in HOU-06.
