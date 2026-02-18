# ⚡ Power Automate — 5 Production-Grade Industry Projects

Complete, Vercel-ready Next.js applications for real business automation.
Each project is a standalone app: deploy independently, plug in your API keys, go live.

---

## Projects

| # | Folder | Project | Industry | Key Integrations |
|---|--------|---------|----------|-----------------|
| 1 | `01-invoice-processor` | 🧾 AI Invoice Processor | Finance | Azure OpenAI, SharePoint, ERP, Approvals |
| 2 | `02-employee-onboarding` | 👤 Employee Onboarding | HR/IT | Azure AD, M365, ServiceNow, Teams |
| 3 | `03-it-helpdesk` | 🎫 IT HelpDesk Resolver | IT Ops | Azure OpenAI, Graph API, ServiceNow |
| 4 | `04-sales-crm` | 💼 Sales CRM Sync | Sales | Salesforce, SharePoint, Teams |
| 5 | `05-compliance-monitor` | 🛡️ Compliance Monitor | Legal | SharePoint, Teams, Vercel Cron |

---

## Quick Start (Any Project)

```bash
# 1. Enter the project directory
cd 01-invoice-processor

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local with your API keys

# 4. Run locally
npm run dev
# → http://localhost:3000

# 5. Build for production
npm run build
```

---

## Deploy to Vercel

### Option A: Vercel CLI
```bash
npm i -g vercel
cd 01-invoice-processor
vercel
# Follow the prompts, set env vars when asked
```

### Option B: GitHub + Vercel Dashboard
1. Push the project folder to a GitHub repo
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import repo → Select project
4. Add environment variables (from .env.example)
5. Deploy

### Option C: Deploy Button
Each project has a one-click deploy button in its README.

---

## Setting Environment Variables in Vercel

1. Go to your project in Vercel Dashboard
2. **Settings** → **Environment Variables**
3. Add each variable from `.env.example`
4. Redeploy to apply

---

## Architecture Overview

All 5 projects follow the same pattern:

```
Next.js Frontend (pages/)
    ↓
API Routes (pages/api/)      ← All business logic here
    ↓
External Services:
  • Microsoft Graph API      → Azure AD, SharePoint, Outlook, Teams
  • Azure OpenAI             → AI extraction & classification
  • ServiceNow               → Ticketing & ITSM
  • Salesforce               → CRM data
  • ERP REST API             → Financial systems
  • SMTP / MS Graph Mail     → Email notifications
  • Teams Webhooks           → Instant notifications
```

---

## Demo Mode

All projects work without API keys in demo mode:
- Mock data is shown in the UI
- API calls log to console instead of hitting real services
- Perfect for development and demos

To go fully live, set all variables in `.env.local` or Vercel Dashboard.

---

## Shared Prerequisites

For Microsoft integrations (projects 1, 2, 3, 5):

### Azure App Registration
1. Azure Portal → Azure AD → App Registrations → New registration
2. Add these API permissions:
   - `User.ReadWrite.All` (Application)
   - `Group.ReadWrite.All` (Application)
   - `Mail.Send` (Application)
   - `Sites.ReadWrite.All` (Application)
   - `Calendars.ReadWrite` (Application)
3. Grant admin consent
4. Create a client secret
5. Copy Tenant ID, Client ID, Client Secret → `.env.local`

### SharePoint Lists
Each project's README lists the required lists and columns.

---

## Tech Stack

- **Framework**: Next.js 14
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **AI**: Azure OpenAI (GPT-4o)
- **Auth**: Azure AD via OAuth2 client credentials
- **Hosting**: Vercel
- **Cron**: Vercel Cron (project 5)

---

## File Structure (Each Project)

```
project-name/
├── pages/
│   ├── _app.js          # Global app wrapper
│   ├── index.js         # Main UI dashboard
│   └── api/
│       └── *.js         # All API routes (business logic)
├── styles/
│   └── globals.css      # Global styles + Tailwind
├── .env.example         # Environment variable template
├── package.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md            # Project-specific docs
```
"# power-automate-projects" 
