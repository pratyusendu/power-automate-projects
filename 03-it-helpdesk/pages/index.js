import { useState } from 'react';
import { Terminal, Zap, CheckCircle, AlertTriangle, Clock, Send, Shield, Wifi, Key, Monitor, Mail, HelpCircle, TrendingUp } from 'lucide-react';

const CATEGORIES = {
  PASSWORD_RESET: { icon: Key, label: 'Password Reset', color: '#58a6ff', auto: true },
  ACCOUNT_UNLOCK: { icon: Shield, label: 'Account Unlock', color: '#3fb950', auto: true },
  VPN_HELP: { icon: Wifi, label: 'VPN Help', color: '#a371f7', auto: true },
  SOFTWARE_REQUEST: { icon: Monitor, label: 'Software Request', color: '#f0883e', auto: false },
  HARDWARE_ISSUE: { icon: Monitor, label: 'Hardware Issue', color: '#f85149', auto: false },
  EMAIL_ISSUE: { icon: Mail, label: 'Email Issue', color: '#d29922', auto: false },
  OTHER: { icon: HelpCircle, label: 'Other', color: '#8b949e', auto: false },
};

const MOCK_TICKETS = [
  { id: 'TK-001', subject: 'Cannot login to Office 365', category: 'PASSWORD_RESET', priority: 'HIGH', status: 'auto_resolved', requester: 'alice@co.com', time: '2 min ago' },
  { id: 'TK-002', subject: 'Account locked after multiple attempts', category: 'ACCOUNT_UNLOCK', priority: 'MEDIUM', status: 'auto_resolved', requester: 'bob@co.com', time: '8 min ago' },
  { id: 'TK-003', subject: 'VPN not connecting from home', category: 'VPN_HELP', priority: 'MEDIUM', status: 'auto_resolved', requester: 'carol@co.com', time: '15 min ago' },
  { id: 'TK-004', subject: 'Need Adobe Creative Suite installed', category: 'SOFTWARE_REQUEST', priority: 'LOW', status: 'escalated', requester: 'david@co.com', time: '32 min ago' },
  { id: 'TK-005', subject: 'Laptop screen flickering', category: 'HARDWARE_ISSUE', priority: 'HIGH', status: 'escalated', requester: 'eve@co.com', time: '1 hr ago' },
  { id: 'TK-006', subject: 'Outlook keeps crashing', category: 'EMAIL_ISSUE', priority: 'MEDIUM', status: 'processing', requester: 'frank@co.com', time: '2 min ago' },
];

const STATS = [
  { label: 'Auto-Resolved Today', value: '34', sub: 'of 47 tickets', color: '#3fb950' },
  { label: 'Avg Response', value: '1.8m', sub: 'vs 2h manual', color: '#58a6ff' },
  { label: 'Resolution Rate', value: '72%', sub: 'automated', color: '#f0883e' },
  { label: 'Escalated', value: '13', sub: 'require agent', color: '#f85149' },
];

function TicketRow({ ticket }) {
  const cat = CATEGORIES[ticket.category] || CATEGORIES.OTHER;
  const statusCfg = {
    auto_resolved: { label: '⚡ Auto-Resolved', color: '#3fb950', bg: 'rgba(63,185,80,0.1)' },
    escalated: { label: '👤 Escalated', color: '#f85149', bg: 'rgba(248,81,73,0.1)' },
    processing: { label: '⏳ Processing', color: '#d29922', bg: 'rgba(210,153,34,0.1)' },
  }[ticket.status] || { label: ticket.status, color: '#8b949e', bg: 'rgba(139,148,158,0.1)' };
  const priorityCfg = { HIGH: '#f85149', MEDIUM: '#d29922', LOW: '#8b949e', CRITICAL: '#a371f7' };

  return (
    <tr style={{ borderBottom: '1px solid #21262d' }}
      onMouseEnter={e => e.currentTarget.style.background = '#161b22'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      <td style={{ padding: '12px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: '#58a6ff' }}>{ticket.id}</td>
      <td style={{ padding: '12px 16px' }}>
        <span className="sans" style={{ fontSize: '0.85rem', color: '#c9d1d9' }}>{ticket.subject}</span>
        <div style={{ fontSize: '0.7rem', color: '#8b949e', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>{ticket.requester}</div>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${cat.color}18`, color: cat.color, padding: '3px 9px', borderRadius: 6, fontSize: '0.72rem', fontFamily: 'JetBrains Mono, monospace' }}>
          <cat.icon size={11} />{cat.label}
        </span>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <span style={{ color: priorityCfg[ticket.priority], fontSize: '0.72rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{ticket.priority}</span>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <span className="sans" style={{ background: statusCfg.bg, color: statusCfg.color, padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600 }}>{statusCfg.label}</span>
      </td>
      <td style={{ padding: '12px 16px', fontSize: '0.72rem', color: '#8b949e', fontFamily: 'JetBrains Mono, monospace' }}>{ticket.time}</td>
    </tr>
  );
}

function SubmitPanel({ onSubmit, result, loading }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [email, setEmail] = useState('');

  return (
    <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 12, padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Terminal size={18} color="#f0883e" />
        <span className="sans" style={{ fontWeight: 700, color: '#c9d1d9' }}>Submit Ticket</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.7rem', color: '#8b949e', marginBottom: 6, fontFamily: 'JetBrains Mono, monospace' }}>// your_email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="user@company.com"
            style={{ width: '100%', background: '#0d1117', border: '1px solid #30363d', borderRadius: 6, padding: '10px 12px', color: '#c9d1d9', fontSize: '0.85rem', fontFamily: 'JetBrains Mono, monospace', outline: 'none' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.7rem', color: '#8b949e', marginBottom: 6, fontFamily: 'JetBrains Mono, monospace' }}>// subject</label>
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Cannot login to Office 365..."
            style={{ width: '100%', background: '#0d1117', border: '1px solid #30363d', borderRadius: 6, padding: '10px 12px', color: '#c9d1d9', fontSize: '0.85rem', fontFamily: 'JetBrains Mono, monospace', outline: 'none' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.7rem', color: '#8b949e', marginBottom: 6, fontFamily: 'JetBrains Mono, monospace' }}>// description</label>
          <textarea value={body} onChange={e => setBody(e.target.value)} rows={4} placeholder="Describe the issue in detail..."
            style={{ width: '100%', background: '#0d1117', border: '1px solid #30363d', borderRadius: 6, padding: '10px 12px', color: '#c9d1d9', fontSize: '0.82rem', fontFamily: 'JetBrains Mono, monospace', outline: 'none', resize: 'vertical' }} />
        </div>
        <button onClick={() => onSubmit({ email, subject, body })} disabled={!subject || !email || loading}
          style={{ background: loading ? '#21262d' : '#f0883e', color: loading ? '#8b949e' : 'white', border: 'none', borderRadius: 6, padding: '11px 0', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {loading ? '⏳ processing...' : <><Send size={14} /> submit_ticket()</>}
        </button>
        {result && (
          <div style={{ background: result.error ? 'rgba(248,81,73,0.1)' : 'rgba(63,185,80,0.1)', border: `1px solid ${result.error ? '#f85149' : '#3fb950'}`, borderRadius: 6, padding: 12 }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: result.error ? '#f85149' : '#3fb950', lineHeight: 1.7 }}>
              {result.error ? `// ERROR: ${result.error}` : [
                `// status: ${result.status}`,
                `// ticket_id: ${result.ticketId}`,
                `// category: ${result.category}`,
                `// auto_resolvable: ${result.autoResolvable}`,
                result.message ? `// action: ${result.message}` : null,
              ].filter(Boolean).join('\n')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HelpDesk() {
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(data) {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/resolve-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const d = await res.json();
      setResult(d);
      if (!d.error) {
        setTickets(prev => [{
          id: d.ticketId || `TK-${Date.now()}`,
          subject: data.subject,
          category: d.category || 'OTHER',
          priority: d.priority || 'MEDIUM',
          status: d.autoResolved ? 'auto_resolved' : 'processing',
          requester: data.email,
          time: 'just now',
        }, ...prev]);
      }
    } catch (e) { setResult({ error: e.message }); }
    finally { setLoading(false); }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0d1117' }}>
      <header style={{ borderBottom: '1px solid #21262d', padding: '0 32px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#161b22', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Terminal size={20} color="#f0883e" />
          <span className="sans" style={{ fontWeight: 700, fontSize: '1rem', color: '#c9d1d9' }}>IT HelpDesk AI</span>
          <span style={{ background: 'rgba(63,185,80,0.15)', color: '#3fb950', padding: '2px 8px', borderRadius: 4, fontSize: '0.65rem', fontFamily: 'JetBrains Mono, monospace' }}>v2.1.0</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 7, height: 7, background: '#3fb950', borderRadius: '50%', boxShadow: '0 0 8px #3fb950' }} />
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: '#8b949e' }}>auto_resolver: active</span>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 14, marginBottom: 28 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 10, padding: '16px 20px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div className="sans" style={{ fontSize: '0.78rem', color: '#8b949e', marginTop: 4 }}>{s.label}</div>
              <div style={{ fontSize: '0.68rem', color: '#30363d', fontFamily: 'JetBrains Mono, monospace', marginTop: 2 }}>// {s.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24 }}>
          {/* Ticket Table */}
          <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #21262d', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Zap size={16} color="#f0883e" />
              <span className="sans" style={{ fontWeight: 700, color: '#c9d1d9', fontSize: '0.9rem' }}>Ticket Queue</span>
              <span style={{ marginLeft: 'auto', background: 'rgba(248,81,73,0.1)', color: '#f85149', padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontFamily: 'JetBrains Mono, monospace' }}>{tickets.length} active</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #21262d' }}>
                    {['ID', 'Subject', 'Category', 'Priority', 'Status', 'Time'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.68rem', color: '#8b949e', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tickets.map(t => <TicketRow key={t.id} ticket={t} />)}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <SubmitPanel onSubmit={handleSubmit} result={result} loading={loading} />

            {/* Auto-resolvable categories */}
            <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, padding: 20 }}>
              <div className="sans" style={{ fontWeight: 700, marginBottom: 14, fontSize: '0.88rem', color: '#c9d1d9' }}>Auto-Resolution Engine</div>
              {Object.entries(CATEGORIES).map(([k, cat]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <cat.icon size={14} color={cat.color} />
                  <span className="sans" style={{ fontSize: '0.8rem', color: '#8b949e', flex: 1 }}>{cat.label}</span>
                  <span style={{ fontSize: '0.65rem', fontFamily: 'JetBrains Mono, monospace', color: cat.auto ? '#3fb950' : '#f85149', background: cat.auto ? 'rgba(63,185,80,0.1)' : 'rgba(248,81,73,0.1)', padding: '2px 6px', borderRadius: 4 }}>
                    {cat.auto ? 'AUTO' : 'ESCALATE'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
