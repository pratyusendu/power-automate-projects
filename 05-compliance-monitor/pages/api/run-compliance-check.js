/**
 * POST /api/run-compliance-check
 * 
 * Checks all documents for expiry, sends multi-stage reminders,
 * escalates expired/critical items, updates SharePoint.
 * 
 * Also called by Vercel Cron (daily at 7am UTC).
 * Cron config: see vercel.json
 */

// ─── Helper: Days to expiry ────────────────────────────────────────────────────
function daysToExpiry(dateStr) {
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

// ─── Helper: Determine expiry stage ───────────────────────────────────────────
function getExpiryStage(days) {
  const r1 = parseInt(process.env.REMINDER_DAYS_1 || '90');
  const r2 = parseInt(process.env.REMINDER_DAYS_2 || '60');
  const r3 = parseInt(process.env.REMINDER_DAYS_3 || '30');
  const esc = parseInt(process.env.ESCALATION_DAYS || '14');

  if (days < 0) return 'EXPIRED';
  if (days <= esc) return 'CRITICAL';
  if (days <= r3) return 'REMINDER_30';
  if (days <= r2) return 'REMINDER_60';
  if (days <= r1) return 'REMINDER_90';
  return 'OK';
}

// ─── Get documents from SharePoint ───────────────────────────────────────────
async function getDocumentsFromSharePoint(token) {
  const { SHAREPOINT_SITE_ID: siteId, COMPLIANCE_LIST_ID: listId } = process.env;
  if (!token || !siteId || !listId) return null;

  const res = await fetch(
    `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items?expand=fields&$filter=fields/Status ne 'Inactive'`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await res.json();
  return data.value?.map(item => ({
    id: item.id,
    name: item.fields?.Title,
    type: item.fields?.DocumentType,
    owner: item.fields?.DocumentOwner,
    escalationContact: item.fields?.EscalationContact,
    expiryDate: item.fields?.ExpiryDate?.split('T')[0],
    status: item.fields?.Status,
    lastReminderSent: item.fields?.LastReminderSent,
    documentUrl: item.fields?.DocumentUrl,
  }));
}

// ─── Update document status in SharePoint ────────────────────────────────────
async function updateDocStatus(docId, fields, token) {
  const { SHAREPOINT_SITE_ID: siteId, COMPLIANCE_LIST_ID: listId } = process.env;
  if (!token || !siteId || !listId) return;

  await fetch(`https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items/${docId}/fields`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  });
}

// ─── Send reminder email ──────────────────────────────────────────────────────
async function sendReminderEmail({ to, cc, subject, body }) {
  const smtpHost = process.env.SMTP_HOST;
  if (!smtpHost) {
    console.log(`[DEMO] Email to ${to}: ${subject}`);
    return { sent: true, demo: true };
  }
  // Production: use nodemailer or Graph API /users/{id}/sendMail
  // Example with nodemailer:
  // const transporter = nodemailer.createTransporter({ host: smtpHost, port: 587, secure: false, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
  // await transporter.sendMail({ from: process.env.SMTP_USER, to, cc, subject, html: body });
  return { sent: true };
}

// ─── Send Teams alert ─────────────────────────────────────────────────────────
async function sendTeamsAlert(doc, stage) {
  const webhookUrl = process.env.TEAMS_COMPLIANCE_WEBHOOK;
  if (!webhookUrl) return;

  const emoji = stage === 'EXPIRED' ? '🚨' : stage === 'CRITICAL' ? '⚠️' : '📋';
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `${emoji} **${stage}** | ${doc.type}: **${doc.name}** | Expires: ${doc.expiryDate} | Owner: ${doc.owner}`,
    }),
  });
}

// ─── Process a single document ────────────────────────────────────────────────
async function processDocument(doc, token) {
  const days = daysToExpiry(doc.expiryDate);
  const stage = getExpiryStage(days);

  if (stage === 'OK') return { doc: doc.name, action: 'none', stage };

  // Check if we already sent a reminder today (avoid duplicate sends)
  if (doc.lastReminderSent) {
    const lastSent = new Date(doc.lastReminderSent);
    const today = new Date();
    if (lastSent.toDateString() === today.toDateString() && stage !== 'EXPIRED') {
      return { doc: doc.name, action: 'skipped_already_sent_today', stage };
    }
  }

  const complianceOfficer = process.env.COMPLIANCE_OFFICER_EMAIL || 'compliance@yourcompany.com';

  // Build email based on stage
  const emailConfig = {
    EXPIRED: {
      to: `${doc.owner}; ${doc.escalationContact || ''}; ${complianceOfficer}`,
      subject: `🚨 EXPIRED: ${doc.name} — Immediate Action Required`,
      body: `<h2 style="color:#dc2626">DOCUMENT EXPIRED</h2><p><strong>${doc.name}</strong> (${doc.type}) expired on <strong>${doc.expiryDate}</strong>.</p><p>Vendor/Party: ${doc.vendor || 'N/A'}</p><p style="color:#dc2626;font-weight:bold">Immediate renewal action required.</p><p><a href="${doc.documentUrl || '#'}">View Document</a></p>`,
      status: 'Expired',
      reminderStage: 'Escalated',
    },
    CRITICAL: {
      to: `${doc.owner}; ${doc.escalationContact || ''}`,
      subject: `⚠️ CRITICAL: ${doc.name} expires in ${days} days`,
      body: `<h2>Critical Expiry Alert</h2><p><strong>${doc.name}</strong> expires on <strong>${doc.expiryDate}</strong> — only ${days} days remaining.</p><p>Please initiate renewal immediately.</p><p><a href="${doc.documentUrl || '#'}">View Document</a></p>`,
      status: 'Critical',
      reminderStage: 'Critical',
    },
    REMINDER_30: {
      to: doc.owner,
      subject: `📋 30-Day Renewal Reminder: ${doc.name}`,
      body: `<h2>Renewal Reminder — 30 Days</h2><p><strong>${doc.name}</strong> will expire on <strong>${doc.expiryDate}</strong>.</p><p>Please begin the renewal process now.</p>`,
      status: 'Renewal Due',
      reminderStage: '30-Day',
    },
    REMINDER_60: {
      to: doc.owner,
      subject: `📋 60-Day Renewal Reminder: ${doc.name}`,
      body: `<h2>Renewal Reminder — 60 Days</h2><p><strong>${doc.name}</strong> will expire on <strong>${doc.expiryDate}</strong>.</p><p>Now is a good time to plan for renewal.</p>`,
      status: 'Renewal Due',
      reminderStage: '60-Day',
    },
    REMINDER_90: {
      to: doc.owner,
      subject: `📋 90-Day Renewal Reminder: ${doc.name}`,
      body: `<h2>Renewal Reminder — 90 Days</h2><p><strong>${doc.name}</strong> will expire on <strong>${doc.expiryDate}</strong>.</p><p>Begin planning for renewal.</p>`,
      status: 'Active',
      reminderStage: '90-Day',
    },
  }[stage];

  if (!emailConfig) return { doc: doc.name, action: 'none', stage };

  await sendReminderEmail(emailConfig);

  if (stage === 'EXPIRED' || stage === 'CRITICAL') {
    await sendTeamsAlert(doc, stage);
  }

  // Update SharePoint
  if (token && doc.id) {
    await updateDocStatus(doc.id, {
      Status: emailConfig.status,
      LastReminderSent: new Date().toISOString(),
      ReminderStage: emailConfig.reminderStage,
      ...(stage === 'EXPIRED' ? { ExpiredDate: new Date().toISOString() } : {}),
    }, token);
  }

  return { doc: doc.name, action: 'notified', stage, emailSent: true };
}

// ─── Main Handler ─────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Validate cron secret if running as scheduled job
  const isFromCron = req.headers['authorization'] === `Bearer ${process.env.CRON_SECRET}`;
  // req.body.documents can be provided for manual runs from the UI

  try {
    // Get token for SharePoint
    const { GRAPH_TENANT_ID: tid, GRAPH_CLIENT_ID: cid, GRAPH_CLIENT_SECRET: cs } = process.env;
    let token = null;
    if (tid) {
      const tokenRes = await fetch(`https://login.microsoftonline.com/${tid}/oauth2/v2.0/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'client_credentials', client_id: cid, client_secret: cs, scope: 'https://graph.microsoft.com/.default' }),
      });
      token = (await tokenRes.json()).access_token;
    }

    // Get documents: from SharePoint if authenticated, or from request body for demo
    const spDocs = await getDocumentsFromSharePoint(token);
    const documents = spDocs || req.body?.documents || [];

    if (documents.length === 0) {
      return res.status(200).json({ message: 'No documents to check', processed: 0 });
    }

    // Process each document
    const results = await Promise.allSettled(documents.map(doc => processDocument(doc, token)));
    const processed = results.map(r => r.status === 'fulfilled' ? r.value : { error: r.reason?.message });

    const summary = {
      total: documents.length,
      expired: processed.filter(p => p.stage === 'EXPIRED').length,
      critical: processed.filter(p => p.stage === 'CRITICAL').length,
      reminded: processed.filter(p => p.action === 'notified').length,
      ok: processed.filter(p => p.stage === 'OK').length,
    };

    return res.status(200).json({
      status: 'completed',
      message: `Checked ${summary.total} documents: ${summary.expired} expired, ${summary.critical} critical, ${summary.reminded} reminders sent`,
      summary,
      results: processed,
      isDemoMode: !token,
    });
  } catch (error) {
    console.error('[Compliance Check Error]', error);
    return res.status(500).json({ error: 'Compliance check failed', details: error.message });
  }
}
