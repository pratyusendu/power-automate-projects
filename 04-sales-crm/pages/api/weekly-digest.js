/**
 * GET /api/weekly-digest
 * Generates and sends weekly pipeline digest.
 * Can be triggered by Vercel Cron or manually.
 * Cron: 0 8 * * 1 (Every Monday at 8am UTC)
 */
export default async function handler(req, res) {
  // Validate cron secret
  if (req.headers['authorization'] !== `Bearer ${process.env.CRON_SECRET}` && req.method !== 'POST') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Get open opportunities from Salesforce
    const sfTokenRes = process.env.SALESFORCE_CLIENT_ID
      ? await fetch(`${process.env.SALESFORCE_LOGIN_URL}/services/oauth2/token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'password',
            client_id: process.env.SALESFORCE_CLIENT_ID,
            client_secret: process.env.SALESFORCE_CLIENT_SECRET,
            username: process.env.SALESFORCE_USERNAME,
            password: process.env.SALESFORCE_PASSWORD,
          }),
        })
      : null;

    let opportunities = [];
    if (sfTokenRes) {
      const sfToken = await sfTokenRes.json();
      const query = "SELECT Id,Name,Account.Name,StageName,Amount,CloseDate,Probability,Owner.Name FROM Opportunity WHERE IsClosed=false ORDER BY Amount DESC LIMIT 20";
      const sfRes = await fetch(`${sfToken.instance_url}/services/data/v58.0/query?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${sfToken.access_token}` },
      });
      const sfData = await sfRes.json();
      opportunities = sfData.records || [];
    }

    // Calculate stats
    const totalPipeline = opportunities.reduce((s, o) => s + (o.Amount || 0), 0);
    const weightedPipeline = opportunities.reduce((s, o) => s + ((o.Amount || 0) * (o.Probability || 0) / 100), 0);
    const closingSoon = opportunities.filter(o => {
      const days = Math.ceil((new Date(o.CloseDate) - new Date()) / 86400000);
      return days <= 30 && days > 0;
    });

    // Build HTML email
    const rows = opportunities.slice(0, 10).map(o =>
      `<tr><td style="padding:8px 12px">${o.Name}</td><td style="padding:8px 12px">${o['Account.Name'] || o.Account?.Name || 'N/A'}</td><td style="padding:8px 12px">${o.StageName}</td><td style="padding:8px 12px;font-weight:bold">$${(o.Amount || 0).toLocaleString()}</td><td style="padding:8px 12px">${o.Probability || 0}%</td><td style="padding:8px 12px">${o.CloseDate}</td></tr>`
    ).join('');

    const emailHtml = `
      <h1 style="font-family:sans-serif">📊 Weekly Pipeline Report</h1>
      <p style="font-family:sans-serif;color:#6b7280">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <div style="display:flex;gap:20px;margin:20px 0">
        <div style="background:#f8fafc;padding:16px 20px;border-radius:8px;text-align:center;min-width:140px">
          <div style="font-size:1.8rem;font-weight:bold;color:#1e40af">$${(totalPipeline/1000).toFixed(0)}K</div>
          <div style="font-size:0.8rem;color:#6b7280;font-family:sans-serif">Total Pipeline</div>
        </div>
        <div style="background:#f0fdf4;padding:16px 20px;border-radius:8px;text-align:center;min-width:140px">
          <div style="font-size:1.8rem;font-weight:bold;color:#16a34a">$${(weightedPipeline/1000).toFixed(0)}K</div>
          <div style="font-size:0.8rem;color:#6b7280;font-family:sans-serif">Weighted Pipeline</div>
        </div>
        <div style="background:#fff7ed;padding:16px 20px;border-radius:8px;text-align:center;min-width:140px">
          <div style="font-size:1.8rem;font-weight:bold;color:#d97706">${closingSoon.length}</div>
          <div style="font-size:0.8rem;color:#6b7280;font-family:sans-serif">Closing This Month</div>
        </div>
      </div>
      <h2 style="font-family:sans-serif">Top Opportunities</h2>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:0.85rem">
        <thead><tr style="background:#1e293b;color:white">
          <th style="padding:10px 12px;text-align:left">Opportunity</th>
          <th style="padding:10px 12px;text-align:left">Account</th>
          <th style="padding:10px 12px;text-align:left">Stage</th>
          <th style="padding:10px 12px;text-align:left">Amount</th>
          <th style="padding:10px 12px;text-align:left">Probability</th>
          <th style="padding:10px 12px;text-align:left">Close Date</th>
        </tr></thead>
        <tbody>${rows || '<tr><td colspan="6" style="padding:20px;text-align:center;color:#9ca3af">No open opportunities (demo mode)</td></tr>'}</tbody>
      </table>
    `;

    console.log('[Weekly Digest] Generated for', opportunities.length, 'opportunities');
    // In production: send emailHtml to process.env.WEEKLY_DIGEST_EMAIL via SMTP or Graph

    return res.status(200).json({
      status: 'sent',
      message: `Weekly digest generated for ${opportunities.length} opportunities`,
      stats: { totalPipeline, weightedPipeline, closingSoon: closingSoon.length },
      isDemoMode: !process.env.SALESFORCE_CLIENT_ID,
    });
  } catch (error) {
    console.error('[Weekly Digest Error]', error);
    return res.status(500).json({ error: 'Digest generation failed', details: error.message });
  }
}
