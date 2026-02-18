# 🎫 IT HelpDesk Auto-Resolver

**Stack:** Next.js 14, Azure OpenAI, Microsoft Graph API, ServiceNow

## What it does
- Classifies incoming IT tickets using GPT-4o
- Auto-resolves: password resets, account unlocks, VPN issues
- Creates ServiceNow incident for complex issues
- Notifies IT team via Teams
- Logs everything to SharePoint

## Deploy
```bash
npm install && cp .env.example .env.local && npm run dev
```

## API
`POST /api/resolve-ticket` — Submit and auto-resolve a ticket

## Auto-Resolution Matrix
| Category | Method | Rate |
|----------|--------|------|
| PASSWORD_RESET | Graph API PATCH /users | 99% |
| ACCOUNT_UNLOCK | Graph API PATCH /users | 99% |
| VPN_HELP | KB article lookup | 85% |
| Others | ServiceNow ticket | Escalate |
