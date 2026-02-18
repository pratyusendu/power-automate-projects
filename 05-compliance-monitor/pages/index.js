import { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Clock, FileText, Bell, Plus, RefreshCw, Calendar, X } from 'lucide-react';

const DOC_TYPES = ['Contract', 'Certificate', 'Policy', 'License', 'Insurance', 'Other'];

const MOCK_DOCS = [
  { id: 1, name: 'AWS Enterprise Agreement', type: 'Contract', owner: 'John Smith', vendor: 'Amazon Web Services', expiryDate: '2024-07-10', status: 'critical', reminderStage: 'Critical', renewalCost: 45000, autoRenew: false },
  { id: 2, name: 'SSL Certificate - api.yourcompany.com', type: 'Certificate', owner: 'IT Team', vendor: 'DigiCert', expiryDate: '2024-07-25', status: 'critical', reminderStage: 'Critical', renewalCost: 200, autoRenew: true },
  { id: 3, name: 'SOC 2 Type II Certification', type: 'Certificate', owner: 'CISO', vendor: 'AICPA', expiryDate: '2024-08-15', status: 'renewal_due', reminderStage: '30-Day', renewalCost: 15000, autoRenew: false },
  { id: 4, name: 'General Liability Insurance', type: 'Insurance', owner: 'CFO', vendor: 'Travelers', expiryDate: '2024-09-01', status: 'renewal_due', reminderStage: '60-Day', renewalCost: 12000, autoRenew: false },
  { id: 5, name: 'Microsoft 365 Business License', type: 'License', owner: 'IT Admin', vendor: 'Microsoft', expiryDate: '2024-11-30', status: 'active', reminderStage: 'None', renewalCost: 18000, autoRenew: true },
  { id: 6, name: 'Employee Handbook v3.2', type: 'Policy', owner: 'HR Director', vendor: 'Internal', expiryDate: '2025-01-01', status: 'active', reminderStage: 'None', renewalCost: 0, autoRenew: false },
  { id: 7, name: 'Vendor NDA - Acme Corp', type: 'Contract', owner: 'Legal', vendor: 'Acme Corp', expiryDate: '2024-06-01', status: 'expired', reminderStage: 'Escalated', renewalCost: 500, autoRenew: false },
];

const STATUS_CFG = {
  expired: { label: 'Expired', color: '#f87171', bg: 'rgba(248,113,113,0.12)', icon: X },
  critical: { label: 'Critical', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)', icon: AlertTriangle },
  renewal_due: { label: 'Renewal Due', color: '#6ee7b7', bg: 'rgba(110,231,183,0.12)', icon: Clock },
  active: { label: 'Active', color: '#4ade80', bg: 'rgba(74,222,128,0.12)', icon: CheckCircle },
};

function getDaysToExpiry(dateStr) {
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

function ExpiryCountdown({ dateStr }) {
  const days = getDaysToExpiry(dateStr);
  const color = days < 0 ? '#f87171' : days <= 14 ? '#fbbf24' : days <= 30 ? '#fbbf24' : '#4ade80';
  return (
    <span className="mono" style={{ fontSize: '0.78rem', color, fontWeight: 700 }}>
      {days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}
    </span>
  );
}

function AddDocModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', type: 'Contract', owner: '', vendor: '', expiryDate: '', renewalCost: 0, autoRenew: false });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const inputStyle = { width: '100%', background: '#0e1014', border: '1px solid #252830', borderRadius: 8, padding: '10px 12px', color: '#f1f5f9', fontSize: '0.85rem', fontFamily: 'Space Grotesk, sans-serif', outline: 'none' };
  const labelStyle = { display: 'block', fontSize: '0.7rem', color: '#64748b', marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ background: '#14171c', border: '1px solid #252830', borderRadius: 16, padding: 32, width: 500, maxWidth: '90vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Add Document</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '1.3rem' }}>×</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><label style={labelStyle}>Document Name</label><input style={inputStyle} value={form.name} onChange={e => set('name', e.target.value)} placeholder="AWS Enterprise Agreement" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={labelStyle}>Type</label>
              <select style={inputStyle} value={form.type} onChange={e => set('type', e.target.value)}>
                {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><label style={labelStyle}>Expiry Date</label><input type="date" style={inputStyle} value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={labelStyle}>Owner Email</label><input style={inputStyle} value={form.owner} onChange={e => set('owner', e.target.value)} placeholder="legal@company.com" /></div>
            <div><label style={labelStyle}>Vendor / Party</label><input style={inputStyle} value={form.vendor} onChange={e => set('vendor', e.target.value)} placeholder="Vendor name" /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={labelStyle}>Renewal Cost ($)</label><input type="number" style={inputStyle} value={form.renewalCost} onChange={e => set('renewalCost', e.target.value)} /></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 22 }}>
              <input type="checkbox" id="autorenew" checked={form.autoRenew} onChange={e => set('autoRenew', e.target.checked)} style={{ width: 16, height: 16 }} />
              <label htmlFor="autorenew" style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Auto-renew</label>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, background: 'transparent', border: '1px solid #252830', borderRadius: 8, padding: '10px 0', color: '#64748b', cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>Cancel</button>
          <button onClick={() => { if (form.name && form.expiryDate) { onAdd(form); onClose(); } }}
            style={{ flex: 1, background: '#6ee7b7', color: '#0e1014', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700, cursor: 'pointer', fontFamily: 'Space Grotesk, sans-serif' }}>Add Document</button>
        </div>
      </div>
    </div>
  );
}

export default function ComplianceMonitor() {
  const [docs, setDocs] = useState(MOCK_DOCS);
  const [showAdd, setShowAdd] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [filter, setFilter] = useState('all');

  const counts = { expired: docs.filter(d => d.status === 'expired').length, critical: docs.filter(d => d.status === 'critical').length, renewal_due: docs.filter(d => d.status === 'renewal_due').length, active: docs.filter(d => d.status === 'active').length };
  const filtered = filter === 'all' ? docs : docs.filter(d => d.status === filter);

  async function runCheck() {
    setRunning(true);
    setRunResult(null);
    try {
      const res = await fetch('/api/run-compliance-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ documents: docs }) });
      const d = await res.json();
      setRunResult(d);
    } catch (e) { setRunResult({ error: e.message }); }
    setRunning(false);
  }

  function addDoc(form) {
    const days = getDaysToExpiry(form.expiryDate);
    const status = days < 0 ? 'expired' : days <= 14 ? 'critical' : days <= 30 ? 'renewal_due' : 'active';
    setDocs(prev => [{ id: Date.now(), ...form, status, reminderStage: 'None' }, ...prev]);
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0e1014' }}>
      <header style={{ borderBottom: '1px solid #252830', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#14171c', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, background: 'rgba(110,231,183,0.15)', border: '1px solid rgba(110,231,183,0.3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={18} color="#6ee7b7" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.01em' }}>ComplianceWatch</div>
            <div style={{ fontSize: '0.62rem', color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Policy & Document Monitor</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={runCheck} disabled={running}
            style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'rgba(110,231,183,0.12)', border: '1px solid rgba(110,231,183,0.3)', borderRadius: 8, padding: '8px 16px', color: '#6ee7b7', cursor: running ? 'not-allowed' : 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
            <RefreshCw size={14} style={{ animation: running ? 'spin 1s linear infinite' : 'none' }} />
            {running ? 'Running...' : 'Run Check'}
          </button>
          <button onClick={() => setShowAdd(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#6ee7b7', color: '#0e1014', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700 }}>
            <Plus size={14} /> Add Document
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px' }}>
        {/* Status cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 14, marginBottom: 28 }}>
          {Object.entries(STATUS_CFG).map(([k, cfg]) => (
            <div key={k} onClick={() => setFilter(filter === k ? 'all' : k)}
              style={{ background: filter === k ? cfg.bg : '#14171c', border: `1px solid ${filter === k ? cfg.color + '40' : '#252830'}`, borderRadius: 12, padding: '18px 20px', cursor: 'pointer', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <cfg.icon size={18} color={cfg.color} />
                <span style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'Space Mono, monospace', color: cfg.color, lineHeight: 1 }}>{counts[k]}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 500 }}>{cfg.label}</div>
            </div>
          ))}
        </div>

        {runResult && (
          <div style={{ background: runResult.error ? 'rgba(248,113,113,0.1)' : 'rgba(110,231,183,0.1)', border: `1px solid ${runResult.error ? '#f87171' : '#6ee7b7'}`, borderRadius: 10, padding: 14, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontSize: '0.85rem', color: runResult.error ? '#f87171' : '#6ee7b7', fontWeight: 600 }}>
              {runResult.error ? `❌ ${runResult.error}` : `✅ ${runResult.message}`}
            </p>
            <button onClick={() => setRunResult(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '1.1rem' }}>×</button>
          </div>
        )}

        {/* Documents table */}
        <div style={{ background: '#14171c', border: '1px solid #252830', borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '16px 22px', borderBottom: '1px solid #252830', display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={16} color="#6ee7b7" />
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Document Register</span>
            <span style={{ marginLeft: 'auto', background: '#1c1f26', padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', color: '#64748b' }}>{filtered.length} documents</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1c1f26' }}>
                  {['Document', 'Type', 'Owner', 'Expiry Date', 'Time Left', 'Status', 'Renewal Cost'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.68rem', color: '#64748b', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => {
                  const sc = STATUS_CFG[doc.status] || STATUS_CFG.active;
                  return (
                    <tr key={doc.id} style={{ borderBottom: '1px solid #1c1f26' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#1c1f26'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '13px 14px' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{doc.name}</div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 1 }}>{doc.vendor}</div>
                      </td>
                      <td style={{ padding: '13px 14px' }}>
                        <span style={{ background: '#1c1f26', border: '1px solid #252830', padding: '3px 9px', borderRadius: 6, fontSize: '0.72rem', color: '#94a3b8' }}>{doc.type}</span>
                      </td>
                      <td style={{ padding: '13px 14px', fontSize: '0.78rem', color: '#94a3b8' }}>{doc.owner}</td>
                      <td style={{ padding: '13px 14px' }}>
                        <span className="mono" style={{ fontSize: '0.78rem', color: '#e2e8f0' }}>{doc.expiryDate}</span>
                      </td>
                      <td style={{ padding: '13px 14px' }}><ExpiryCountdown dateStr={doc.expiryDate} /></td>
                      <td style={{ padding: '13px 14px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600 }}>
                          <sc.icon size={11} />{sc.label}
                        </span>
                      </td>
                      <td style={{ padding: '13px 14px' }}>
                        <span className="mono" style={{ fontSize: '0.78rem', color: doc.renewalCost > 0 ? '#e2e8f0' : '#64748b' }}>
                          {doc.renewalCost > 0 ? `$${doc.renewalCost.toLocaleString()}` : '—'}
                        </span>
                        {doc.autoRenew && <span style={{ marginLeft: 6, fontSize: '0.62rem', background: 'rgba(110,231,183,0.12)', color: '#6ee7b7', padding: '1px 5px', borderRadius: 4 }}>auto</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      {showAdd && <AddDocModal onClose={() => setShowAdd(false)} onAdd={addDoc} />}
    </div>
  );
}
