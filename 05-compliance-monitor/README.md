# 🛡️ Compliance & Policy Monitor

**Stack:** Next.js 14, SharePoint, Teams, Vercel Cron

## What it does
- Monitors all company documents for expiry dates
- 3-stage reminder cadence: 90, 60, 30 days before expiry
- Critical escalation at 14 days
- Immediate alerts for expired documents
- Monthly compliance report to management
- Vercel Cron runs daily at 7am UTC automatically

## Deploy
```bash
npm install && cp .env.example .env.local && npm run dev
```

## Cron Schedule
Configured in `vercel.json` — runs daily at 7:00 UTC automatically on Vercel Pro.

## SharePoint List: ComplianceRegister
Columns: Title, DocumentType, DocumentOwner, EscalationContact, VendorName, ExpiryDate, Status, LastReminderSent, ReminderStage, DocumentUrl, AutoRenew, RenewalCost

## APIs
- `POST /api/run-compliance-check` — Manually trigger compliance check
