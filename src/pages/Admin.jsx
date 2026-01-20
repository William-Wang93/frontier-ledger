import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, dbToApp, appToDb } from '../lib/supabase';
import { SECTORS, STATUS } from '../lib/constants';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin';

const emptyCompany = {
  name: '', sector: 'defense', status: 'watching', raised: '', stage: '', hq: '',
  founded: '', tagline: '', lastRoundDate: '', lastRoundAmount: '',
  estimatedHeadcount: '', burnPerHead: 200000, nonHeadcountBurn: 0, cfoNotes: '', addedAt: ''
};

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCompany, setEditingCompany] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('admin_auth');
    if (saved === 'true') setAuthenticated(true);
  }, []);

  useEffect(() => {
    if (authenticated) fetchCompanies();
  }, [authenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      sessionStorage.setItem('admin_auth', 'true');
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    sessionStorage.removeItem('admin_auth');
  };

  const fetchCompanies = async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('added_at', { ascending: false });
    
    if (!error) setCompanies(data.map(dbToApp));
    setLoading(false);
  };

  const handleNew = () => {
    setEditingCompany({ ...emptyCompany, addedAt: new Date().toISOString().split('T')[0] });
    setIsNew(true);
  };

  const handleEdit = (company) => {
    setEditingCompany({ ...company });
    setIsNew(false);
  };

  const handleCancel = () => {
    setEditingCompany(null);
    setIsNew(false);
  };

  const handleSave = async () => {
    if (!editingCompany.name || !editingCompany.sector || !editingCompany.status) {
      alert('Name, sector, and status are required');
      return;
    }

    setSaving(true);
    const dbData = appToDb(editingCompany);

    if (isNew) {
      const { error } = await supabase.from('companies').insert([dbData]);
      if (error) {
        alert('Error creating company: ' + error.message);
      }
    } else {
      const { error } = await supabase
        .from('companies')
        .update(dbData)
        .eq('id', editingCompany.id);
      if (error) {
        alert('Error updating company: ' + error.message);
      }
    }

    setSaving(false);
    setEditingCompany(null);
    setIsNew(false);
    fetchCompanies();
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this company?')) return;
    
    const { error } = await supabase.from('companies').delete().eq('id', id);
    if (error) {
      alert('Error deleting company: ' + error.message);
    } else {
      fetchCompanies();
    }
  };

  const updateField = (field, value) => {
    setEditingCompany(prev => ({ ...prev, [field]: value }));
  };

  if (!authenticated) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginBox}>
          <div style={styles.loginLogo}>◈</div>
          <h1 style={styles.loginTitle}>ADMIN ACCESS</h1>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.loginInput}
              autoFocus
            />
            {error && <p style={styles.loginError}>{error}</p>}
            <button type="submit" style={styles.loginBtn}>Enter</button>
          </form>
          <Link to="/" style={styles.backLink}>← Back to Ledger</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.logo}>◈</span>
          <h1 style={styles.title}>ADMIN PANEL</h1>
        </div>
        <div style={styles.headerRight}>
          <Link to="/" style={styles.viewSiteBtn}>View Site</Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.toolbar}>
          <h2 style={styles.sectionTitle}>Companies ({companies.length})</h2>
          <button onClick={handleNew} style={styles.addBtn}>+ Add Company</button>
        </div>

        {loading ? (
          <p style={styles.loadingText}>Loading...</p>
        ) : (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span style={styles.colName}>Name</span>
              <span style={styles.colSector}>Sector</span>
              <span style={styles.colStatus}>Status</span>
              <span style={styles.colRaised}>Raised</span>
              <span style={styles.colActions}>Actions</span>
            </div>
            {companies.map(company => (
              <div key={company.id} style={styles.tableRow}>
                <span style={styles.colName}>{company.name}</span>
                <span style={styles.colSector}>
                  <span style={{ ...styles.sectorBadge, backgroundColor: SECTORS[company.sector]?.color }}>
                    {SECTORS[company.sector]?.icon} {SECTORS[company.sector]?.label}
                  </span>
                </span>
                <span style={styles.colStatus}>
                  <span style={{ ...styles.statusBadge, backgroundColor: STATUS[company.status]?.color }}>
                    {STATUS[company.status]?.label}
                  </span>
                </span>
                <span style={styles.colRaised}>{company.raised || '—'}</span>
                <span style={styles.colActions}>
                  <button onClick={() => handleEdit(company)} style={styles.editBtn}>Edit</button>
                  <button onClick={() => handleDelete(company.id)} style={styles.deleteBtn}>Delete</button>
                </span>
              </div>
            ))}
            {companies.length === 0 && (
              <div style={styles.emptyRow}>No companies yet. Click "Add Company" to create one.</div>
            )}
          </div>
        )}
      </main>

      {editingCompany && (
        <div style={styles.modalOverlay} onClick={handleCancel}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>{isNew ? 'Add Company' : 'Edit Company'}</h2>
            
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Name *</label>
                <input
                  style={styles.input}
                  value={editingCompany.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Sector *</label>
                <select
                  style={styles.select}
                  value={editingCompany.sector}
                  onChange={(e) => updateField('sector', e.target.value)}
                >
                  {Object.entries(SECTORS).map(([k, v]) => (
                    <option key={k} value={k}>{v.icon} {v.label}</option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Status *</label>
                <select
                  style={styles.select}
                  value={editingCompany.status}
                  onChange={(e) => updateField('status', e.target.value)}
                >
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Total Raised</label>
                <input
                  style={styles.input}
                  placeholder="$50M"
                  value={editingCompany.raised}
                  onChange={(e) => updateField('raised', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Stage</label>
                <input
                  style={styles.input}
                  placeholder="Series B"
                  value={editingCompany.stage}
                  onChange={(e) => updateField('stage', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>HQ</label>
                <input
                  style={styles.input}
                  placeholder="City, State"
                  value={editingCompany.hq}
                  onChange={(e) => updateField('hq', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Founded</label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="2020"
                  value={editingCompany.founded}
                  onChange={(e) => updateField('founded', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Added Date</label>
                <input
                  style={styles.input}
                  type="date"
                  value={editingCompany.addedAt}
                  onChange={(e) => updateField('addedAt', e.target.value)}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Tagline</label>
              <input
                style={styles.input}
                placeholder="One-line description"
                value={editingCompany.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
              />
            </div>

            <div style={styles.sectionHeader}>Runway Model Inputs</div>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Last Round Date</label>
                <input
                  style={styles.input}
                  type="date"
                  value={editingCompany.lastRoundDate}
                  onChange={(e) => updateField('lastRoundDate', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Last Round Amount ($M)</label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="50"
                  value={editingCompany.lastRoundAmount}
                  onChange={(e) => updateField('lastRoundAmount', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Est. Headcount</label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="100"
                  value={editingCompany.estimatedHeadcount}
                  onChange={(e) => updateField('estimatedHeadcount', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>$/Head (Fully Loaded)</label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="200000"
                  value={editingCompany.burnPerHead}
                  onChange={(e) => updateField('burnPerHead', e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Non-HC Burn ($M/yr)</label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="0"
                  value={editingCompany.nonHeadcountBurn}
                  onChange={(e) => updateField('nonHeadcountBurn', e.target.value)}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Strategic Brief / CFO Notes</label>
              <textarea
                style={styles.textarea}
                placeholder={`**Capital Structure Thesis:**
Your analysis here

**Key Risks:**
- Risk 1
- Risk 2

**Strategic Finance Opportunities:**
- Opportunity 1`}
                value={editingCompany.cfoNotes}
                onChange={(e) => updateField('cfoNotes', e.target.value)}
              />
            </div>

            <div style={styles.modalActions}>
              <button onClick={handleCancel} style={styles.cancelBtn}>Cancel</button>
              <button onClick={handleSave} style={styles.saveBtn} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  // Login
  loginContainer: { minHeight: '100vh', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  loginBox: { background: '#fff', padding: '48px', maxWidth: '360px', width: '100%', textAlign: 'center' },
  loginLogo: { fontSize: '2.5rem', color: '#c9a227', marginBottom: '16px' },
  loginTitle: { fontSize: '1rem', fontWeight: 600, letterSpacing: '3px', color: '#1e293b', marginBottom: '32px' },
  loginInput: { width: '100%', padding: '12px 16px', fontSize: '1rem', border: '1px solid #e2e8f0', marginBottom: '16px', fontFamily: 'inherit', boxSizing: 'border-box' },
  loginError: { color: '#dc2626', fontSize: '0.85rem', marginBottom: '16px' },
  loginBtn: { width: '100%', padding: '12px', background: '#1e293b', color: '#fff', border: 'none', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', letterSpacing: '1px' },
  backLink: { display: 'inline-block', marginTop: '24px', color: '#94a3b8', textDecoration: 'none', fontSize: '0.85rem' },

  // Main layout
  container: { minHeight: '100vh', background: '#f8f9fa', fontFamily: "'IBM Plex Sans', -apple-system, sans-serif" },
  header: { background: '#1e293b', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '16px' },
  logo: { color: '#c9a227', fontSize: '1.5rem' },
  title: { color: '#fff', fontSize: '1rem', fontWeight: 600, letterSpacing: '2px', margin: 0 },
  headerRight: { display: 'flex', gap: '12px' },
  viewSiteBtn: { padding: '8px 16px', background: 'transparent', border: '1px solid #475569', color: '#94a3b8', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 500 },
  logoutBtn: { padding: '8px 16px', background: 'transparent', border: '1px solid #475569', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'inherit' },

  main: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', margin: 0 },
  addBtn: { padding: '10px 20px', background: '#1e293b', color: '#fff', border: 'none', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
  loadingText: { color: '#94a3b8', textAlign: 'center', padding: '48px' },

  // Table
  table: { background: '#fff', border: '1px solid #e2e8f0' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', padding: '12px 16px', background: '#f8f9fa', borderBottom: '1px solid #e2e8f0', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.5px' },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', padding: '16px', borderBottom: '1px solid #f1f5f9', alignItems: 'center', fontSize: '0.9rem' },
  colName: { fontWeight: 500, color: '#1e293b' },
  colSector: {},
  colStatus: {},
  colRaised: { color: '#64748b' },
  colActions: { display: 'flex', gap: '8px' },
  sectorBadge: { display: 'inline-block', padding: '4px 8px', fontSize: '0.65rem', fontWeight: 600, color: '#fff', letterSpacing: '0.5px' },
  statusBadge: { display: 'inline-block', padding: '4px 8px', fontSize: '0.65rem', fontWeight: 600, color: '#fff', letterSpacing: '0.5px' },
  editBtn: { padding: '6px 12px', background: '#fff', border: '1px solid #e2e8f0', color: '#1e293b', cursor: 'pointer', fontSize: '0.75rem', fontFamily: 'inherit' },
  deleteBtn: { padding: '6px 12px', background: '#fff', border: '1px solid #fecaca', color: '#dc2626', cursor: 'pointer', fontSize: '0.75rem', fontFamily: 'inherit' },
  emptyRow: { padding: '48px', textAlign: 'center', color: '#94a3b8' },

  // Modal
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1000, padding: '40px 20px', overflowY: 'auto' },
  modal: { background: '#fff', maxWidth: '700px', width: '100%', padding: '32px', position: 'relative' },
  modalTitle: { fontSize: '1.2rem', fontWeight: 600, color: '#1e293b', marginBottom: '24px', margin: '0 0 24px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '16px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' },
  label: { fontSize: '0.7rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.5px', textTransform: 'uppercase' },
  input: { padding: '10px 12px', fontSize: '0.9rem', border: '1px solid #e2e8f0', color: '#1e293b', fontFamily: 'inherit', background: '#f8f9fa' },
  select: { padding: '10px 12px', fontSize: '0.9rem', border: '1px solid #e2e8f0', color: '#1e293b', fontFamily: 'inherit', background: '#f8f9fa' },
  textarea: { padding: '12px', fontSize: '0.9rem', border: '1px solid #e2e8f0', color: '#1e293b', fontFamily: "'IBM Plex Mono', monospace", background: '#f8f9fa', minHeight: '200px', resize: 'vertical', lineHeight: 1.5 },
  sectionHeader: { fontSize: '0.75rem', fontWeight: 600, color: '#1e293b', letterSpacing: '1px', marginTop: '24px', marginBottom: '16px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0' },
  modalActions: { display: 'flex', gap: '12px', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #e2e8f0' },
  cancelBtn: { flex: 1, padding: '12px', background: '#fff', border: '1px solid #e2e8f0', color: '#64748b', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500, fontFamily: 'inherit' },
  saveBtn: { flex: 2, padding: '12px', background: '#1e293b', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600, fontFamily: 'inherit' },
};
