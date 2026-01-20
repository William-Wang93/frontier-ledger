import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { SECTORS, STATUS, fromDB, toDB, styles } from './shared';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCompany, setEditingCompany] = useState(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  const emptyCompany = {
    name: '',
    sector: 'defense',
    status: 'watching',
    raised: '',
    stage: '',
    hq: '',
    founded: '',
    tagline: '',
    lastRoundDate: '',
    lastRoundAmount: '',
    estimatedHeadcount: '',
    burnPerHead: 200000,
    nonHeadcountBurn: 0,
    cfoNotes: '',
    addedAt: new Date().toISOString().split('T')[0],
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('admin_auth');
    if (saved === 'true') {
      setIsAuthenticated(true);
      fetchCompanies();
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_auth', 'true');
      fetchCompanies();
    } else {
      setMessage({ type: 'error', text: 'Incorrect password' });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth');
    setIsAuthenticated(false);
  };

  const fetchCompanies = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('added_at', { ascending: false });
    
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setCompanies(data.map(fromDB));
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!editingCompany.name) {
      setMessage({ type: 'error', text: 'Company name is required' });
      return;
    }

    setSaving(true);
    const dbData = toDB(editingCompany);

    if (isAddMode) {
      const { error } = await supabase.from('companies').insert([dbData]);
      if (error) {
        setMessage({ type: 'error', text: error.message });
      } else {
        setMessage({ type: 'success', text: 'Company added!' });
        setEditingCompany(null);
        setIsAddMode(false);
        fetchCompanies();
      }
    } else {
      const { error } = await supabase
        .from('companies')
        .update(dbData)
        .eq('id', editingCompany.id);
      if (error) {
        setMessage({ type: 'error', text: error.message });
      } else {
        setMessage({ type: 'success', text: 'Company updated!' });
        setEditingCompany(null);
        fetchCompanies();
      }
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this company?')) return;
    
    const { error } = await supabase.from('companies').delete().eq('id', id);
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Company deleted' });
      fetchCompanies();
    }
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!isAuthenticated) {
    return (
      <div style={adminStyles.loginContainer}>
        <div style={adminStyles.loginBox}>
          <div style={adminStyles.loginLogo}>◈</div>
          <h1 style={adminStyles.loginTitle}>FRONTIER LEDGER</h1>
          <p style={adminStyles.loginSubtitle}>Admin Access</p>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={adminStyles.loginInput}
              autoFocus
            />
            <button type="submit" style={adminStyles.loginBtn}>
              ENTER
            </button>
          </form>
          {message && (
            <p style={{ ...adminStyles.message, color: '#dc2626' }}>{message.text}</p>
          )}
          <button onClick={() => navigate('/')} style={adminStyles.backLink}>
            ← Back to site
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.gridBg} />

      <header style={styles.header}>
        <div style={styles.headerTop}>
          <div style={styles.logoMark} onClick={() => navigate('/')}>
            <span style={styles.logoIcon}>◈</span>
          </div>
          <div style={styles.headerText}>
            <h1 style={styles.title}>ADMIN PANEL</h1>
            <p style={styles.subtitle}>Manage Companies</p>
          </div>
          <button onClick={handleLogout} style={adminStyles.logoutBtn}>
            LOGOUT
          </button>
        </div>
      </header>

      {message && (
        <div style={{
          ...adminStyles.toast,
          background: message.type === 'error' ? '#dc2626' : '#6b9b37',
        }}>
          {message.text}
        </div>
      )}

      <div style={adminStyles.content}>
        <div style={adminStyles.toolbar}>
          <span style={adminStyles.toolbarCount}>{companies.length} companies</span>
          <button 
            onClick={() => { setEditingCompany({...emptyCompany}); setIsAddMode(true); }}
            style={adminStyles.addBtn}
          >
            + ADD COMPANY
          </button>
        </div>

        {loading ? (
          <div style={adminStyles.loadingState}>Loading...</div>
        ) : (
          <div style={adminStyles.table}>
            <div style={adminStyles.tableHeader}>
              <span style={{ flex: 2 }}>NAME</span>
              <span style={{ flex: 1 }}>SECTOR</span>
              <span style={{ flex: 1 }}>STATUS</span>
              <span style={{ flex: 1 }}>RAISED</span>
              <span style={{ flex: 1 }}>ACTIONS</span>
            </div>
            {companies.map(company => (
              <div key={company.id} style={adminStyles.tableRow}>
                <span style={{ flex: 2, fontWeight: 600 }}>{company.name}</span>
                <span style={{ flex: 1 }}>
                  <span style={{
                    ...adminStyles.badge,
                    background: SECTORS[company.sector]?.color || '#888',
                  }}>
                    {SECTORS[company.sector]?.label || company.sector}
                  </span>
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{
                    ...adminStyles.badge,
                    background: STATUS[company.status]?.color || '#888',
                  }}>
                    {STATUS[company.status]?.label || company.status}
                  </span>
                </span>
                <span style={{ flex: 1 }}>{company.raised}</span>
                <span style={{ flex: 1, display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => { setEditingCompany({...company}); setIsAddMode(false); }}
                    style={adminStyles.editBtn}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(company.id)}
                    style={adminStyles.deleteBtn}
                  >
                    Delete
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingCompany && (
        <div style={adminStyles.modalOverlay} onClick={() => { setEditingCompany(null); setIsAddMode(false); }}>
          <div style={adminStyles.modal} onClick={e => e.stopPropagation()}>
            <button 
              style={adminStyles.closeBtn} 
              onClick={() => { setEditingCompany(null); setIsAddMode(false); }}
            >
              ×
            </button>
            
            <h2 style={adminStyles.modalTitle}>
              {isAddMode ? 'Add Company' : 'Edit Company'}
            </h2>

            <div style={adminStyles.formSection}>
              <h3 style={adminStyles.formSectionTitle}>Basic Info</h3>
              <div style={adminStyles.formRow}>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Company Name *</label>
                  <input
                    style={adminStyles.input}
                    value={editingCompany.name}
                    onChange={e => setEditingCompany({...editingCompany, name: e.target.value})}
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Sector</label>
                  <select
                    style={adminStyles.select}
                    value={editingCompany.sector}
                    onChange={e => setEditingCompany({...editingCompany, sector: e.target.value})}
                  >
                    {Object.entries(SECTORS).map(([k, v]) => (
                      <option key={k} value={k}>{v.icon} {v.label}</option>
                    ))}
                  </select>
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Status</label>
                  <select
                    style={adminStyles.select}
                    value={editingCompany.status}
                    onChange={e => setEditingCompany({...editingCompany, status: e.target.value})}
                  >
                    {Object.entries(STATUS).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={adminStyles.formField}>
                <label style={adminStyles.label}>Tagline</label>
                <input
                  style={adminStyles.input}
                  value={editingCompany.tagline || ''}
                  onChange={e => setEditingCompany({...editingCompany, tagline: e.target.value})}
                  placeholder="One-line description"
                />
              </div>

              <div style={adminStyles.formRow}>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Total Raised</label>
                  <input
                    style={adminStyles.input}
                    value={editingCompany.raised || ''}
                    onChange={e => setEditingCompany({...editingCompany, raised: e.target.value})}
                    placeholder="$50M"
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Stage</label>
                  <input
                    style={adminStyles.input}
                    value={editingCompany.stage || ''}
                    onChange={e => setEditingCompany({...editingCompany, stage: e.target.value})}
                    placeholder="Series B"
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>HQ</label>
                  <input
                    style={adminStyles.input}
                    value={editingCompany.hq || ''}
                    onChange={e => setEditingCompany({...editingCompany, hq: e.target.value})}
                    placeholder="City, State"
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Founded</label>
                  <input
                    style={adminStyles.input}
                    type="number"
                    value={editingCompany.founded || ''}
                    onChange={e => setEditingCompany({...editingCompany, founded: e.target.value})}
                    placeholder="2020"
                  />
                </div>
              </div>
            </div>

            <div style={adminStyles.formSection}>
              <h3 style={adminStyles.formSectionTitle}>Runway Model</h3>
              <div style={adminStyles.formRow}>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Last Round Date</label>
                  <input
                    style={adminStyles.input}
                    type="date"
                    value={editingCompany.lastRoundDate || ''}
                    onChange={e => setEditingCompany({...editingCompany, lastRoundDate: e.target.value})}
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Round Amount ($M)</label>
                  <input
                    style={adminStyles.input}
                    type="number"
                    value={editingCompany.lastRoundAmount || ''}
                    onChange={e => setEditingCompany({...editingCompany, lastRoundAmount: e.target.value})}
                    placeholder="50"
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Est. Headcount</label>
                  <input
                    style={adminStyles.input}
                    type="number"
                    value={editingCompany.estimatedHeadcount || ''}
                    onChange={e => setEditingCompany({...editingCompany, estimatedHeadcount: e.target.value})}
                    placeholder="100"
                  />
                </div>
              </div>
              <div style={adminStyles.formRow}>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>$/Head (Fully Loaded)</label>
                  <input
                    style={adminStyles.input}
                    type="number"
                    value={editingCompany.burnPerHead || ''}
                    onChange={e => setEditingCompany({...editingCompany, burnPerHead: e.target.value})}
                    placeholder="200000"
                  />
                </div>
                <div style={adminStyles.formField}>
                  <label style={adminStyles.label}>Non-Headcount Burn ($M/yr)</label>
                  <input
                    style={adminStyles.input}
                    type="number"
                    value={editingCompany.nonHeadcountBurn || ''}
                    onChange={e => setEditingCompany({...editingCompany, nonHeadcountBurn: e.target.value})}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div style={adminStyles.formSection}>
              <h3 style={adminStyles.formSectionTitle}>Strategic Brief</h3>
              <textarea
                style={adminStyles.textarea}
                value={editingCompany.cfoNotes || ''}
                onChange={e => setEditingCompany({...editingCompany, cfoNotes: e.target.value})}
                placeholder={`**Capital Structure Thesis:**
Your analysis here

**Key Risks:**
- Risk 1
- Risk 2

**Strategic Finance Opportunities:**
- Opportunity 1`}
              />
            </div>

            <div style={adminStyles.formActions}>
              <button 
                onClick={() => { setEditingCompany(null); setIsAddMode(false); }}
                style={adminStyles.cancelBtn}
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                style={adminStyles.saveBtn}
              >
                {saving ? 'Saving...' : (isAddMode ? 'Add Company' : 'Save Changes')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const adminStyles = {
  loginContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#1e293b',
  },
  loginBox: {
    background: '#fff',
    padding: '48px',
    textAlign: 'center',
    maxWidth: '400px',
    width: '100%',
  },
  loginLogo: {
    fontSize: '2.5rem',
    color: '#c9a227',
    marginBottom: '16px',
  },
  loginTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    letterSpacing: '3px',
    margin: 0,
    color: '#1e293b',
  },
  loginSubtitle: {
    color: '#64748b',
    fontSize: '0.85rem',
    marginBottom: '32px',
  },
  loginInput: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '1rem',
    border: '1px solid #e2e8f0',
    marginBottom: '16px',
    textAlign: 'center',
    letterSpacing: '2px',
  },
  loginBtn: {
    width: '100%',
    padding: '14px',
    background: '#1e293b',
    color: '#fff',
    border: 'none',
    fontSize: '0.9rem',
    fontWeight: 600,
    letterSpacing: '2px',
    cursor: 'pointer',
  },
  backLink: {
    display: 'block',
    marginTop: '24px',
    color: '#94a3b8',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  message: {
    marginTop: '16px',
    fontSize: '0.85rem',
  },
  logoutBtn: {
    padding: '8px 16px',
    background: 'transparent',
    border: '1px solid #475569',
    color: '#94a3b8',
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '1px',
    cursor: 'pointer',
  },
  toast: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '12px 24px',
    color: '#fff',
    fontSize: '0.85rem',
    fontWeight: 500,
    zIndex: 1001,
  },
  content: {
    padding: '32px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  toolbarCount: {
    color: '#64748b',
    fontSize: '0.9rem',
  },
  addBtn: {
    padding: '10px 20px',
    background: '#1e293b',
    color: '#fff',
    border: 'none',
    fontSize: '0.85rem',
    fontWeight: 600,
    letterSpacing: '1px',
    cursor: 'pointer',
  },
  loadingState: {
    textAlign: 'center',
    padding: '48px',
    color: '#64748b',
  },
  table: {
    background: '#fff',
    border: '1px solid #e2e8f0',
  },
  tableHeader: {
    display: 'flex',
    padding: '12px 16px',
    background: '#f8f9fa',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: '1px',
  },
  tableRow: {
    display: 'flex',
    padding: '16px',
    borderBottom: '1px solid #f1f5f9',
    alignItems: 'center',
    fontSize: '0.9rem',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 8px',
    fontSize: '0.65rem',
    fontWeight: 600,
    color: '#fff',
    letterSpacing: '0.5px',
  },
  editBtn: {
    padding: '6px 12px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    color: '#64748b',
    fontSize: '0.75rem',
    cursor: 'pointer',
  },
  deleteBtn: {
    padding: '6px 12px',
    background: '#fff',
    border: '1px solid #fecaca',
    color: '#dc2626',
    fontSize: '0.75rem',
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(15, 23, 42, 0.8)',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '40px 20px',
    overflowY: 'auto',
  },
  modal: {
    background: '#fff',
    maxWidth: '800px',
    width: '100%',
    position: 'relative',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    padding: '32px',
  },
  closeBtn: {
    position: 'absolute',
    top: '16px',
    right: '20px',
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    fontSize: '2rem',
    cursor: 'pointer',
    fontWeight: 300,
    lineHeight: 1,
  },
  modalTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    marginBottom: '24px',
    color: '#1e293b',
  },
  formSection: {
    marginBottom: '24px',
    paddingBottom: '24px',
    borderBottom: '1px solid #f1f5f9',
  },
  formSectionTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: '1px',
    marginBottom: '16px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
    marginBottom: '16px',
  },
  formField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#475569',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '10px 12px',
    fontSize: '0.9rem',
    border: '1px solid #e2e8f0',
    background: '#fff',
  },
  select: {
    padding: '10px 12px',
    fontSize: '0.9rem',
    border: '1px solid #e2e8f0',
    background: '#fff',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    fontSize: '0.9rem',
    border: '1px solid #e2e8f0',
    background: '#fff',
    minHeight: '200px',
    fontFamily: "'IBM Plex Mono', monospace",
    lineHeight: 1.6,
    resize: 'vertical',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '24px',
  },
  cancelBtn: {
    padding: '12px 24px',
    background: '#fff',
    border: '1px solid #e2e8f0',
    color: '#64748b',
    fontSize: '0.9rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  saveBtn: {
    padding: '12px 32px',
    background: '#1e293b',
    border: 'none',
    color: '#fff',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
