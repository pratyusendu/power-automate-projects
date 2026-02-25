# Compliance and Policy Monitor

## Industry Context
Created for legal, risk, and compliance teams that need continuous monitoring of policy, contract, and certificate validity across the enterprise.

## System Design Diagram

```mermaid
flowchart LR
    A[Vercel Daily Cron Trigger] --> B[POST /api/run-compliance-check]
    B --> C[Load Compliance Register from SharePoint]
    C --> D[Evaluate Expiry Windows and Policy Rules]
    D --> E{Current Stage}
    E -->|90/60/30 Days| F[Reminder Notification]
    E -->|14 Days| G[Critical Escalation]
    E -->|Expired| H[Immediate Alert and Incident Flag]
    F --> I[Update Reminder Stage and Timestamp]
    G --> I
    H --> I
    I --> J[Compliance Run Log and Reporting Data]
```

## Complete Workflow

1. Scheduled job calls `/api/run-compliance-check` each day.
2. API reads active compliance records from SharePoint register.
3. Rule engine computes days-to-expiry and required communication stage.
4. Reminder notifications are issued at preconfigured milestone windows.
5. Critical escalations are sent to owners and escalation contacts.
6. Expired items are flagged immediately for management visibility.
7. Reminder stage, status, and last action timestamps are persisted.
8. Compliance summary data is retained for audit and governance reporting.

## Integration Scope

- SharePoint for compliance source records and lifecycle logging.
- Teams and email for reminders and escalation notifications.
- Vercel Cron for reliable daily orchestration.

## Industry Impact

- Lower risk of missed renewals and policy lapses.
- Improved compliance posture with proactive alerts.
- Consistent escalation handling for critical documents.
- Strong audit readiness with complete reminder history.

## Collaboration with Industry

We can collaborate with compliance and risk leaders to tailor reminder cadences, escalation protocols, and reporting outputs to your governance framework and regulatory context.
