import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, dbToApp } from '../lib/supabase';
import { SECTORS, STATUS } from '../lib/constants';
import CompanyCard from '../components/CompanyCard';
import CompanyModal from '../components/CompanyModal';

export default function Home() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [localOverrides, setLocalOverrides] = useState({});

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('added_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching companies:', error);
    } else {
      setCompanies(data.map(dbToApp));
    }
    setLoading(false);
  };

  const filteredCompanies = companies.filter(c => {
    const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.tagline?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = selectedSector === 'all' || c.sector === selectedSector;
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
    return matchesSearch && matchesSector && matchesStatus;
  });

  const stats = {
    total: companies.length,
    totalRaised: companies.reduce((acc, c) => {
      const num = parseFloat(c.raised?.replace(/[^0-9.]/g, '')) || 0;
      const multiplier = c.raised?.includes('B') ? 1000 : 1;
      return acc + (num * multiplier);
    }, 0),
    active: companies.filter(c => c.status === 'in-talks' || c.status === 'outreach').length,
  };

  const handleOverrideChange = (companyId, field, value) => {
    if (field === '__reset__') {
      setLocalOverrides(prev => {
        const next = { ...prev };
        delete next[companyId];
        return next;
      });
    } else {
      setLocalOverrides(prev => ({
        ...prev,
        [companyId]: { ...prev[companyId], [field]: value }
      }));
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <span style={styles.loadingIcon}>◈</span>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.gridBg} />
      
      <header style={styles.header}>
        <div style={styles.headerTop}>
          <div style={styles.logoMark}><span style={styles.logoIcon}>◈</span></div>
          <div style={styles.headerText}>
            <h1 style={styles.title}>FRONTIER LEDGER</h1>
            <p style={styles.subtitle}>Strategic Finance Intelligence</p>
          </div>
          <div style={styles.headerStats}>
            <div style={styles.headerStat}>
              <span style={styles.headerStatNum}>{stats.total}</span>
              <span style={styles.headerStatLabel}>Tracked</span>
            </div>
            <div style={styles.headerStatDivider} />
            <div style={styles.headerStat}>
              <span style={styles.headerStatNum}>${stats.totalRaised >= 1000 ? (stats.totalRaised/1000).toFixed(1) + 'B' : stats.totalRaised.toFixed(0) + 'M'}</span>
              <span style={styles.headerStatLabel}>Capital</span>
            </div>
            <div style={styles.headerStatDivider} />
            <div style={styles.headerStat}>
              <span style={{...styles.headerStatNum, color: '#6b9b37'}}>{stats.active}</span>
              <span style={styles.headerStatLabel}>Active</span>
            </div>
          </div>
        </div>
      </header>

      <div style={styles.controlBar}>
        <input
          type="text"
          placeholder="Search companies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        
        <div style={styles.filterSection}>
          <span style={styles.filterLabel}>SECTOR</span>
          <div style={styles.filterGroup}>
            <button
              onClick={() => setSelectedSector('all')}
              style={{ ...styles.filterChip, ...(selectedSector === 'all' ? styles.filterChipActive : {}) }}
            >
              ALL
            </button>
            {Object.entries(SECTORS).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setSelectedSector(key)}
                style={{
                  ...styles.filterChip,
                  ...(selectedSector === key ? { ...styles.filterChipActive, borderColor: val.color, color: val.color } : {}),
                }}
              >
                <span>{val.icon}</span> {val.label}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.filterSection}>
          <span style={styles.filterLabel}>STATUS</span>
          <div style={styles.filterGroup}>
            {['all', ...Object.keys(STATUS)].map(status => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                style={{
                  ...styles.statusChip,
                  ...(selectedStatus === status ? {
                    backgroundColor: status === 'all' ? '#1e293b' : STATUS[status]?.color,
                    color: '#fff',
                    borderColor: status === 'all' ? '#1e293b' : STATUS[status]?.color,
                  } : {}),
                }}
              >
                {status === 'all' ? 'ALL' : STATUS[status].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.grid}>
        {filteredCompanies.map((company, index) => (
          <CompanyCard
            key={company.id}
            company={company}
            index={index}
            onClick={() => setSelectedCompany(company)}
          />
        ))}
      </div>

      {filteredCompanies.length === 0 && (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>◇</span>
          <p>{companies.length === 0 ? 'No companies yet. Add some in the admin panel.' : 'No companies match current filters'}</p>
        </div>
      )}

      {selectedCompany && (
        <CompanyModal
          company={selectedCompany}
          onClose={() => setSelectedCompany(null)}
          localOverrides={localOverrides[selectedCompany.id]}
          onOverrideChange={(field, value) => handleOverrideChange(selectedCompany.id, field, value)}
        />
      )}

      <footer style={styles.footer}>
        <p>Built by <a href="https://williamhwang.me" target="_blank" rel="noopener noreferrer" style={styles.footerLink}>William Wang</a></p>
        <p style={styles.footerNote}>Runway calculations are estimates. Play with the numbers in each company modal.</p>
        <Link to="/admin" style={styles.adminLink}>Admin</Link>
      </footer>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f8f9fa', color: '#1e293b', fontFamily: "'IBM Plex Sans', -apple-system, sans-serif", position: 'relative' },
  gridBg: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'linear-gradient(rgba(30, 41, 59, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 41, 59, 0.03) 1px, transparent 1px)', backgroundSize: '32px 32px', pointerEvents: 'none' },
  loading: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#1e293b', color: '#fff' },
  loadingIcon: { fontSize: '2.5rem', color: '#c9a227', marginBottom: '16px', animation: 'pulse 1.5s infinite' },
  header: { background: '#1e293b', borderBottom: '3px solid #c9a227', position: 'relative' },
  headerTop: { display: 'flex', alignItems: 'center', padding: '20px 32px', gap: '24px', flexWrap: 'wrap' },
  logoMark: { width: '48px', height: '48px', background: '#c9a227', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoIcon: { color: '#1e293b', fontSize: '1.5rem', fontWeight: 700 },
  headerText: { flex: 1 },
  title: { fontSize: '1.5rem', fontWeight: 600, margin: 0, color: '#fff', letterSpacing: '3px' },
  subtitle: { fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 0', letterSpacing: '1px' },
  headerStats: { display: 'flex', gap: '24px', alignItems: 'center' },
  headerStat: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
  headerStatNum: { fontSize: '1.4rem', fontWeight: 600, color: '#fff' },
  headerStatLabel: { fontSize: '0.65rem', color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase' },
  headerStatDivider: { width: '1px', height: '32px', background: '#334155' },
  controlBar: { padding: '20px 32px', background: '#fff', borderBottom: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' },
  searchInput: { padding: '12px 16px', fontSize: '0.9rem', background: '#f8f9fa', border: '1px solid #e2e8f0', color: '#1e293b', fontFamily: 'inherit', outline: 'none', maxWidth: '400px' },
  filterSection: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  filterLabel: { fontSize: '0.65rem', fontWeight: 600, color: '#64748b', letterSpacing: '1px', minWidth: '50px' },
  filterGroup: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  filterChip: { padding: '6px 12px', fontSize: '0.7rem', background: 'transparent', border: '1px solid #e2e8f0', color: '#64748b', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s' },
  filterChipActive: { background: '#1e293b', borderColor: '#1e293b', color: '#fff' },
  statusChip: { padding: '5px 10px', fontSize: '0.65rem', background: 'transparent', border: '1px solid #e2e8f0', color: '#64748b', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, letterSpacing: '0.5px', transition: 'all 0.15s' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '24px', padding: '32px', maxWidth: '1400px', margin: '0 auto' },
  emptyState: { textAlign: 'center', padding: '80px 24px', color: '#94a3b8' },
  emptyIcon: { fontSize: '2rem', display: 'block', marginBottom: '12px' },
  footer: { textAlign: 'center', padding: '32px', borderTop: '1px solid #e2e8f0', background: '#fff', color: '#94a3b8', fontSize: '0.85rem' },
  footerLink: { color: '#c9a227', textDecoration: 'none' },
  footerNote: { fontSize: '0.75rem', marginTop: '8px', color: '#cbd5e1' },
  adminLink: { display: 'inline-block', marginTop: '12px', fontSize: '0.7rem', color: '#cbd5e1', textDecoration: 'none', letterSpacing: '1px' },
};
