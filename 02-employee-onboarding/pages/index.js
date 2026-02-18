import { useState } from 'react';
import { Users, UserPlus, CheckCircle, Clock, AlertCircle, ChevronRight, Calendar, Laptop, Mail, Shield, Star, ArrowRight, Loader } from 'lucide-react';

const ONBOARDING_TASKS = [
  { id: 'aad', icon: Shield, label: 'Create Azure AD Account', phase: 1, automate: true },
  { id: 'license', icon: Star, label: 'Assign M365 License', phase: 1, automate: true },
  { id: 'groups', icon: Users, label: 'Add to Default Groups', phase: 1, automate: true },
  { id: 'equipment', icon: Laptop, label: 'Submit IT Equipment Ticket', phase: 2, automate: true },
  { id: 'apps', icon: Shield, label: 'Request Application Access', phase: 2, automate: true },
  { id: 'buddy', icon: Star, label: 'Assign Onboarding Buddy', phase: 2, automate: true },
  { id: 'welcome', icon: Mail, label: 'Send Welcome Email', phase: 3, automate: true },
  { id: 'teams', icon: Users, label: 'Post to Teams Channel', phase: 3, automate: true },
  { id: 'calendar', icon: Calendar, label: 'Schedule Day 7 Check-in', phase: 3, automate: true },
  { id: 'day30', icon: Calendar, label: 'Schedule 30-Day Review', phase: 3, automate: true },
];

const MOCK_HIRES = [
  { id: 1, name: 'Sarah Chen', role: 'Senior Engineer', dept: 'Engineering', start: '2024-07-15', manager: 'Alex Kim', status: 'completed', progress: 100 },
  { id: 2, name: 'Marcus Johnson', role: 'Product Manager', dept: 'Product', start: '2024-07-22', manager: 'Lisa Park', status: 'in_progress', progress: 60 },
  { id: 3, name: 'Emily Rodriguez', role: 'UX Designer', dept: 'Design', start: '2024-08-01', manager: 'Tom Wilson', status: 'pending', progress: 0 },
];

const FORM_DEFAULTS = {
  firstName: '', lastName: '', email: '', personalEmail: '',
  jobTitle: '', department: '', office: '', startDate: '',
  managerEmail: '', mobilePhone: '', equipmentType: 'MacBook Pro 14"',
  applications: ['Slack', 'Jira', 'Figma'],
};

function ProgressRing({ value, size = 48 }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (value / 100);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e8e0d6" strokeWidth={3} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2d6a4f" strokeWidth={3}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fill="#2d6a4f" fontSize={size / 4.5} fontWeight="700" style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}>{value}%</text>
    </svg>
  );
}

function HireCard({ hire, onClick }) {
  const statusCfg = {
    completed: { color: '#2d6a4f', bg: '#d8f3dc', label: 'Completed' },
    in_progress: { color: '#d97706', bg: '#fef3c7', label: 'In Progress' },
    pending: { color: '#6b7280', bg: '#f2ede7', label: 'Pending' },
  }[hire.status];

  return (
    <div onClick={onClick} style={{ background: 'white', border: '1px solid #e8e0d6', borderRadius: 14, padding: 20, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 16 }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#2d6a4f'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(45,106,79,0.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e8e0d6'; e.currentTarget.style.boxShadow = 'none'; }}>
      <div style={{ width: 48, height: 48, background: '#d8f3dc', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
        {hire.name.split(' ').map(n => n[0]).join('')}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontFamily: 'DM Sans, sans-serif', fontSize: '0.95rem' }}>{hire.name}</div>
        <div style={{ fontSize: '0.78rem', color: '#6b7280', fontFamily: 'DM Sans, sans-serif', marginTop: 2 }}>{hire.role} · {hire.dept}</div>
        <div style={{ fontSize: '0.72rem', color: '#9ca3af', fontFamily: 'DM Sans, sans-serif', marginTop: 3 }}>Start: {hire.start}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ProgressRing value={hire.progress} />
        <span style={{ background: statusCfg.bg, color: statusCfg.color, padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600, fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap' }}>{statusCfg.label}</span>
      </div>
    </div>
  );
}

function OnboardingForm({ onSubmit, loading }) {
  const [form, setForm] = useState(FORM_DEFAULTS);
  const [appInput, setAppInput] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const addApp = () => { if (appInput.trim()) { set('applications', [...form.applications, appInput.trim()]); setAppInput(''); } };
  const removeApp = (a) => set('applications', form.applications.filter(x => x !== a));

  const inputStyle = { width: '100%', background: '#f8f5f0', border: '1px solid #e8e0d6', borderRadius: 8, padding: '10px 14px', fontSize: '0.88rem', fontFamily: 'DM Sans, sans-serif', color: '#1a1a1a', outline: 'none' };
  const labelStyle = { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', fontFamily: 'DM Sans, sans-serif', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' };

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[['firstName', 'First Name', 'Jane'], ['lastName', 'Last Name', 'Smith']].map(([k, l, p]) => (
          <div key={k}>
            <label style={labelStyle}>{l} *</label>
            <input required style={inputStyle} value={form[k]} onChange={e => set(k, e.target.value)} placeholder={p} />
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={labelStyle}>Work Email *</label>
          <input required type="email" style={inputStyle} value={form.email} onChange={e => set('email', e.target.value)} placeholder="will be auto-generated" />
        </div>
        <div>
          <label style={labelStyle}>Personal Email *</label>
          <input required type="email" style={inputStyle} value={form.personalEmail} onChange={e => set('personalEmail', e.target.value)} placeholder="jane@personal.com" />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={labelStyle}>Job Title *</label>
          <input required style={inputStyle} value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} placeholder="Senior Engineer" />
        </div>
        <div>
          <label style={labelStyle}>Department *</label>
          <select required style={inputStyle} value={form.department} onChange={e => set('department', e.target.value)}>
            <option value="">Select department</option>
            {['Engineering', 'Product', 'Design', 'Sales', 'Marketing', 'HR', 'Finance', 'Legal', 'Operations'].map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={labelStyle}>Start Date *</label>
          <input required type="date" style={inputStyle} value={form.startDate} onChange={e => set('startDate', e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Manager Email *</label>
          <input required type="email" style={inputStyle} value={form.managerEmail} onChange={e => set('managerEmail', e.target.value)} placeholder="manager@company.com" />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={labelStyle}>Office Location</label>
          <input style={inputStyle} value={form.office} onChange={e => set('office', e.target.value)} placeholder="New York, NY" />
        </div>
        <div>
          <label style={labelStyle}>Equipment Type</label>
          <select style={inputStyle} value={form.equipmentType} onChange={e => set('equipmentType', e.target.value)}>
            {['MacBook Pro 14"', 'MacBook Pro 16"', 'Dell XPS 15', 'ThinkPad X1'].map(e => <option key={e}>{e}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label style={labelStyle}>Required Applications</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {form.applications.map(a => (
            <span key={a} style={{ background: '#d8f3dc', color: '#2d6a4f', padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontFamily: 'DM Sans, sans-serif', display: 'flex', alignItems: 'center', gap: 4 }}>
              {a}
              <button type="button" onClick={() => removeApp(a)} style={{ background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontSize: '0.9rem', lineHeight: 1 }}>×</button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input style={{ ...inputStyle, flex: 1 }} value={appInput} onChange={e => setAppInput(e.target.value)} placeholder="Add application (e.g. GitHub, Notion)" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addApp())} />
          <button type="button" onClick={addApp} style={{ background: '#f2ede7', border: '1px solid #e8e0d6', borderRadius: 8, padding: '10px 14px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.82rem', color: '#2d6a4f', fontWeight: 600 }}>Add</button>
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}>
        {loading ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Processing...</> : <><ArrowRight size={16} /> Start Onboarding Automation</>}
      </button>
    </form>
  );
}

export default function OnboardingHub() {
  const [hires, setHires] = useState(MOCK_HIRES);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'new' | 'detail'
  const [selectedHire, setSelectedHire] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function handleSubmit(form) {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/onboard-employee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setResult(data);
      if (!data.error) {
        setHires(prev => [{
          id: Date.now(),
          name: `${form.firstName} ${form.lastName}`,
          role: form.jobTitle,
          dept: form.department,
          start: form.startDate,
          manager: form.managerEmail,
          status: 'in_progress',
          progress: 20,
        }, ...prev]);
        setView('dashboard');
      }
    } catch (e) {
      setResult({ error: e.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8f5f0' }}>
      {/* Header */}
      <header style={{ background: 'white', borderBottom: '1px solid #e8e0d6', padding: '0 32px', height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, background: '#2d6a4f', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={20} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', fontFamily: 'DM Sans, sans-serif' }}>OnboardingHub</div>
            <div style={{ fontSize: '0.65rem', color: '#6b7280', fontFamily: 'DM Sans, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em' }}>HR Automation Platform</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setView('dashboard')} style={{ background: view === 'dashboard' ? '#d8f3dc' : 'transparent', color: view === 'dashboard' ? '#2d6a4f' : '#6b7280', border: '1px solid', borderColor: view === 'dashboard' ? '#2d6a4f' : '#e8e0d6', borderRadius: 8, padding: '7px 14px', fontSize: '0.82rem', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer', fontWeight: 600 }}>Dashboard</button>
          <button onClick={() => setView('new')} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px' }}>
            <UserPlus size={14} /> New Hire
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        {view === 'dashboard' && (
          <>
            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'Active Onboardings', value: hires.filter(h => h.status === 'in_progress').length, color: '#d97706' },
                { label: 'Completed This Month', value: hires.filter(h => h.status === 'completed').length, color: '#2d6a4f' },
                { label: 'Pending Setup', value: hires.filter(h => h.status === 'pending').length, color: '#6b7280' },
                { label: 'Tasks Automated', value: `${ONBOARDING_TASKS.length * hires.length}`, color: '#e76f51' },
              ].map((s, i) => (
                <div key={i} style={{ background: 'white', border: '1px solid #e8e0d6', borderRadius: 14, padding: '18px 22px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'DM Sans, sans-serif', color: s.color, lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontSize: '0.78rem', color: '#6b7280', fontFamily: 'DM Sans, sans-serif', marginTop: 6 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
              <div>
                <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, marginBottom: 16, fontSize: '1.05rem' }}>New Hires</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {hires.map(h => <HireCard key={h.id} hire={h} onClick={() => { setSelectedHire(h); setView('detail'); }} />)}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, marginBottom: 16, fontSize: '1.05rem' }}>Automated Tasks</div>
                <div style={{ background: 'white', border: '1px solid #e8e0d6', borderRadius: 14, padding: 20 }}>
                  {['Phase 1: Identity', 'Phase 2: Equipment & Access', 'Phase 3: Communications'].map((phase, pi) => (
                    <div key={pi} style={{ marginBottom: pi < 2 ? 20 : 0 }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2d6a4f', fontFamily: 'DM Sans, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>{phase}</div>
                      {ONBOARDING_TASKS.filter(t => t.phase === pi + 1).map(t => (
                        <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                          <CheckCircle size={14} color="#2d6a4f" />
                          <span style={{ fontSize: '0.8rem', fontFamily: 'DM Sans, sans-serif', color: '#374151' }}>{t.label}</span>
                          <span style={{ marginLeft: 'auto', fontSize: '0.65rem', background: '#d8f3dc', color: '#2d6a4f', padding: '1px 6px', borderRadius: 10, fontFamily: 'DM Sans, sans-serif' }}>Auto</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {view === 'new' && (
          <div style={{ maxWidth: 640, margin: '0 auto' }}>
            <div style={{ marginBottom: 24 }}>
              <button onClick={() => setView('dashboard')} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
                ← Back to Dashboard
              </button>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'DM Sans, sans-serif', marginBottom: 6 }}>Add New Hire</h1>
              <p style={{ color: '#6b7280', fontFamily: 'DM Sans, sans-serif', fontSize: '0.88rem' }}>Fill in the details below. All onboarding tasks will be automated instantly.</p>
            </div>
            {result && (
              <div style={{ background: result.error ? '#fee2e2' : '#d8f3dc', border: `1px solid ${result.error ? '#dc2626' : '#2d6a4f'}`, borderRadius: 10, padding: 14, marginBottom: 20 }}>
                <p style={{ color: result.error ? '#dc2626' : '#2d6a4f', fontFamily: 'DM Sans, sans-serif', fontSize: '0.85rem', fontWeight: 600 }}>
                  {result.error ? `❌ Error: ${result.error}` : `✅ ${result.message}`}
                </p>
              </div>
            )}
            <div style={{ background: 'white', border: '1px solid #e8e0d6', borderRadius: 16, padding: 28 }}>
              <OnboardingForm onSubmit={handleSubmit} loading={loading} />
            </div>
          </div>
        )}

        {view === 'detail' && selectedHire && (
          <div>
            <button onClick={() => setView('dashboard')} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
              ← Back to Dashboard
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
              <div style={{ background: 'white', border: '1px solid #e8e0d6', borderRadius: 16, padding: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                  <div style={{ width: 60, height: 60, background: '#d8f3dc', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 700, color: '#2d6a4f', fontFamily: 'DM Sans, sans-serif' }}>
                    {selectedHire.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'DM Sans, sans-serif' }}>{selectedHire.name}</h2>
                    <p style={{ color: '#6b7280', fontFamily: 'DM Sans, sans-serif', fontSize: '0.88rem' }}>{selectedHire.role} · {selectedHire.dept}</p>
                    <p style={{ color: '#9ca3af', fontFamily: 'DM Sans, sans-serif', fontSize: '0.78rem', marginTop: 4 }}>Start date: {selectedHire.start}</p>
                  </div>
                </div>
                <div style={{ marginBottom: 8, fontFamily: 'DM Sans, sans-serif', fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Onboarding Progress</div>
                <div style={{ background: '#f2ede7', borderRadius: 6, height: 8, marginBottom: 24 }}>
                  <div style={{ width: `${selectedHire.progress}%`, height: '100%', background: '#2d6a4f', borderRadius: 6, transition: 'width 0.8s ease' }} />
                </div>
                {ONBOARDING_TASKS.map((t, i) => {
                  const done = i < Math.floor(ONBOARDING_TASKS.length * selectedHire.progress / 100);
                  const active = i === Math.floor(ONBOARDING_TASKS.length * selectedHire.progress / 100);
                  return (
                    <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: i < ONBOARDING_TASKS.length - 1 ? '1px solid #f2ede7' : 'none' }}>
                      <div className={`step-dot ${done ? 'step-done' : active ? 'step-active' : 'step-pending'}`}>
                        {done ? '✓' : i + 1}
                      </div>
                      <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '0.85rem', color: done ? '#1a1a1a' : '#6b7280', fontWeight: done ? 500 : 400 }}>{t.label}</span>
                      {active && <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: '#d97706', fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>In Progress...</span>}
                      {done && <CheckCircle size={14} color="#2d6a4f" style={{ marginLeft: 'auto' }} />}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: 'white', border: '1px solid #e8e0d6', borderRadius: 14, padding: 20 }}>
                  <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 700, marginBottom: 14 }}>Overview</div>
                  {[['Manager', selectedHire.manager], ['Department', selectedHire.dept], ['Start Date', selectedHire.start], ['Progress', `${selectedHire.progress}%`]].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #f2ede7' }}>
                      <span style={{ fontSize: '0.78rem', color: '#6b7280', fontFamily: 'DM Sans, sans-serif' }}>{k}</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: '#2d6a4f', borderRadius: 14, padding: 20 }}>
                  <div style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Time Saved</div>
                  <div style={{ color: 'white', fontSize: '2.2rem', fontWeight: 700, fontFamily: 'DM Sans, sans-serif', lineHeight: 1 }}>8.4 hrs</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.78rem', marginTop: 6 }}>vs manual onboarding</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
