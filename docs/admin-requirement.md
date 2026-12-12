# CommunityShield – Admin Portal Requirements

## 1. Introduction

The Admin Portal is one of the main parts of the CommunityShield system. It is designed for authorized administrators to manage and monitor emergency reports submitted by citizens.

Through this portal, admins can view incident reports, review submitted information, verify or reject reports, assign verified incidents to responders, and monitor incident locations on a map.

The Admin Portal is part of the shared CommunityShield frontend built with Next.js. It connects to the NestJS backend through REST APIs.

## 2. Main Objectives

The main purpose of the Admin Portal is to make it easier for administrators to manage emergency reports.

The portal should allow admins to:

- View all submitted incident reports.
- Search and filter incidents.
- Review incident details before making a decision.
- Verify or reject incident reports.
- Assign verified incidents to available responders.
- View incident locations on a map.
- Monitor basic incident statistics from the dashboard.
- View important account and system information.

## 3. Admin Role and Permissions

The Admin Portal is only for authorized administrators.

Admins must log in before accessing the portal. The system should check their credentials and confirm that their account has the ADMIN role.

After successful login, admins can:

- View the dashboard.
- View and manage incident reports.
- Verify or reject reports.
- Assign verified incidents to responders.
- View incident locations on a map.
- View their account information.
- Log out of the system.

Regular citizens and responders must not be allowed to access admin pages or perform admin actions.

Admin permissions must be checked by the backend, not only by hiding frontend pages.

There should be no public Admin Registration page. Admin accounts must be created or authorized through the system setup or an authorized process.

## 4. Admin Login

The Admin Login page allows authorized administrators to access the Admin Portal.

It should include:

- CommunityShield logo and system name.
- Admin Portal title.
- Email address input.
- Password input.
- Show/hide password option.
- Sign In button.
- Error message for invalid login credentials.

After successful authentication, the admin should be redirected to the Dashboard.

If the user does not have admin permission, access to the Admin Portal must be denied.

## 5. Dashboard

The dashboard gives admins a quick overview of the current emergency reports in the system.

It should display:

- Total number of reported incidents.
- Number of pending incidents.
- Number of verified incidents.
- Number of rejected incidents.
- Number of assigned incidents.
- Recent incident reports.
- A small overview of incident locations or map information.

The dashboard may also display simple charts to help admins understand incident statistics.

This helps admins understand the current situation without checking every report individually.

## 6. Incident Management

The Incident Management page allows admins to view and manage reports submitted by citizens.

It should include:

- A list of reported incidents.
- Incident title and type.
- Reported location.
- Date and time of the report.
- Current incident status.
- Search function to find specific incidents.
- Filters to find incidents by status or type.
- An option to open and view full incident details.

Admins should be able to review the submitted information before taking further action.

## 7. Incident Verification

The Incident Verification page allows admins to review reports before accepting them as verified incidents.

It should allow admins to:

- View pending incident reports.
- Check incident descriptions and locations.
- View uploaded photos, if available.
- Verify a report if the information is acceptable.
- Reject a report if the information is invalid or insufficient.
- Provide a reason when rejecting a report.
- View the updated incident status after making a decision.

After an admin makes a decision, the incident status should be updated and saved through the backend API.

## 8. Responder Assignment

The Responder Assignment page allows admins to assign verified incidents to responders.

It should allow admins to:

- View verified incidents that are ready for assignment.
- View available responders.
- Select a responder for an incident.
- Confirm an assignment.
- View the assigned responder's information.
- Check the assignment status.
- View existing assignments.

The assignment information should be saved so admins can check it later.

## 9. Incident Map

The Incident Map page helps admins monitor where incidents have been reported.

It should allow admins to:

- View incident locations on a map.
- Display incident markers based on reported locations.
- Click a marker to view basic incident information.
- Identify incidents with valid location information.
- View incident details associated with a selected marker.

Only incidents with valid location information should appear as map markers.

## 10. Admin Profile and Portal Layout

### 10.1 Admin Profile

The Admin Portal header should display basic administrator account information.

It should include:

- Admin name or display name.
- Admin role.
- Profile icon or avatar.
- Dropdown menu with account information and Logout option.

A separate profile page is not required for the current MVP unless the team agrees to add one.

### 10.2 Main Portal Layout

The Admin Portal should have a simple and consistent layout so admins can easily find the features they need.

**Sidebar:**

- Dashboard
- Incidents
- Verification
- Assignments
- Incident Map

**Header:**

- Current page title.
- Admin account information.
- Profile dropdown.
- Logout option.

**Main Content:**

- Dashboard statistics.
- Incident tables.
- Incident verification details.
- Responder assignment information.
- Incident map.

The interface should be responsive and maintain a consistent design across the Admin Portal pages.

## 11. Acceptance Criteria

The Admin Portal should meet the following requirements:

- Authorized admins can log in successfully.
- Users without admin permission cannot access admin functions.
- Admins can view dashboard statistics.
- Admins can view incident reports.
- Admins can search and filter incidents.
- Admins can review incident details.
- Admins can verify reports.
- Admins can reject reports with a reason.
- Admins can assign verified incidents to responders.
- Admins can view responder assignment information.
- Admins can view incident locations on a map.
- Admins can log out successfully.

## 12. Test Cases

The following test cases will be used to check whether the Admin Portal works correctly during the testing phase.

| Test ID | Feature       | Test Scenario                                           | Expected Result                                                |
| ------- | ------------- | ------------------------------------------------------- | -------------------------------------------------------------- |
| TC-01   | Admin Login   | Log in with valid admin credentials                     | Admin is redirected to the Dashboard.                          |
| TC-02   | Authorization | Try to access the Admin Portal without admin permission | Access is denied.                                              |
| TC-03   | Dashboard     | Open the dashboard                                      | Dashboard statistics are displayed.                            |
| TC-04   | Incident List | Open the incident page                                  | The list of incidents is displayed.                            |
| TC-05   | Search        | Search for an incident                                  | Matching incidents are displayed.                              |
| TC-06   | Filter        | Filter incidents by status                              | Only matching incidents are displayed.                         |
| TC-07   | Verification  | Verify a pending incident                               | The incident status is updated to verified.                    |
| TC-08   | Rejection     | Reject an incident and enter a reason                   | The incident is rejected and the reason is saved.              |
| TC-09   | Assignment    | Assign a verified incident to a responder               | The selected responder is assigned successfully.               |
| TC-10   | Map           | Open the incident map                                   | Valid incident locations are displayed on the map.             |
| TC-11   | Map           | Click an incident marker                                | Basic incident information is displayed.                       |
| TC-12   | Admin Profile | Log out from the Admin Portal                           | The admin session ends and the user returns to the login page. |

_Note: These test cases are prepared for the planning stage. Actual test results will be recorded when the Admin Portal is implemented and tested._

## 13. Dependencies

The Admin Portal needs to connect with the backend APIs to retrieve incident information and perform admin actions.

I will coordinate with the backend developer to confirm:

- How to retrieve the incident list.
- How to retrieve incident details.
- How to update incident verification status.
- How to reject incidents and save rejection reasons.
- How to assign incidents to responders.
- How to retrieve available responders.
- What incident statuses are supported.
- How incident location information is returned by the API.

I will also coordinate with the project lead about:

- Admin authentication.
- Role-based permissions.
- Frontend and backend integration.
- Overall system architecture.

## 14. Admin Portal UI Design

The Admin Portal UI mockup is designed using Figma to show the layout and appearance of the main admin pages.

**Figma Link:** [CommunityShield – UI](https://www.figma.com/design/TcwPI6e8DQK6AWDzZK4KCA/Community-Shield?node-id=1-2&t=O80Wr2rgVO47h9Zh-1)

The design includes:

- Admin Login.
- Dashboard.
- Incident Management.
- Incident Verification.
- Responder Assignment.
- Incident Map.
- Admin Profile (dropdown in the header).

The interface uses a consistent dark navy dashboard style to provide a clear and professional administration experience.

_Note: The Admin Portal is part of an academic prototype and uses synthetic incident data. It is not an official emergency dispatch service._
