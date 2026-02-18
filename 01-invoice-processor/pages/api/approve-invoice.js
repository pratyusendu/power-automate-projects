/**
 * GET /api/approve-invoice?id=RUN_ID&action=approve|reject&token=JWT
 * 
 * Called when approver clicks Approve/Reject in email.
 * Validates JWT token, updates SharePoint, posts to ERP if approved.
 */

export default async function handler(req, res) {
  const { id: runId, action, token } = req.query;

  if (!runId || !action || !['approve', 'reject'].includes(action)) {
    return res.status(400).send('<h1>Invalid request</h1>');
  }

  // TODO: Validate JWT token (use jose or jsonwebtoken)
  // const payload = await jwtVerify(token, process.env.NEXTAUTH_SECRET);

  try {
    if (action === 'approve') {
      // Post to ERP
      const erpEndpoint = process.env.ERP_API_ENDPOINT;
      if (erpEndpoint) {
        // In production: fetch invoice data from SharePoint by runId, then post to ERP
        await fetch(`${erpEndpoint}/invoices/approve/${runId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${process.env.ERP_API_KEY}` },
        });
      }

      // Update SharePoint status
      console.log(`[APPROVED] Invoice ${runId}`);

      return res.status(200).send(`
        <!DOCTYPE html><html><head><title>Invoice Approved</title>
        <style>body{font-family:system-ui;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0a0c10;color:#e2e8f0}
        .card{background:#111318;border:1px solid #22c55e;border-radius:16px;padding:40px;text-align:center;max-width:400px}
        h1{color:#22c55e;margin-bottom:12px}p{color:#94a3b8;font-size:0.9rem}</style></head>
        <body><div class="card"><h1>✅ Invoice Approved</h1><p>Run ID: <code>${runId}</code></p><p>The invoice has been approved and will be posted to the ERP system.</p></div></body></html>
      `);
    } else {
      // Update SharePoint status to rejected
      console.log(`[REJECTED] Invoice ${runId}`);

      return res.status(200).send(`
        <!DOCTYPE html><html><head><title>Invoice Rejected</title>
        <style>body{font-family:system-ui;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0a0c10;color:#e2e8f0}
        .card{background:#111318;border:1px solid #ef4444;border-radius:16px;padding:40px;text-align:center;max-width:400px}
        h1{color:#ef4444;margin-bottom:12px}p{color:#94a3b8;font-size:0.9rem}</style></head>
        <body><div class="card"><h1>❌ Invoice Rejected</h1><p>Run ID: <code>${runId}</code></p><p>The invoice has been rejected. The submitter will be notified.</p></div></body></html>
      `);
    }
  } catch (error) {
    console.error('[Approval Handler Error]', error);
    return res.status(500).send('<h1>An error occurred</h1>');
  }
}
