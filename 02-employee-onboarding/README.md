# 👤 Employee Onboarding Orchestrator

**Stack:** Next.js 14, Microsoft Graph API, ServiceNow, Azure AD

## What it does
Automates 40+ onboarding tasks when a new hire is added:
- Creates Azure AD account and assigns M365 license
- Submits IT equipment ticket in ServiceNow
- Requests application access (Slack, Jira, GitHub, etc.)
- Assigns onboarding buddy from SharePoint list
- Sends personalized welcome email
- Posts team announcement in Teams
- Schedules Day 7 and Day 30 check-ins

## Deploy
```bash
npm install && cp .env.example .env.local && npm run dev
```

## API
`POST /api/onboard-employee` — Start onboarding for a new employee

## SharePoint Lists Required
- **NewHires**: FirstName, LastName, Department, JobTitle, StartDate, ManagerEmail, Office, PersonalEmail, EquipmentType, RequiredApplications
- **OnboardingLog**: Title(RunID), Status, AADUserID, UPN, CompletedAt
- **OnboardingBuddies**: Email, Department, LastAssigned, Available
