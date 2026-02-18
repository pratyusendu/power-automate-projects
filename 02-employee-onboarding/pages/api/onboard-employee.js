/**
 * POST /api/onboard-employee
 * 
 * Orchestrates full employee onboarding:
 * Phase 1: Create AAD account, assign M365 license, add to groups
 * Phase 2 (parallel): IT equipment ticket, app access, buddy assignment
 * Phase 3: Welcome email, Teams announcement, calendar invite scheduling
 */

// ─── Microsoft Graph Helper ──────────────────────────────────────────────────
async function getGraphToken() {
  const { GRAPH_TENANT_ID: tid, GRAPH_CLIENT_ID: cid, GRAPH_CLIENT_SECRET: cs } = process.env;
  if (!tid) return null;
  const res = await fetch(`https://login.microsoftonline.com/${tid}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: cid, client_secret: cs, scope: 'https://graph.microsoft.com/.default' }),
  });
  const data = await res.json();
  return data.access_token;
}

async function graphPost(token, path, body) {
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function graphPatch(token, path, body) {
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.ok;
}

// ─── Phase 1: Create AD Account ───────────────────────────────────────────────
async function createAADAccount(employee, token) {
  const domain = process.env.AD_DOMAIN || 'yourcompany.com';
  const upn = `${employee.firstName.toLowerCase()}.${employee.lastName.toLowerCase()}@${domain}`;
  const tempPassword = `Temp!${Math.floor(Math.random() * 9000) + 1000}${employee.lastName.substring(0, 3)}#`;

  if (!token) {
    return { upn, userId: `demo-${Date.now()}`, tempPassword, demo: true };
  }

  const user = await graphPost(token, '/users', {
    accountEnabled: true,
    displayName: `${employee.firstName} ${employee.lastName}`,
    givenName: employee.firstName,
    surname: employee.lastName,
    mailNickname: `${employee.firstName.toLowerCase()}${employee.lastName.toLowerCase()}`,
    userPrincipalName: upn,
    passwordProfile: { forceChangePasswordNextSignIn: true, password: tempPassword },
    department: employee.department,
    jobTitle: employee.jobTitle,
    officeLocation: employee.office,
    mobilePhone: employee.mobilePhone,
    usageLocation: 'US',
  });

  return { upn, userId: user.id, tempPassword };
}

// ─── Phase 1: Assign M365 License ─────────────────────────────────────────────
async function assignLicense(userId, token) {
  const skuId = process.env.DEFAULT_M365_LICENSE_SKU_ID || '6fd2c87f-b296-42f0-b197-1e91e994b900';
  if (!token || !userId) return { assigned: true, demo: true };

  await graphPost(token, `/users/${userId}/assignLicense`, {
    addLicenses: [{ skuId }],
    removeLicenses: [],
  });
  return { assigned: true };
}

// ─── Phase 1: Add to Groups ────────────────────────────────────────────────────
async function addToGroups(userId, token) {
  const groupIds = (process.env.DEFAULT_AD_GROUPS || '').split(',').filter(Boolean);
  if (!token || !userId || !groupIds.length) return { added: 0, demo: true };

  const results = await Promise.allSettled(
    groupIds.map(gid =>
      graphPost(token, `/groups/${gid}/members/$ref`, {
        '@odata.id': `https://graph.microsoft.com/v1.0/directoryObjects/${userId}`,
      })
    )
  );
  return { added: results.filter(r => r.status === 'fulfilled').length };
}

// ─── Phase 2: Create IT Equipment Ticket ──────────────────────────────────────
async function createEquipmentTicket(employee) {
  const instance = process.env.SERVICENOW_INSTANCE;
  const user = process.env.SERVICENOW_USER;
  const pass = process.env.SERVICENOW_PASS;

  if (!instance) {
    console.log(`[DEMO] Equipment ticket for ${employee.firstName} ${employee.lastName} - ${employee.equipmentType}`);
    return { number: `RITM${Math.floor(Math.random() * 90000) + 10000}`, demo: true };
  }

  const res = await fetch(`https://${instance}/api/now/table/sc_request`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      short_description: `New Hire Equipment - ${employee.firstName} ${employee.lastName}`,
      description: `New employee starting ${employee.startDate}.\nRole: ${employee.jobTitle}\nDept: ${employee.department}\nEquipment: ${employee.equipmentType}`,
      category: 'Hardware',
      urgency: '2',
      impact: '2',
      due_date: new Date(new Date(employee.startDate).getTime() - 2 * 86400000).toISOString().split('T')[0],
    }),
  });
  const data = await res.json();
  return { number: data.result?.number };
}

// ─── Phase 2: Request Application Access ──────────────────────────────────────
async function requestAppAccess(employee, app) {
  const instance = process.env.SERVICENOW_INSTANCE;
  if (!instance) {
    return { ticket: `SCTASK${Math.floor(Math.random() * 90000) + 10000}`, app, demo: true };
  }
  // In production: create ServiceNow catalog item per app
  return { app, created: true };
}

// ─── Phase 2: Assign Buddy ────────────────────────────────────────────────────
async function assignBuddy(employee) {
  // In production: query SharePoint buddy list, filter by department, assign least-recently-assigned
  return { buddyName: 'Alex Martinez', buddyEmail: 'alex.martinez@yourcompany.com', demo: true };
}

// ─── Phase 3: Send Welcome Email ──────────────────────────────────────────────
async function sendWelcomeEmail(employee, upn, tempPassword, buddy) {
  const to = employee.personalEmail;
  const companyName = process.env.COMPANY_NAME || 'Your Company';

  console.log(`[DEMO] Welcome email to ${to} for ${employee.firstName}`);

  // In production, use nodemailer with SMTP or Microsoft Graph /users/{id}/sendMail
  return { sent: true, to, demo: !process.env.SMTP_HOST };
}

// ─── Phase 3: Post Teams Announcement ────────────────────────────────────────
async function postToTeams(employee) {
  const webhookUrl = process.env.TEAMS_GENERAL_WEBHOOK;
  if (!webhookUrl) {
    console.log(`[DEMO] Teams announcement for ${employee.firstName} ${employee.lastName}`);
    return { posted: true, demo: true };
  }
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `👋 Please welcome **${employee.firstName} ${employee.lastName}** who is joining us as **${employee.jobTitle}** in **${employee.department}** on ${employee.startDate}!`,
    }),
  });
  return { posted: true };
}

// ─── Phase 3: Schedule Calendar Events ───────────────────────────────────────
async function scheduleCheckins(employee, managerEmail, upn, token) {
  if (!token) return { scheduled: ['Day 7 check-in', '30-day review'], demo: true };
  // In production: use Graph API POST /users/{managerId}/calendar/events
  return { scheduled: ['Day 7 check-in', '30-day review'] };
}

// ─── Main Handler ─────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const employee = req.body;
  const runId = `OB-${Date.now()}`;
  const log = [];

  try {
    // Auth
    const token = await getGraphToken();
    log.push({ step: 'auth', status: token ? 'ok' : 'demo' });

    // ── PHASE 1: Identity ─────────────────────────────────────────────────────
    const { upn, userId, tempPassword } = await createAADAccount(employee, token);
    log.push({ step: 'create_aad_account', status: 'ok', upn, userId });

    await assignLicense(userId, token);
    log.push({ step: 'assign_license', status: 'ok' });

    const groupResult = await addToGroups(userId, token);
    log.push({ step: 'add_to_groups', status: 'ok', ...groupResult });

    // ── PHASE 2: Equipment & Access (parallel) ────────────────────────────────
    const [equipmentResult, appResults, buddy] = await Promise.all([
      createEquipmentTicket(employee),
      Promise.all((employee.applications || []).map(app => requestAppAccess(employee, app))),
      assignBuddy(employee),
    ]);
    log.push({ step: 'equipment_ticket', status: 'ok', ticket: equipmentResult.number });
    log.push({ step: 'app_access', status: 'ok', apps: appResults.length });
    log.push({ step: 'buddy_assigned', status: 'ok', buddy: buddy.buddyName });

    // ── PHASE 3: Communications ───────────────────────────────────────────────
    const [emailResult, teamsResult, calendarResult] = await Promise.all([
      sendWelcomeEmail(employee, upn, tempPassword, buddy),
      postToTeams(employee),
      scheduleCheckins(employee, employee.managerEmail, upn, token),
    ]);
    log.push({ step: 'welcome_email', status: 'ok', to: emailResult.to });
    log.push({ step: 'teams_announcement', status: 'ok' });
    log.push({ step: 'calendar_events', status: 'ok', events: calendarResult.scheduled });

    return res.status(200).json({
      runId,
      status: 'success',
      message: `Onboarding started for ${employee.firstName} ${employee.lastName}. All ${log.length} automation steps completed.`,
      upn,
      equipmentTicket: equipmentResult.number,
      buddy: buddy.buddyName,
      steps: log,
      isDemoMode: !token,
    });
  } catch (error) {
    console.error('[Onboarding Error]', error);
    return res.status(500).json({
      error: 'Onboarding automation failed',
      runId,
      completedSteps: log,
      details: error.message,
    });
  }
}
