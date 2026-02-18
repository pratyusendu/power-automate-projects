# 🧾 AI Invoice Processor

**Industry:** Finance / Accounts Payable  
**Stack:** Next.js 14, Tailwind CSS, Azure OpenAI, Microsoft Graph API, SharePoint  
**Deploy:** Vercel (one-click)

## What it does

End-to-end invoice automation:
1. Receives invoice PDFs via file upload (or email via webhook)
2. Saves to SharePoint document library
3. Extracts data using Azure OpenAI GPT-4 Vision (vendor, amount, dates, line items, PO#)
4. Validates against ERP purchase orders
5. Routes for approval (manager or CFO based on amount threshold)
6. On approval → posts to ERP, sends Teams notification
7. Logs everything to SharePoint list

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourrepo/invoice-processor)

```bash
# Install dependencies
npm install

# Copy env template
cp .env.example .env.local
# Fill in your values

# Run locally
npm run dev

# Build
npm run build
```

## Environment Variables

See `.env.example` for all required variables. Key ones:

| Variable | Description |
|----------|-------------|
| `AZURE_OPENAI_ENDPOINT` | Your Azure OpenAI endpoint |
| `AZURE_OPENAI_KEY` | API key for Azure OpenAI |
| `GRAPH_TENANT_ID` | Microsoft 365 tenant ID |
| `GRAPH_CLIENT_ID` | App registration client ID |
| `GRAPH_CLIENT_SECRET` | App registration client secret |
| `ERP_API_ENDPOINT` | Your ERP REST API base URL |
| `APPROVAL_THRESHOLD` | Amount requiring senior approval (default: 5000) |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/process-invoice` | POST | Upload and process invoice PDF |
| `/api/approve-invoice` | GET | Approval callback (from email link) |

## SharePoint Setup

Create these in your SharePoint site:
- **Document Library:** `InvoiceDocuments` 
- **List:** `InvoiceProcessingLog` with columns: Title, SenderEmail, VendorName, InvoiceNumber, InvoiceAmount, Status, ERPInvoiceID, CompletedTime

## Architecture

```
PDF Upload → Azure OpenAI (extract) → ERP API (validate PO) → 
Approval Email → /api/approve-invoice → ERP POST → Teams Alert
```

## Production Checklist

- [ ] Azure App Registration created with Mail.Send, Sites.ReadWrite.All permissions
- [ ] SharePoint lists and libraries created
- [ ] ERP API endpoint configured and tested
- [ ] Teams webhook URL configured
- [ ] APPROVAL_THRESHOLD set to your company policy
- [ ] JWT secret set for approval token validation
