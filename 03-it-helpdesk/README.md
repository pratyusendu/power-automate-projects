# IT HelpDesk Auto-Resolver

## Industry Context
Designed for IT operations teams aiming to reduce ticket queues, improve first-contact resolution, and focus engineers on high-value incidents.

## System Design Diagram

```mermaid
flowchart LR
    A[User Ticket Submission] --> B[Next.js UI]
    B --> C[POST /api/resolve-ticket]
    C --> D[Azure OpenAI Classification]
    D --> E{Resolution Path}
    E -->|Password Reset| F[Microsoft Graph User Action]
    E -->|Account Unlock| G[Microsoft Graph User Action]
    E -->|VPN or Known Issue| H[Knowledge Response]
    E -->|Complex Issue| I[ServiceNow Incident]
    F --> J[Teams and Email Update]
    G --> J
    H --> J
    I --> J
    J --> K[SharePoint Resolution Log]
```

## Complete Workflow

1. User submits issue details via helpdesk interface.
2. `/api/resolve-ticket` normalizes and validates the request payload.
3. Azure OpenAI classifies ticket intent, urgency, and service category.
4. Resolver selects automated action for predefined categories.
5. Graph-based operations execute account actions where appropriate.
6. Non-automatable issues are escalated to ServiceNow with context.
7. User and IT team receive resolution or escalation notifications.
8. Run metadata and SLA-relevant events are logged for reporting.

## Integration Scope

- Azure OpenAI for ticket categorization.
- Microsoft Graph for identity-level remediation tasks.
- ServiceNow for incident escalation and lifecycle tracking.
- SharePoint for historical analytics and audit log retention.

## Industry Impact

- Improved service desk response and resolution times.
- Lower operational load for level-1 support teams.
- Consistent triage quality across varying ticket volume.
- Better IT service governance with decision transparency.

## Collaboration with Industry

We can collaborate with ITSM stakeholders to define automation guardrails, build category playbooks, and support continuous improvement using operational metrics.
