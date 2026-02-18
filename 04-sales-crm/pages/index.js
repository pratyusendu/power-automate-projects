import { useState } from 'react';
import { TrendingUp, DollarSign, Target, Award, Bell, RefreshCw, ChevronUp, ChevronDown, Minus, Send } from 'lucide-react';

const PIPELINE_STAGES = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

const MOCK_DEALS = [
  { id: 'SF-001', name: 'Acme Corp Enterprise License', account: 'Acme Corp', stage: 'Negotiation', amount: 125000, probability: 75, closeDate: '2024-07-31', owner: 'Jennifer Walsh', score: 88 },
  { id: 'SF-002', name: 'TechCo Platform Subscription', account: 'TechCo Inc', stage: 'Proposal', amount: 84500, probability: 55, closeDate: '2024-08-15', owner: 'Marcus Rivera', score: 72 },
  { id: 'SF-003', name: 'Global Retail Analytics Suite', account: 'Global Retail', stage: 'Qualification', amount: 220000, probability: 35, closeDate: '2024-09-30', owner: 'Sarah Lee', score: 61 },
  { id: 'SF-004', name: 'Startup Bundle', account: 'Nova Startup', stage: 'Prospecting', amount: 12000, probability: 20, closeDate: '2024-10-01', owner: 'Tom Chen', score: 34 },
  { id: 'SF-005', name: 'Healthcare HIPAA Package', account: 'MedGroup', stage: 'Closed Won', amount: 98000, probability: 100, closeDate: '2024-06-28', owner: 'Jennifer Walsh', score: 100 },
  { id: 'SF-006', name: 'Finance Dashboard Pro', account: 'CapitalOne Partners', stage: 'Proposal', amount: 56000, probability: 60, closeDate: '2024-07-20', owner: 'Marcus Rivera', score: 79 },
];

const STAGE_COLORS = {
  'Prospecting': '#94a3b8', 'Qualification': '#60a5fa', 'Proposal': '#a78bfa',
  'Negotiation': '#f59e0b', 'Closed Won': '#22c55e', 'Closed Lost': '#ef4444',
};

function ScoreBar({ score }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 5, background: '#e5e5e0', borderRadius: 3 }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.8s' }} />
      </div>
      <span style={{ fontSize: '0.72rem', fontFamily: 'DM Mono, monospace', color, minWidth: 28, fontWeight: 600 }}>{score}</span>
    </div>
  );
}

function AlertPanel({ onSync, syncing, syncResult }) {
  const [dealId, setDealId] = useState('');
  const [stage, setStage] = useState('Closed Won');
  const [amount, setAmount] = useState('');

  return (
    <div style={{ background: 'white', border: '1px solid #e5e5e0', borderRadius: 14, padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <Bell size={16} color="#c9a84c" />
        <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>Trigger Deal Alert</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.7rem', fontFamily: 'Outfit, sans-serif', color: '#6b7280', marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Deal Name</label>
          <input value={dealId} onChange={e => setDealId(e.target.value)} placeholder="Acme Corp Enterprise"
            style={{ width: '100%', border: '1px solid #e5e5e0', borderRadius: 8, padding: '9px 12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.7rem', fontFamily: 'Outfit, sans-serif', color: '#6b7280', marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>New Stage</label>
          <select value={stage} onChange={e => setStage(e.target.value)}
            style={{ width: '100%', border: '1px solid #e5e5e0', borderRadius: 8, padding: '9px 12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none' }}>
            {PIPELINE_STAGES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.7rem', fontFamily: 'Outfit, sans-serif', color: '#6b7280', marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Amount (USD)</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="75000"
            style={{ width: '100%', border: '1px solid #e5e5e0', borderRadius: 8, padding: '9px 12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none' }} />
        </div>
        <button onClick={() => onSync({ dealName: dealId, stage, amount: parseFloat(amount) || 0 })} disabled={syncing || !dealId}
          style={{ background: syncing ? '#e5e5e0' : '#1a1a2e', color: syncing ? '#6b7280' : 'white', border: 'none', borderRadius: 8, padding: '10px 0', fontFamily: 'Outfit, sans-serif', fontWeight: 600, cursor: syncing ? 'not-allowed' : 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          {syncing ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Syncing...</> : <><Send size={14} /> Fire Alert</>}
        </button>
        {syncResult && (
          <div style={{ background: syncResult.error ? '#fee2e2' : '#f0fdf4', border: `1px solid ${syncResult.error ? '#dc2626' : '#22c55e'}`, borderRadius: 8, padding: 12 }}>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.8rem', color: syncResult.error ? '#dc2626' : '#16a34a', fontWeight: 600 }}>
              {syncResult.error ? `❌ ${syncResult.error}` : `✅ ${syncResult.message}`}
            </p>
            {syncResult.leadScore && <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#6b7280', marginTop: 4 }}>Lead Score: {syncResult.leadScore}/100</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SalesPipeline() {
  const [deals, setDeals] = useState(MOCK_DEALS);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);
  const [sortKey, setSortKey] = useState('amount');
  const [sortDir, setSortDir] = useState('desc');

  const sorted = [...deals].sort((a, b) => sortDir === 'desc' ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]);
  const totalPipeline = deals.reduce((s, d) => s + d.amount, 0);
  const weightedPipeline = deals.reduce((s, d) => s + (d.amount * d.probability / 100), 0);
  const wonDeals = deals.filter(d => d.stage === 'Closed Won');

  function toggleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  async function handleSync(data) {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch('/api/sync-deal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const d = await res.json();
      setSyncResult(d);
      if (!d.error && data.dealName) {
        setDeals(prev => prev.map(deal =>
          deal.name.toLowerCase().includes(data.dealName.toLowerCase())
            ? { ...deal, stage: data.stage, amount: data.amount || deal.amount }
            : deal
        ));
      }
    } catch (e) { setSyncResult({ error: e.message }); }
    setSyncing(false);
  }

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <Minus size={10} color="#94a3b8" />;
    return sortDir === 'desc' ? <ChevronDown size={10} color="#c9a84c" /> : <ChevronUp size={10} color="#c9a84c" />;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#fafaf8' }}>
      <header style={{ background: 'white', borderBottom: '1px solid #e5e5e0', padding: '0 32px', height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 38, height: 38, background: '#1a1a2e', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={18} color="#c9a84c" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', fontFamily: 'Outfit, sans-serif', letterSpacing: '-0.02em' }}>Pipeline Intelligence</div>
            <div style={{ fontSize: '0.62rem', color: '#6b7280', fontFamily: 'Outfit, sans-serif', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Salesforce · SharePoint · Teams</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f0fdf4', border: '1px solid #22c55e', borderRadius: 20, padding: '4px 12px' }}>
          <div style={{ width: 6, height: 6, background: '#22c55e', borderRadius: '50%', boxShadow: '0 0 4px #22c55e' }} />
          <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.72rem', color: '#16a34a', fontWeight: 600 }}>Live Sync Active</span>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Pipeline', value: `$${(totalPipeline / 1000).toFixed(0)}K`, icon: DollarSign, color: '#1a1a2e', sub: `${deals.length} opportunities` },
            { label: 'Weighted Pipeline', value: `$${(weightedPipeline / 1000).toFixed(0)}K`, icon: Target, color: '#c9a84c', sub: 'Probability-adjusted' },
            { label: 'Deals Won', value: wonDeals.length, icon: Award, color: '#22c55e', sub: `$${(wonDeals.reduce((s, d) => s + d.amount, 0) / 1000).toFixed(0)}K revenue` },
            { label: 'Win Rate', value: `${Math.round(wonDeals.length / deals.length * 100)}%`, icon: TrendingUp, color: '#6366f1', sub: 'This quarter' },
          ].map((kpi, i) => (
            <div key={i} style={{ background: 'white', border: '1px solid #e5e5e0', borderRadius: 14, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, background: `${kpi.color}12`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <kpi.icon size={20} color={kpi.color} />
              </div>
              <div>
                <div style={{ fontSize: '1.7rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif', lineHeight: 1, color: kpi.color }}>{kpi.value}</div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280', fontFamily: 'Outfit, sans-serif', marginTop: 3 }}>{kpi.label}</div>
                <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontFamily: 'Outfit, sans-serif', marginTop: 1 }}>{kpi.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
          {/* Pipeline Table */}
          <div style={{ background: 'white', border: '1px solid #e5e5e0', borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid #e5e5e0', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>Open Opportunities</span>
              <span style={{ marginLeft: 'auto', background: '#f8f5f0', color: '#6b7280', padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontFamily: 'Outfit, sans-serif' }}>{deals.length} deals</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #f0ede8' }}>
                    {[['Opportunity', null], ['Stage', null], ['Amount', 'amount'], ['Probability', 'probability'], ['Lead Score', 'score'], ['Close Date', null]].map(([h, k]) => (
                      <th key={h} onClick={() => k && toggleSort(k)} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.68rem', color: '#6b7280', fontFamily: 'Outfit, sans-serif', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: k ? 'pointer' : 'default', whiteSpace: 'nowrap', userSelect: 'none' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{h}{k && <SortIcon k={k} />}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map(deal => (
                    <tr key={deal.id} style={{ borderBottom: '1px solid #f8f5f0' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafaf8'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '13px 14px' }}>
                        <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem' }}>{deal.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'Outfit, sans-serif', marginTop: 1 }}>{deal.account} · {deal.owner}</div>
                      </td>
                      <td style={{ padding: '13px 14px' }}>
                        <span style={{ background: `${STAGE_COLORS[deal.stage]}18`, color: STAGE_COLORS[deal.stage], padding: '3px 9px', borderRadius: 20, fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, whiteSpace: 'nowrap' }}>{deal.stage}</span>
                      </td>
                      <td style={{ padding: '13px 14px', fontFamily: 'DM Mono, monospace', fontSize: '0.82rem', fontWeight: 600 }}>${deal.amount.toLocaleString()}</td>
                      <td style={{ padding: '13px 14px', fontFamily: 'DM Mono, monospace', fontSize: '0.82rem', color: deal.probability >= 70 ? '#22c55e' : deal.probability >= 40 ? '#f59e0b' : '#94a3b8' }}>{deal.probability}%</td>
                      <td style={{ padding: '13px 14px', minWidth: 130 }}><ScoreBar score={deal.score} /></td>
                      <td style={{ padding: '13px 14px', fontFamily: 'Outfit, sans-serif', fontSize: '0.78rem', color: '#6b7280' }}>{deal.closeDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <AlertPanel onSync={handleSync} syncing={syncing} syncResult={syncResult} />

            {/* Stage breakdown */}
            <div style={{ background: 'white', border: '1px solid #e5e5e0', borderRadius: 14, padding: 20 }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: 14, fontSize: '0.88rem' }}>Pipeline by Stage</div>
              {PIPELINE_STAGES.map(stage => {
                const stageDeals = deals.filter(d => d.stage === stage);
                const stageValue = stageDeals.reduce((s, d) => s + d.amount, 0);
                return (
                  <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: STAGE_COLORS[stage], flexShrink: 0 }} />
                    <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.78rem', color: '#374151', flex: 1 }}>{stage}</span>
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: '#6b7280' }}>{stageDeals.length}</span>
                    <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', fontWeight: 600, color: '#1a1a1a' }}>${(stageValue / 1000).toFixed(0)}K</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
