# 💼 Sales CRM Sync & Alert Engine

**Stack:** Next.js 14, Salesforce API, SharePoint, Teams

## What it does
- Syncs Salesforce opportunities to SharePoint in real-time
- Calculates dynamic lead scores (0-100)
- Fires Teams and email alerts for high-value deals
- Weekly pipeline digest email every Monday 8am

## Deploy
```bash
npm install && cp .env.example .env.local && npm run dev
```

## APIs
- `POST /api/sync-deal` — Sync deal stage change and fire alerts
- `GET /api/weekly-digest` — Trigger weekly pipeline report (for Vercel Cron)

## Lead Score Formula
- Amount (40pts) + Probability (30pts) + Close Date urgency (20pts) + Stage bonus (10pts)
