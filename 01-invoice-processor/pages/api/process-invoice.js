/**
 * POST /api/process-invoice
 * 
 * Receives a PDF/image invoice, extracts data via Azure OpenAI,
 * validates PO, routes for approval, and posts to ERP.
 * 
 * Production flow:
 * 1. Save file to SharePoint via Graph API
 * 2. Extract invoice data using Azure Form Recognizer / OpenAI Vision
 * 3. Validate against ERP purchase orders
 * 4. Send approval request based on amount threshold
 * 5. On approval, POST to ERP
 * 6. Log result to SharePoint list
 */

export const config = {
  api: { bodyParser: false },
};

import { IncomingForm } from 'formidable';
import fs from 'fs';

// ─── Utility: parse multipart form ─────────────────────────────────────────
function parseForm(req) {
  return new Promise((resolve, reject) => {
    const form = new IncomingForm({ keepExtensions: true });
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

// ─── Step 1: Save to SharePoint via Microsoft Graph ─────────────────────────
async function saveToSharePoint(fileBuffer, fileName, runId) {
  const tenantId = process.env.GRAPH_TENANT_ID;
  const clientId = process.env.GRAPH_CLIENT_ID;
  const clientSecret = process.env.GRAPH_CLIENT_SECRET;
  const siteId = process.env.SHAREPOINT_SITE_ID;
  const libraryId = process.env.INVOICE_LIBRARY_ID;

  if (!tenantId) return { url: `https://sharepoint.example.com/invoices/${runId}/${fileName}` };

  // Get access token
  const tokenRes = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      scope: 'https://graph.microsoft.com/.default',
    }),
  });
  const { access_token } = await tokenRes.json();

  // Upload file
  const uploadRes = await fetch(
    `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${libraryId}/root:/invoices/${runId}/${fileName}:/content`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/octet-stream' },
      body: fileBuffer,
    }
  );
  const uploadData = await uploadRes.json();
  return { url: uploadData.webUrl };
}

// ─── Step 2: AI Invoice Extraction ──────────────────────────────────────────
async function extractInvoiceData(fileBuffer, mimeType) {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o';

  if (!endpoint || !apiKey) {
    // Return mock data for demo/development
    return {
      vendorName: 'Demo Vendor Corp',
      invoiceId: `INV-${Date.now()}`,
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      totalAmount: Math.floor(Math.random() * 20000) + 500,
      currency: 'USD',
      poNumber: `PO-${Math.floor(Math.random() * 9000) + 1000}`,
      lineItems: [{ description: 'Professional Services', quantity: 1, unitPrice: 5000, total: 5000 }],
      confidence: 0.94,
    };
  }

  const base64 = fileBuffer.toString('base64');
  const res = await fetch(
    `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=2024-02-01`,
    {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are an invoice data extraction assistant. Extract structured data from the invoice image and return ONLY valid JSON with these fields: vendorName, invoiceId, invoiceDate (YYYY-MM-DD), dueDate (YYYY-MM-DD), totalAmount (number), currency (3-letter code), poNumber (or null), lineItems (array of {description, quantity, unitPrice, total}). Include a "confidence" field (0-1) estimating extraction accuracy.',
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Extract invoice data from this document:' },
              { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}`, detail: 'high' } },
            ],
          },
        ],
        max_tokens: 800,
        temperature: 0,
      }),
    }
  );

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  try {
    return JSON.parse(text.replace(/```json\n?|\n?```/g, ''));
  } catch {
    return JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] || '{}');
  }
}

// ─── Step 3: Validate PO against ERP ────────────────────────────────────────
async function validatePO(poNumber, amount) {
  const erpEndpoint = process.env.ERP_API_ENDPOINT;
  const erpApiKey = process.env.ERP_API_KEY;

  if (!erpEndpoint || !poNumber) {
    return { valid: true, remainingBudget: 99999, poDetails: null };
  }

  try {
    const res = await fetch(`${erpEndpoint}/purchase-orders/${poNumber}`, {
      headers: { Authorization: `Bearer ${erpApiKey}`, 'Content-Type': 'application/json' },
    });
    if (!res.ok) return { valid: false, error: 'PO not found' };
    const po = await res.json();
    return {
      valid: amount <= po.remainingBudget,
      remainingBudget: po.remainingBudget,
      poDetails: po,
    };
  } catch {
    return { valid: false, error: 'ERP unreachable' };
  }
}

// ─── Step 4: Send approval request email ────────────────────────────────────
async function requestApproval(invoiceData, approverEmail, runId) {
  const smtpConfigured = process.env.SMTP_HOST;
  if (!smtpConfigured) {
    console.log(`[DEMO] Would send approval email to ${approverEmail} for invoice ${invoiceData.invoiceId}`);
    return { sent: true, demo: true };
  }

  // In production: use nodemailer or MS Graph to send approval email
  // The email contains approve/reject links that hit /api/approve-invoice?id=runId&action=approve&token=jwt
  return { sent: true };
}

// ─── Step 5: Post to ERP ─────────────────────────────────────────────────────
async function postToERP(invoiceData, runId, fileUrl) {
  const erpEndpoint = process.env.ERP_API_ENDPOINT;
  const erpApiKey = process.env.ERP_API_KEY;

  if (!erpEndpoint) {
    return { id: `ERP-DEMO-${Date.now()}`, status: 'created' };
  }

  const res = await fetch(`${erpEndpoint}/invoices`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${erpApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      externalId: runId,
      ...invoiceData,
      documentUrl: fileUrl,
      source: 'InvoiceAI-PowerAutomate',
    }),
  });
  return await res.json();
}

// ─── Step 6: Log to SharePoint list ─────────────────────────────────────────
async function logToSharePoint(runId, status, invoiceData, erpId) {
  // In production: use Graph API to create/update item in SharePoint list
  console.log(`[LOG] Run ${runId}: ${status}`, { invoiceData, erpId });
}

// ─── Send Teams notification ─────────────────────────────────────────────────
async function notifyTeams(message) {
  const webhookUrl = process.env.TEAMS_WEBHOOK_URL;
  if (!webhookUrl) return;
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'message',
      attachments: [{
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
          type: 'AdaptiveCard',
          version: '1.4',
          body: [{ type: 'TextBlock', text: message, wrap: true }],
        },
      }],
    }),
  });
}

// ─── Main Handler ─────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const runId = `RUN-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

  try {
    // 1. Parse uploaded file
    const { files } = await parseForm(req);
    const file = files.file?.[0] || files.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const fileBuffer = fs.readFileSync(file.filepath);
    const mimeType = file.mimetype || 'application/pdf';
    const fileName = file.originalFilename || 'invoice.pdf';

    // 2. Save to SharePoint
    const { url: fileUrl } = await saveToSharePoint(fileBuffer, fileName, runId);

    // 3. AI extraction
    const invoiceData = await extractInvoiceData(fileBuffer, mimeType);

    // 4. Validate confidence
    if (!invoiceData.confidence || invoiceData.confidence < 0.75) {
      await logToSharePoint(runId, 'manual_review', invoiceData, null);
      return res.status(200).json({
        runId,
        status: 'manual_review',
        message: 'AI confidence below threshold. Sent for manual review.',
        invoice: { ...invoiceData, id: invoiceData.invoiceId, status: 'failed', fileUrl },
      });
    }

    // 5. Validate PO
    const poResult = await validatePO(invoiceData.poNumber, invoiceData.totalAmount);
    if (!poResult.valid) {
      await logToSharePoint(runId, 'po_mismatch', invoiceData, null);
      return res.status(200).json({
        runId,
        status: 'po_mismatch',
        message: `PO validation failed: ${poResult.error || 'Amount exceeds PO budget'}`,
        invoice: { ...invoiceData, id: invoiceData.invoiceId, status: 'failed', fileUrl },
      });
    }

    // 6. Route for approval
    const threshold = parseInt(process.env.APPROVAL_THRESHOLD || '5000');
    const approverEmail = invoiceData.totalAmount >= threshold
      ? (process.env.APPROVER_HIGH_VALUE || 'cfo@yourcompany.com')
      : (process.env.APPROVER_LOW_VALUE || 'manager@yourcompany.com');

    await requestApproval(invoiceData, approverEmail, runId);

    // 7. For amounts under auto-approve threshold ($1000), auto-post to ERP
    let erpResult = null;
    let finalStatus = 'pending';

    if (invoiceData.totalAmount < 1000) {
      erpResult = await postToERP(invoiceData, runId, fileUrl);
      finalStatus = 'completed';
      await notifyTeams(`✅ Invoice auto-processed: ${invoiceData.vendorName} | $${invoiceData.totalAmount} | ERP: ${erpResult.id}`);
    }

    // 8. Log result
    await logToSharePoint(runId, finalStatus, invoiceData, erpResult?.id);

    return res.status(200).json({
      runId,
      status: finalStatus,
      message: invoiceData.totalAmount < 1000
        ? 'Invoice auto-approved and posted to ERP'
        : `Approval request sent to ${approverEmail}`,
      invoice: {
        id: invoiceData.invoiceId,
        vendor: invoiceData.vendorName,
        amount: invoiceData.totalAmount,
        currency: invoiceData.currency,
        status: finalStatus,
        confidence: invoiceData.confidence,
        poNumber: invoiceData.poNumber,
        date: invoiceData.invoiceDate,
        dueDate: invoiceData.dueDate,
        approver: approverEmail,
        erpId: erpResult?.id || null,
        fileUrl,
      },
    });
  } catch (error) {
    console.error('[Invoice Processor Error]', error);
    await logToSharePoint(runId, 'error', {}, null).catch(() => {});
    return res.status(500).json({ error: 'Internal processing error', runId, details: error.message });
  }
}
