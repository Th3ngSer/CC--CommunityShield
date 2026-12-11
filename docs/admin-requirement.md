# CommunityShield – Admin Portal Requirements

## 1. Introduction

The Admin Portal is one of the main parts of the CommunityShield system. It is designed for administrators to manage and monitor emergency reports submitted by citizens.

Through this portal, admins can view reported incidents, check the information, verify or reject reports, assign incidents to responders, and see incident locations on a map.

## 2. Main Objectives

The main purpose of the Admin Portal is to make it easier for administrators to manage emergency reports.

The portal should allow admins to:

- View all submitted incident reports.
- Search and filter incidents.
- Check incident details before making a decision.
- Verify or reject incident reports.
- Assign verified incidents to responders.
- View incident locations on a map.
- Monitor basic incident statistics from the dashboard.

## 3. Admin Role

The Admin Portal is only for authorized administrators. Admins need to log in before accessing the system.

After logging in, admins can manage incidents and perform the following actions:

- View the dashboard.
- View and manage incident reports.
- Verify or reject reports.
- Assign incidents to responders.
- View incident locations.

Regular citizens and responders should not have access to admin functions.

## 4. Dashboard

The dashboard gives admins a quick overview of what is happening in the system.

It should display:

- Total number of reported incidents.
- Number of pending incidents.
- Number of verified incidents.
- Number of rejected incidents.
- Number of assigned incidents.
- Recent incident reports.

This helps admins understand the current situation without checking every report one by one.

## 5. Incident Management

The incident management page allows admins to view and manage reports submitted by citizens.

It should include:

- A list of reported incidents.
- Incident title and type.
- Reported location.
- Date and time of the report.
- Current incident status.
- A search function to find specific incidents.
- Filters to find incidents by status or type.
- An option to open and view full incident details.

## 6. Incident Verification

Admins need to review reports before they are accepted as verified incidents.

The verification page should allow admins to:

- View the incident information.
- Check the description, location and uploaded photos, if available.
- Verify a report if the information is acceptable.
- Reject a report if the information is invalid or insufficient.
- Provide a reason when rejecting a report.

After an admin makes a decision, the incident status should be updated.

## 7. Responder Assignment

After an incident has been verified, the admin can assign it to a responder.

This page should allow admins to:

- View incidents that are ready for assignment.
- View the available responders.
- Select a responder for an incident.
- Confirm the assignment.
- See which responder has been assigned to each incident.

The assignment information should be saved so admins can check it later.

## 8. Incident Map

The incident map helps admins see where incidents have been reported.

It should allow admins to:

- View incident locations on a map.
- See incident markers based on their reported locations.
- Click a marker to view basic incident information.
- Identify incidents that have valid location information.

This feature helps admins understand where incidents are happening.

## 9. Admin Portal Layout

The Admin Portal should have a simple and clear layout so admins can easily find the features they need.

The main layout will include:

**Sidebar:**

- Dashboard
- Incidents
- Verification
- Assignments
- Incident Map

**Header:**

- Current page title.
- Admin account information.
- Logout option.

**Main Content:**

- Dashboard statistics.
- Incident tables.
- Verification details.
- Assignment information.
- Incident map.

## 10. Acceptance Criteria

The Admin Portal should meet the following requirements:

- Admins can log in and access the Admin Portal.
- Admins can view incident reports.
- Admins can search and filter incidents.
- Admins can review and verify reports.
- Admins can reject reports with a reason.
- Admins can assign verified incidents to responders.
- Admins can view incident locations on a map.
- Only authorized admins can perform admin actions.

## 11. Test Cases

The following test cases will be used to check whether the Admin Portal works correctly during the testing phase.

| Test ID | Feature       | Test Scenario                                           | Expected Result                                   |
| ------- | ------------- | ------------------------------------------------------- | ------------------------------------------------- |
| TC-01   | Dashboard     | Open the dashboard                                      | Dashboard statistics are displayed.               |
| TC-02   | Incident List | Open the incident page                                  | The list of incidents is displayed.               |
| TC-03   | Search        | Search for an incident                                  | The matching incident is displayed.               |
| TC-04   | Filter        | Filter incidents by status                              | Only matching incidents are displayed.            |
| TC-05   | Verification  | Verify a pending incident                               | The incident status is updated to verified.       |
| TC-06   | Rejection     | Reject an incident and enter a reason                   | The incident is rejected and the reason is saved. |
| TC-07   | Assignment    | Assign a verified incident to a responder               | The selected responder is assigned successfully.  |
| TC-08   | Map           | Open the incident map                                   | Incident locations are displayed on the map.      |
| TC-09   | Map           | Click an incident marker                                | Basic incident information is displayed.          |
| TC-10   | Authorization | Try to access the Admin Portal without admin permission | Access is denied.                                 |

_Note: These test cases are prepared for the planning stage. Actual test results will be recorded when the Admin Portal is implemented._

## 12. Dependencies

The Admin Portal needs to connect with the backend APIs to get incident information and perform admin actions.

I will coordinate with the backend developer to confirm:

- How to get the incident list.
- How to update incident verification status.
- How to assign incidents to responders.
- What incident statuses are supported.
- How incident location information is returned by the API.

I will also coordinate with the project lead about admin authentication, permissions and the overall system structure.

## 13. Admin Portal UI Design

The Admin Portal UI mockup is designed using Figma to show the layout and appearance of the main admin pages.

**Figma Link:** [CommunityShield – UI](https://www.figma.com/design/TcwPI6e8DQK6AWDzZK4KCA/Community-Shield?node-id=1-2&t=O80Wr2rgVO47h9Zh-1)

The design includes:

- Admin Login
- Dashboard
- Incident Management
- Incident Verification
- Responder Assignment
- Incident Map
- Admin Profile
