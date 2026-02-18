import { useState, useEffect, useRef } from 'react';
import { Upload, CheckCircle, XCircle, Clock, Zap, FileText, DollarSign, TrendingUp, AlertCircle, ChevronRight, Eye, RefreshCw } from 'lucide-react';

const MOCK_INVOICES = [
  { id: 'INV-2024-001', vendor: 'Acme Corp', amount: 12450.00, currency: 'USD', status: 'completed', confidence: 0.97, poNumber: 'PO-8821', date: '2024-06-01', dueDate: '2024-07-01', approver: 'CFO', erpId: 'ERP-44521' },
  { id: 'INV-2024-002', vendor: 'TechSupplies Ltd', amount: 3200.00, currency: 'USD', status: 'approved', confidence: 0.93, poNumber: 'PO-8822', date: '2024-06-02', dueDate: '2024-07-02', approver: 'Manager', erpId: null },
  { id: 'INV-2024-003', vendor: 'Global Freight Co', amount: 8900.50, currency: 'USD', status: 'processing', confidence: 0.88, poNumber: 'PO-8823', date: '2024-06-03', dueDate: '2024-07-03', approver: null, erpId: null },
  { id: 'INV-2024-004', vendor: 'Office Depot', amount: 450.00, currency: 'USD', status: 'pending', confidence: 0.91, poNumber: 'PO-8824', date: '2024-06-04', dueDate: '2024-07-04', approver: null, erpId: null },
  { id: 'INV-2024-005', vendor: 'CloudServices Inc', amount: 25000.00, currency: 'USD', status: 'failed', confidence: 0.61, poNumber: null, date: '2024-06-05', dueDate: '2024-07-05', approver: null, erpId: null },
  { id: 'INV-2024-006', vendor: 'Marketing Pro', amount: 7800.00, currency: 'USD', status: 'completed', confidence: 0.95, poNumber: 'PO-8826', date: '2024-06-06', dueDate: '2024-07-06', approver: 'CFO', erpId: 'ERP-44522' },
];

const STATS = [
  { label: 'Processed Today', value: '47', icon: FileText, color: '#4f8ef7', delta: '+12%' },
  { label: 'Total Value', value: '$284K', icon: DollarSign, color: '#22c55e', delta: '+8%' },
  { label: 'Auto-Resolved', value: '91%', icon: Zap, color: '#a78bfa', delta: '+3%' },
  { label: 'Avg Process Time', value: '3.2m', icon: Clock, color: '#f59e0b', delta: '-18%' },
];

function StatusBadge({ status }) {
  const cfg = {
    completed: { label: 'Completed', cls: 'status-completed' },
    approved: { label: 'Approved', cls: 'status-approved' },
    processing: { label: 'Processing', cls: 'status-processing' },
    pending: { label: 'Pending Approval', cls: 'status-pending' },
    failed: { label: 'Failed', cls: 'status-failed' },
    rejected: { label: 'Rejected', cls: 'status-rejected' },
  }[status] || { label: status, cls: 'status-pending' };
  return <span className={`status-badge ${cfg.cls}`}>{cfg.label}</span>;
}

function ConfidenceBar({ value }) {
  const color = value >= 0.9 ? '#22c55e' : value >= 0.8 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 4, background: '#1e2231', borderRadius: 2 }}>
        <div style={{ width: `${value * 100}%`, height: '100%', background: color, borderRadius: 2, transition: 'width 0.8s ease' }} />
      </div>
      <span style={{ fontSize: '0.75rem', color, fontFamily: 'DM Mono, monospace', minWidth: 36 }}>{Math.round(value * 100)}%</span>
    </div>
  );
}

function ProcessingModal({ invoice, onClose }) {
  const [step, setStep] = useState(0);
  const steps = ['Receiving document...', 'Saving to SharePoint...', 'Running AI extraction...', 'Validating against PO...', 'Routing for approval...', 'Posting to ERP...'];

  useEffect(() => {
    const t = setInterval(() => {
      setStep(s => {
        if (s >= steps.length - 1) { clearInterval(t); return s; }
        return s + 1;
      });
    }, 900);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ background: '#111318', border: '1px solid #1e2231', borderRadius: 16, padding: 40, width: 480, maxWidth: '90vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, background: 'rgba(79,142,247,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={22} color="#4f8ef7" />
          </div>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>Processing Invoice</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{invoice?.name || 'document.pdf'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: i > step ? 0.3 : 1, transition: 'opacity 0.3s' }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: i < step ? 'rgba(34,197,94,0.2)' : i === step ? 'rgba(79,142,247,0.2)' : '#1e2231', border: `2px solid ${i < step ? '#22c55e' : i === step ? '#4f8ef7' : '#2d3748'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {i < step ? <CheckCircle size={12} color="#22c55e" /> : i === step ? <div style={{ width: 8, height: 8, background: '#4f8ef7', borderRadius: '50%', animation: 'pulse 1s infinite' }} /> : null}
              </div>
              <span style={{ fontSize: '0.85rem', color: i <= step ? '#e2e8f0' : '#64748b' }}>{s}</span>
            </div>
          ))}
        </div>
        {step === steps.length - 1 && (
          <div style={{ marginTop: 28, display: 'flex', gap: 10 }}>
            <button onClick={onClose} style={{ flex: 1, background: '#4f8ef7', color: 'white', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function InvoiceProcessor() {
  const [invoices, setInvoices] = useState(MOCK_INVOICES);
  const [uploading, setUploading] = useState(false);
  const [processingFile, setProcessingFile] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const fileRef = useRef();

  async function handleFile(file) {
    if (!file) return;
    setProcessingFile(file);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/process-invoice', { method: 'POST', body: fd });
      const data = await res.json();
      setApiResult(data);
      if (data.invoice) {
        setInvoices(prev => [data.invoice, ...prev]);
      }
    } catch (e) {
      console.error(e);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  const totalValue = invoices.filter(i => i.status === 'completed').reduce((a, b) => a + b.amount, 0);

  return (
    <div style={{ minHeight: '100vh', background: '#0a0c10' }} className="grid-bg">
      {/* Header */}
      <header style={{ borderBottom: '1px solid #1e2231', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(10,12,16,0.95)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #4f8ef7, #a78bfa)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={18} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.02em' }}>InvoiceAI</div>
            <div style={{ fontSize: '0.65rem', color: '#4f8ef7', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Finance Automation</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%', boxShadow: '0 0 6px #22c55e' }} />
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>System Online</span>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))', gap: 16, marginBottom: 32 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ background: '#111318', border: '1px solid #1e2231', borderRadius: 12, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, background: `${s.color}18`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>{s.label}</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '2px 8px', borderRadius: 20 }}>{s.delta}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>
          {/* Main table */}
          <div style={{ background: '#111318', border: '1px solid #1e2231', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #1e2231', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>Invoice Queue</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>{invoices.length} documents tracked</div>
              </div>
              <button onClick={() => setInvoices([...MOCK_INVOICES])} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1a1d26', border: '1px solid #1e2231', borderRadius: 8, padding: '7px 12px', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem' }}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1e2231' }}>
                    {['Invoice ID', 'Vendor', 'Amount', 'Confidence', 'Status', 'Action'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.72rem', color: '#64748b', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv, i) => (
                    <tr key={inv.id} style={{ borderBottom: '1px solid #1e2231', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#1a1d26'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      onClick={() => setSelectedInvoice(inv)}>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', color: '#4f8ef7' }}>{inv.id}</span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{inv.vendor}</span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.85rem', fontWeight: 600 }}>${inv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                      </td>
                      <td style={{ padding: '14px 16px', minWidth: 140 }}>
                        <ConfidenceBar value={inv.confidence} />
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <StatusBadge status={inv.status} />
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <button style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem' }}>
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Upload zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              style={{ background: dragOver ? 'rgba(79,142,247,0.08)' : '#111318', border: `2px dashed ${dragOver ? '#4f8ef7' : '#1e2231'}`, borderRadius: 16, padding: 32, textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
            >
              <input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
              <div style={{ width: 52, height: 52, background: 'rgba(79,142,247,0.1)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Upload size={24} color="#4f8ef7" />
              </div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Drop invoice here</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>PDF, PNG or JPG<br />AI will extract all data</div>
              <div style={{ marginTop: 16, background: '#4f8ef7', color: 'white', borderRadius: 8, padding: '9px 20px', fontSize: '0.82rem', fontWeight: 600, display: 'inline-block' }}>Browse Files</div>
            </div>

            {/* Selected invoice detail */}
            {selectedInvoice && (
              <div style={{ background: '#111318', border: '1px solid #1e2231', borderRadius: 16, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div style={{ fontWeight: 700 }}>Invoice Detail</div>
                  <button onClick={() => setSelectedInvoice(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
                </div>
                {[
                  ['Invoice #', selectedInvoice.id],
                  ['Vendor', selectedInvoice.vendor],
                  ['Amount', `$${selectedInvoice.amount.toLocaleString()}`],
                  ['Currency', selectedInvoice.currency],
                  ['PO Number', selectedInvoice.poNumber || '—'],
                  ['Invoice Date', selectedInvoice.date],
                  ['Due Date', selectedInvoice.dueDate],
                  ['Approver', selectedInvoice.approver || '—'],
                  ['ERP ID', selectedInvoice.erpId || '—'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e2231' }}>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{k}</span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 500, fontFamily: k === 'Invoice #' || k === 'ERP ID' || k === 'PO Number' ? 'DM Mono, monospace' : 'inherit', color: k === 'Amount' ? '#22c55e' : '#e2e8f0' }}>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 14 }}><StatusBadge status={selectedInvoice.status} /></div>
              </div>
            )}

            {/* Flow diagram */}
            <div style={{ background: '#111318', border: '1px solid #1e2231', borderRadius: 16, padding: 24 }}>
              <div style={{ fontWeight: 700, marginBottom: 16, fontSize: '0.9rem' }}>Processing Pipeline</div>
              {['Email Received', 'AI Extraction', 'PO Validation', 'Approval Routing', 'ERP Posting'].map((step, i, arr) => (
                <div key={i}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(79,142,247,0.15)', border: '1px solid rgba(79,142,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: '#4f8ef7', flexShrink: 0 }}>{i + 1}</div>
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{step}</span>
                  </div>
                  {i < arr.length - 1 && <div style={{ width: 1, height: 14, background: '#1e2231', marginLeft: 13.5 }} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {uploading && <ProcessingModal invoice={processingFile} onClose={() => { setUploading(false); setProcessingFile(null); }} />}
    </div>
  );
}
