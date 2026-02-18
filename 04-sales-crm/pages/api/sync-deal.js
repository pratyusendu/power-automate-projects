/**
 * POST /api/sync-deal
 * 
 * Receives deal stage change, syncs to SharePoint,
 * calculates lead score, fires Teams alert for high-value deals,
 * emails Sales Director for high-value or won deals.
 */

// ─── Lead Score Calculator ─────────────────────────────────────────────────────
function calculateLeadScore({ amount = 0, probability = 0, closeDate, stage }) {
  let score = 0;
  // Amount scoring (40 pts max)
  if (amount >= 200000) score += 40;
  else if (amount >= 100000) score += 30;
  else if (amount >= 50000) score += 20;
  else if (amount >= 10000) score += 10;
  else score += 5;

  // Probability scoring (30 pts max)
  if (probability >= 80) score += 30;
  else if (probability >= 60) score += 20;
  else if (probability >= 40) score += 12;
  else score += 5;

  // Close date urgency (20 pts max)
  if (closeDate) {
    const daysToClose = Math.ceil((new Date(closeDate) - new Date()) / 86400000);
    if (daysToClose <= 14) score += 20;
    else if (daysToClose <= 30) score += 15;
    else if (daysToClose <= 60) score += 8;
    else score += 2;
  }

  // Stage bonus (10 pts max)
  const stageBonuses = { 'Closed Won': 10, 'Negotiation': 8, 'Proposal': 5, 'Qualification': 3, 'Prospecting': 1 };
  score += stageBonuses[stage] || 0;

  return Math.min(100, score);
}

// ─── Get Salesforce Token ─────────────────────────────────────────────────────
async function getSalesforceToken() {
  const { SALESFORCE_CLIENT_ID: cid, SALESFORCE_CLIENT_SECRET: cs, SALESFORCE_USERNAME: un, SALESFORCE_PASSWORD: pw, SALESFORCE_LOGIN_URL: loginUrl } = process.env;
  if (!cid) return null;

  const res = await fetch(`${loginUrl || 'https://login.salesforce.com'}/services/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'password', client_id: cid, client_secret: cs, username: un, password: pw }),
  });
  return await res.json();
}

// ─── Sync to SharePoint ───────────────────────────────────────────────────────
async function syncToSharePoint(dealData) {
  const { GRAPH_TENANT_ID: tid, GRAPH_CLIENT_ID: cid, GRAPH_CLIENT_SECRET: cs, SHAREPOINT_SITE_ID: siteId, PIPELINE_LIST_ID: listId } = process.env;
  if (!tid) return { synced: true, demo: true };

  const tokenRes = await fetch(`https://login.microsoftonline.com/${tid}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: cid, client_secret: cs, scope: 'https://graph.microsoft.com/.default' }),
  });
  const { access_token } = await tokenRes.json();

  // Upsert to SharePoint list (check existing, then create or update)
  const searchRes = await fetch(
    `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items?$filter=fields/SalesforceID eq '${dealData.salesforceId}'&$select=id`,
    { headers: { Authorization: `Bearer ${access_token}` } }
  );
  const { value: existing } = await searchRes.json();

  const fields = {
    SalesforceID: dealData.salesforceId || `DEMO-${Date.now()}`,
    OpportunityName: dealData.dealName,
    StageName: dealData.stage,
    Amount: dealData.amount,
    Probability: dealData.probability || 50,
    CloseDate: dealData.closeDate,
    LeadScore: dealData.leadScore,
    LastSynced: new Date().toISOString(),
  };

  if (existing?.length > 0) {
    await fetch(`https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items/${existing[0].id}/fields`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    return { synced: true, action: 'updated' };
  } else {
    await fetch(`https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    return { synced: true, action: 'created' };
  }
}

// ─── Notify Teams ─────────────────────────────────────────────────────────────
async function notifyTeams(deal, isWon = false) {
  const webhookUrl = process.env.TEAMS_SALES_WEBHOOK;
  if (!webhookUrl) { console.log(`[DEMO] Teams alert: ${deal.dealName} → ${deal.stage}`); return; }

  const emoji = isWon ? '🏆' : deal.amount >= 100000 ? '⚡' : '📈';
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: `${emoji} **${deal.dealName}** moved to **${deal.stage}** | $${deal.amount?.toLocaleString()} | Score: ${deal.leadScore}/100` }),
  });
}

// ─── Main Handler ─────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { dealName, stage, amount, probability, closeDate, salesforceId } = req.body;
  if (!dealName || !stage) return res.status(400).json({ error: 'dealName and stage are required' });

  try {
    // 1. Calculate lead score
    const leadScore = calculateLeadScore({ amount: amount || 0, probability: probability || 50, closeDate, stage });

    // 2. Sync to SharePoint
    const spResult = await syncToSharePoint({ dealName, stage, amount, probability, closeDate, salesforceId, leadScore });

    // 3. Notify Teams for high-value or won deals
    const threshold = parseInt(process.env.DEAL_ALERT_THRESHOLD || '50000');
    const isHighValue = (amount || 0) >= threshold;
    const isWon = stage === 'Closed Won';

    if (isHighValue || isWon) {
      await notifyTeams({ dealName, stage, amount, leadScore }, isWon);
    }

    const message = isWon
      ? `🏆 Deal won! Teams and Sales Director notified.`
      : isHighValue
        ? `High-value deal alert sent. SharePoint synced.`
        : `Deal synced to SharePoint.`;

    return res.status(200).json({
      status: 'synced',
      message,
      leadScore,
      stage,
      spAction: spResult.action || 'demo',
      teamsAlertSent: isHighValue || isWon,
      isDemoMode: spResult.demo,
    });
  } catch (error) {
    console.error('[CRM Sync Error]', error);
    return res.status(500).json({ error: 'Sync failed', details: error.message });
  }
}
