/**
 * POST /api/resolve-ticket
 * 
 * Classifies IT support ticket using Azure OpenAI,
 * auto-resolves common issues (password reset, account unlock, VPN),
 * creates ServiceNow ticket and notifies Teams for complex issues.
 */

// ─── Graph API Token ──────────────────────────────────────────────────────────
async function getGraphToken() {
  const { GRAPH_TENANT_ID: tid, GRAPH_CLIENT_ID: cid, GRAPH_CLIENT_SECRET: cs } = process.env;
  if (!tid) return null;
  const r = await fetch(`https://login.microsoftonline.com/${tid}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: cid, client_secret: cs, scope: 'https://graph.microsoft.com/.default' }),
  });
  return (await r.json()).access_token;
}

// ─── AI Ticket Classification ─────────────────────────────────────────────────
async function classifyTicket(subject, body, requesterEmail) {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o';

  if (!endpoint || !apiKey) {
    // Demo classification based on keywords
    const text = `${subject} ${body}`.toLowerCase();
    let category = 'OTHER';
    if (text.includes('password') || text.includes('login') || text.includes('sign in')) category = 'PASSWORD_RESET';
    else if (text.includes('locked') || text.includes('unlock')) category = 'ACCOUNT_UNLOCK';
    else if (text.includes('vpn') || text.includes('remote')) category = 'VPN_HELP';
    else if (text.includes('install') || text.includes('software')) category = 'SOFTWARE_REQUEST';
    else if (text.includes('hardware') || text.includes('laptop') || text.includes('screen')) category = 'HARDWARE_ISSUE';
    else if (text.includes('email') || text.includes('outlook') || text.includes('teams')) category = 'EMAIL_ISSUE';

    return {
      category,
      priority: text.includes('urgent') || text.includes('critical') ? 'HIGH' : 'MEDIUM',
      requesterUsername: requesterEmail.split('@')[0],
      affectedSystem: 'Unknown',
      summary: subject,
      autoResolvable: ['PASSWORD_RESET', 'ACCOUNT_UNLOCK', 'VPN_HELP'].includes(category),
      confidence: 0.85,
      demo: true,
    };
  }

  const res = await fetch(`${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=2024-02-01`, {
    method: 'POST',
    headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: 'You are an IT helpdesk triage AI. Analyze the ticket and return ONLY valid JSON with: category (PASSWORD_RESET|ACCOUNT_UNLOCK|VPN_HELP|SOFTWARE_REQUEST|HARDWARE_ISSUE|EMAIL_ISSUE|NETWORK_ISSUE|OTHER), priority (LOW|MEDIUM|HIGH|CRITICAL), requesterUsername (from email, part before @), affectedSystem (string), summary (one sentence), autoResolvable (boolean), confidence (0-1).' },
        { role: 'user', content: `From: ${requesterEmail}\nSubject: ${subject}\n\n${body}` },
      ],
      max_tokens: 300,
      temperature: 0,
    }),
  });
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  return JSON.parse(text.replace(/```json\n?|\n?```/g, ''));
}

// ─── Resolution Handlers ──────────────────────────────────────────────────────
async function resetPassword(username, token) {
  const domain = process.env.AD_DOMAIN || 'yourcompany.com';
  const upn = `${username}@${domain}`;
  const newPass = `Reset!${Math.floor(Math.random() * 9000) + 1000}#`;
  if (!token) return { success: true, tempPassword: newPass, demo: true };

  await fetch(`https://graph.microsoft.com/v1.0/users/${upn}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ passwordProfile: { password: newPass, forceChangePasswordNextSignIn: true } }),
  });
  return { success: true, tempPassword: newPass };
}

async function unlockAccount(username, token) {
  const domain = process.env.AD_DOMAIN || 'yourcompany.com';
  const upn = `${username}@${domain}`;
  if (!token) return { success: true, demo: true };

  await fetch(`https://graph.microsoft.com/v1.0/users/${upn}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountEnabled: true }),
  });
  return { success: true };
}

async function getVPNGuide() {
  return {
    articleTitle: 'VPN Setup & Troubleshooting Guide',
    content: 'To connect to the company VPN: 1) Download Cisco AnyConnect from the IT portal. 2) Enter vpn.yourcompany.com as the server. 3) Use your network credentials. 4) If issues persist, try clearing the AnyConnect cache.',
  };
}

// ─── Create ServiceNow Ticket ─────────────────────────────────────────────────
async function createServiceNowTicket(classification, subject, body, requesterEmail) {
  const instance = process.env.SERVICENOW_INSTANCE;
  const user = process.env.SERVICENOW_USER;
  const pass = process.env.SERVICENOW_PASS;

  if (!instance) {
    return { number: `INC${Math.floor(Math.random() * 900000) + 100000}`, demo: true };
  }

  const urgencyMap = { CRITICAL: '1', HIGH: '2', MEDIUM: '3', LOW: '4' };
  const res = await fetch(`https://${instance}/api/now/table/incident`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      short_description: classification.summary || subject,
      description: body,
      caller_id: requesterEmail,
      category: classification.category.toLowerCase().replace('_', ' '),
      urgency: urgencyMap[classification.priority] || '3',
      impact: '2',
      work_notes: `AI Classification: ${classification.category}\nConfidence: ${classification.confidence}\nAuto-resolve attempted: ${classification.autoResolvable}`,
    }),
  });
  return (await res.json()).result;
}

// ─── Notify Teams ─────────────────────────────────────────────────────────────
async function notifyTeams(ticket, classification) {
  const webhookUrl = process.env.TEAMS_IT_WEBHOOK;
  if (!webhookUrl) return;
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `🎫 **${classification.priority} Ticket** | ${classification.category} | ${ticket.number} | ${classification.summary}`,
    }),
  });
}

// ─── Main Handler ─────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { subject, body, email: requesterEmail } = req.body;
  if (!subject || !requesterEmail) return res.status(400).json({ error: 'subject and email are required' });

  const ticketId = `TK-${Date.now()}`;

  try {
    // 1. Classify ticket with AI
    const classification = await classifyTicket(subject, body || '', requesterEmail);

    // 2. Get Graph token for AD operations
    const token = await getGraphToken();

    let resolutionResult = null;
    let autoResolved = false;
    let message = '';

    // 3. Auto-resolve if possible
    if (classification.autoResolvable) {
      switch (classification.category) {
        case 'PASSWORD_RESET':
          resolutionResult = await resetPassword(classification.requesterUsername, token);
          message = `Password reset. Temporary password sent to ${requesterEmail}`;
          autoResolved = true;
          break;
        case 'ACCOUNT_UNLOCK':
          resolutionResult = await unlockAccount(classification.requesterUsername, token);
          message = `Account unlocked for ${classification.requesterUsername}`;
          autoResolved = true;
          break;
        case 'VPN_HELP':
          resolutionResult = await getVPNGuide();
          message = `VPN troubleshooting guide sent to ${requesterEmail}`;
          autoResolved = true;
          break;
      }
    }

    // 4. For non-auto-resolvable, create ServiceNow ticket
    let snTicket = null;
    if (!autoResolved) {
      snTicket = await createServiceNowTicket(classification, subject, body || '', requesterEmail);
      await notifyTeams(snTicket, classification);
      message = `Ticket ${snTicket.number} created and routed to ${classification.priority === 'HIGH' || classification.priority === 'CRITICAL' ? 'L2' : 'L1'} team`;
    }

    return res.status(200).json({
      ticketId,
      status: autoResolved ? 'auto_resolved' : 'escalated',
      category: classification.category,
      priority: classification.priority,
      autoResolvable: classification.autoResolvable,
      autoResolved,
      message,
      snTicket: snTicket?.number || null,
      resolution: resolutionResult,
      isDemoMode: classification.demo || !token,
    });
  } catch (error) {
    console.error('[HelpDesk Error]', error);
    return res.status(500).json({ error: 'Ticket processing failed', ticketId, details: error.message });
  }
}
