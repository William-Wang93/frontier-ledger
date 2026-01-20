import React, { useState, useEffect } from 'react';
import masterCompanies from './data/companies.json';

const SECTORS = {
  'defense': { icon: '◆', label: 'DEFENSE', color: '#c9a227' },
  'space': { icon: '●', label: 'SPACE', color: '#4a90a4' },
  'biotech': { icon: '▲', label: 'BIOTECH', color: '#6b9b37' },
  'energy': { icon: '■', label: 'ENERGY', color: '#d4763a' },
  'charter-cities': { icon: '⬡', label: 'NEW CITIES', color: '#8b5aa3' },
  'fintech': { icon: '◇', label: 'FINTECH', color: '#5a8bb0' },
  'hardware': { icon: '▣', label: 'HARDWARE', color: '#7a7a7a' },
};

const STATUS = {
  'watching': { label: 'MONITORING', color: '#6b7280' },
  'researching': { label: 'DILIGENCE', color: '#c9a227' },
  'outreach': { label: 'OUTREACH', color: '#4a90a4' },
  'in-talks': { label: 'ENGAGED', color: '#6b9b37' },
  'passed': { label: 'ARCHIVED', color: '#9ca3af' },
};

// Runway Calculator Component
const RunwayChart = ({ company, localOverrides, onOverrideChange }) => {
  // Use local overrides if they exist, otherwise use master data
  const getData = (field) => {
    if (localOverrides && localOverrides[field] !== undefined) {
      return localOverrides[field];
    }
    return company[field];
  };

  const lastRoundDate = getData('lastRoundDate');
  const lastRoundAmount = getData('lastRoundAmount');
  const estimatedHeadcount = getData('estimatedHeadcount');
  const burnPerHead = getData('burnPerHead') || 200000;
  const nonHeadcountBurn = getData('nonHeadcountBurn') || 0;

  if (!lastRoundDate || !lastRoundAmount || !estimatedHeadcount) {
    return (
      <div style={runwayStyles.noData}>
        <span style={runwayStyles.noDataIcon}>◇</span>
        <span>Funding data not available</span>
      </div>
    );
  }

  const lastRound = new Date(lastRoundDate);
  const now = new Date();
  const monthsSinceRaise = Math.floor((now - lastRound) / (1000 * 60 * 60 * 24 * 30));
  
  const headcountBurnAnnual = (estimatedHeadcount * burnPerHead) / 1000000;
  const annualBurn = headcountBurnAnnual + nonHeadcountBurn;
  const monthlyBurn = annualBurn / 12;
  
  const cashRemaining = lastRoundAmount - (monthsSinceRaise * monthlyBurn);
  const runwayRemaining = Math.max(0, cashRemaining / monthlyBurn);
  const totalRunway = lastRoundAmount / monthlyBurn;
  
  const monthlyBurnLow = monthlyBurn * 0.75;
  const monthlyBurnHigh = monthlyBurn * 1.25;
  const runwayLow = Math.max(0, (lastRoundAmount - (monthsSinceRaise * monthlyBurnLow)) / monthlyBurnLow);
  const runwayHigh = Math.max(0, (lastRoundAmount - (monthsSinceRaise * monthlyBurnHigh)) / monthlyBurnHigh);
  
  const inRaiseWindow = runwayRemaining <= 12;
  const percentUsed = Math.min(100, (monthsSinceRaise / totalRunway) * 100);

  const hasOverrides = localOverrides && Object.keys(localOverrides).length > 0;

  return (
    <div style={runwayStyles.container}>
      <div style={runwayStyles.header}>
        <div>
          <span style={runwayStyles.title}>RUNWAY MODEL</span>
          {hasOverrides && <span style={runwayStyles.playgroundBadge}>PLAYGROUND MODE</span>}
        </div>
        <span style={runwayStyles.subtitle}>Estimated • ±25% confidence band</span>
      </div>
      
      {/* Editable Inputs */}
      <div style={runwayStyles.inputsRow}>
        <div style={runwayStyles.inputGroup}>
          <label style={runwayStyles.inputLabel}>Headcount</label>
          <input
            type="number"
            style={runwayStyles.input}
            value={estimatedHeadcount}
            onChange={(e) => onOverrideChange('estimatedHeadcount', parseInt(e.target.value) || 0)}
          />
        </div>
        <div style={runwayStyles.inputGroup}>
          <label style={runwayStyles.inputLabel}>$/Head</label>
          <input
            type="number"
            style={runwayStyles.input}
            value={burnPerHead}
            onChange={(e) => onOverrideChange('burnPerHead', parseInt(e.target.value) || 0)}
          />
        </div>
        <div style={runwayStyles.inputGroup}>
          <label style={runwayStyles.inputLabel}>Non-HC Burn ($M/yr)</label>
          <input
            type="number"
            style={runwayStyles.input}
            value={nonHeadcountBurn}
            onChange={(e) => onOverrideChange('nonHeadcountBurn', parseFloat(e.target.value) || 0)}
          />
        </div>
        {hasOverrides && (
          <button 
            style={runwayStyles.resetBtn}
            onClick={() => onOverrideChange('__reset__', null)}
          >
            Reset
          </button>
        )}
      </div>

      {/* Key Metrics Row */}
      <div style={runwayStyles.metricsRow}>
        <div style={runwayStyles.metricBox}>
          <span style={runwayStyles.metricValue}>{monthsSinceRaise}</span>
          <span style={runwayStyles.metricLabel}>MO. SINCE RAISE</span>
        </div>
        <div style={runwayStyles.metricBox}>
          <span style={runwayStyles.metricValue}>${monthlyBurn.toFixed(1)}M</span>
          <span style={runwayStyles.metricLabel}>EST. MONTHLY BURN</span>
        </div>
        <div style={runwayStyles.metricBox}>
          <span style={{
            ...runwayStyles.metricValue,
            color: runwayRemaining < 12 ? '#dc2626' : runwayRemaining < 18 ? '#c9a227' : '#6b9b37'
          }}>
            {runwayRemaining.toFixed(0)}
          </span>
          <span style={runwayStyles.metricLabel}>MO. REMAINING</span>
        </div>
        <div style={runwayStyles.metricBox}>
          <span style={runwayStyles.metricValue}>${Math.max(0, cashRemaining).toFixed(0)}M</span>
          <span style={runwayStyles.metricLabel}>EST. CASH LEFT</span>
        </div>
      </div>

      {/* Runway Bar */}
      <div style={runwayStyles.barContainer}>
        <div style={runwayStyles.barLabel}>
          <span>Raised: ${lastRoundAmount}M</span>
          <span style={{ color: inRaiseWindow ? '#c9a227' : '#64748b' }}>
            {inRaiseWindow ? '⚠ RAISE WINDOW' : `~${Math.round(runwayRemaining)} mo. left`}
          </span>
        </div>
        <div style={runwayStyles.barTrack}>
          <div style={{
            ...runwayStyles.barFill,
            width: `${percentUsed}%`,
            backgroundColor: percentUsed > 75 ? '#dc2626' : percentUsed > 50 ? '#c9a227' : '#6b9b37',
          }} />
          <div style={{
            ...runwayStyles.barMarker,
            left: `${Math.min(95, percentUsed)}%`,
          }}>
            <span style={runwayStyles.barMarkerLabel}>NOW</span>
          </div>
        </div>
        <div style={runwayStyles.barLegend}>
          <span>{new Date(lastRoundDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
          <span style={{ color: '#94a3b8' }}>
            Est. zero: {new Date(now.getTime() + runwayRemaining * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Scenario Table */}
      <div style={runwayStyles.scenarios}>
        <div style={runwayStyles.scenarioHeader}>
          <span>SCENARIO</span>
          <span>BURN/MO</span>
          <span>RUNWAY</span>
        </div>
        <div style={runwayStyles.scenarioRow}>
          <span style={runwayStyles.scenarioLabel}>Conservative</span>
          <span>${monthlyBurnLow.toFixed(1)}M</span>
          <span style={{ color: '#6b9b37' }}>{runwayLow.toFixed(0)} mo.</span>
        </div>
        <div style={{...runwayStyles.scenarioRow, background: '#f8f9fa'}}>
          <span style={runwayStyles.scenarioLabel}>Base Case</span>
          <span>${monthlyBurn.toFixed(1)}M</span>
          <span style={{ fontWeight: 600 }}>{runwayRemaining.toFixed(0)} mo.</span>
        </div>
        <div style={runwayStyles.scenarioRow}>
          <span style={runwayStyles.scenarioLabel}>Aggressive</span>
          <span>${monthlyBurnHigh.toFixed(1)}M</span>
          <span style={{ color: runwayHigh < 12 ? '#dc2626' : '#64748b' }}>{runwayHigh.toFixed(0)} mo.</span>
        </div>
      </div>

      {/* Assumptions */}
      <div style={runwayStyles.assumptions}>
        <span style={runwayStyles.assumptionsTitle}>Model:</span>
        <span>
          {estimatedHeadcount} heads × ${(burnPerHead/1000).toFixed(0)}k = ${headcountBurnAnnual.toFixed(1)}M
          {nonHeadcountBurn > 0 && ` + $${nonHeadcountBurn}M capex`}
          {` → $${annualBurn.toFixed(1)}M/year`}
        </span>
      </div>
    </div>
  );
};

const runwayStyles = {
  container: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    marginBottom: '24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid #e2e8f0',
    background: '#f8f9fa',
    flexWrap: 'wrap',
    gap: '8px',
  },
  title: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#1e293b',
    letterSpacing: '1px',
  },
  playgroundBadge: {
    fontSize: '0.6rem',
    fontWeight: 600,
    color: '#fff',
    background: '#8b5aa3',
    padding: '2px 8px',
    marginLeft: '8px',
    letterSpacing: '0.5px',
  },
  subtitle: {
    fontSize: '0.65rem',
    color: '#94a3b8',
  },
  inputsRow: {
    display: 'flex',
    gap: '12px',
    padding: '12px 16px',
    borderBottom: '1px solid #e2e8f0',
    background: '#fefefe',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  inputLabel: {
    fontSize: '0.6rem',
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '6px 10px',
    fontSize: '0.85rem',
    border: '1px solid #e2e8f0',
    background: '#fff',
    width: '100px',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  resetBtn: {
    padding: '6px 12px',
    fontSize: '0.7rem',
    fontWeight: 600,
    background: '#fff',
    border: '1px solid #e2e8f0',
    color: '#64748b',
    cursor: 'pointer',
    letterSpacing: '0.5px',
  },
  metricsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1px',
    background: '#e2e8f0',
  },
  metricBox: {
    padding: '12px',
    background: '#fff',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  metricValue: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#1e293b',
  },
  metricLabel: {
    fontSize: '0.55rem',
    color: '#64748b',
    letterSpacing: '0.5px',
    marginTop: '2px',
  },
  barContainer: {
    padding: '16px',
  },
  barLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.7rem',
    color: '#64748b',
    marginBottom: '8px',
  },
  barTrack: {
    height: '24px',
    background: '#e2e8f0',
    position: 'relative',
    overflow: 'visible',
  },
  barFill: {
    height: '100%',
    transition: 'width 0.5s ease',
  },
  barMarker: {
    position: 'absolute',
    top: '-8px',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  barMarkerLabel: {
    fontSize: '0.6rem',
    fontWeight: 600,
    color: '#1e293b',
    background: '#fff',
    padding: '2px 6px',
    border: '1px solid #1e293b',
  },
  barLegend: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.65rem',
    color: '#64748b',
    marginTop: '8px',
  },
  scenarios: {
    borderTop: '1px solid #e2e8f0',
  },
  scenarioHeader: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    padding: '8px 16px',
    fontSize: '0.6rem',
    fontWeight: 600,
    color: '#94a3b8',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #e2e8f0',
  },
  scenarioRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    padding: '10px 16px',
    fontSize: '0.8rem',
    color: '#475569',
    borderBottom: '1px solid #f1f5f9',
  },
  scenarioLabel: {
    fontWeight: 500,
  },
  assumptions: {
    padding: '12px 16px',
    fontSize: '0.7rem',
    color: '#94a3b8',
    background: '#f8f9fa',
    borderTop: '1px solid #e2e8f0',
  },
  assumptionsTitle: {
    fontWeight: 600,
    marginRight: '8px',
  },
  noData: {
    padding: '32px',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    background: '#f8f9fa',
    border: '1px dashed #e2e8f0',
    marginBottom: '24px',
  },
  noDataIcon: {
    fontSize: '1.5rem',
  },
};

export default function App() {
  const [companies] = useState(masterCompanies);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [localOverrides, setLocalOverrides] = useState({});

  const filteredCompanies = companies.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = selectedSector === 'all' || c.sector === selectedSector;
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
    return matchesSearch && matchesSector && matchesStatus;
  });

  const stats = {
    total: companies.length,
    totalRaised: companies.reduce((acc, c) => {
      const num = parseFloat(c.raised.replace(/[^0-9.]/g, '')) || 0;
      const multiplier = c.raised.includes('B') ? 1000 : 1;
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
        [companyId]: {
          ...prev[companyId],
          [field]: value,
        }
      }));
    }
  };

  const formatNotes = (notes) => {
    return notes.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <h4 key={i} style={styles.noteHeading}>{line.replace(/\*\*/g, '')}</h4>;
      }
      if (line.startsWith('- ')) {
        return <li key={i} style={styles.noteBullet}>{line.substring(2)}</li>;
      }
      return line ? <p key={i} style={styles.notePara}>{line}</p> : null;
    });
  };

  return (
    <div style={styles.container}>
      {/* Blueprint grid background */}
      <div style={styles.gridBg} />
      
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerTop}>
          <div style={styles.logoMark}>
            <span style={styles.logoIcon}>◈</span>
          </div>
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
              <span style={styles.headerStatNum}>${stats.totalRaised >= 1000 ? (stats.totalRaised/1000).toFixed(1) + 'B' : stats.totalRaised + 'M'}</span>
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

      {/* Search & Filters */}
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
              style={{
                ...styles.filterChip,
                ...(selectedSector === 'all' ? styles.filterChipActive : {}),
              }}
            >
              ALL
            </button>
            {Object.entries(SECTORS).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setSelectedSector(key)}
                style={{
                  ...styles.filterChip,
                  ...(selectedSector === key ? { 
                    ...styles.filterChipActive,
                    borderColor: val.color,
                    color: val.color,
                  } : {}),
                }}
              >
                <span style={styles.filterIcon}>{val.icon}</span>
                {val.label}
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

      {/* Company Grid */}
      <div style={styles.grid}>
        {filteredCompanies.map((company, index) => (
          <div
            key={company.id}
            onClick={() => setSelectedCompany(company)}
            style={{
              ...styles.card,
              animationDelay: `${index * 0.06}s`,
            }}
          >
            <div style={styles.cardHeader}>
              <div style={{...styles.sectorIndicator, backgroundColor: SECTORS[company.sector]?.color}}>
                <span>{SECTORS[company.sector]?.icon}</span>
              </div>
              <span style={styles.cardSector}>{SECTORS[company.sector]?.label}</span>
              <span style={{
                ...styles.cardStatus,
                color: STATUS[company.status]?.color,
              }}>
                {STATUS[company.status]?.label}
              </span>
            </div>
            
            <h3 style={styles.cardName}>{company.name}</h3>
            <p style={styles.cardTagline}>{company.tagline}</p>
            
            <div style={styles.cardMetrics}>
              <div style={styles.metric}>
                <span style={styles.metricValue}>{company.raised}</span>
                <span style={styles.metricLabel}>Raised</span>
              </div>
              <div style={styles.metricDivider} />
              <div style={styles.metric}>
                <span style={styles.metricValue}>{company.stage}</span>
                <span style={styles.metricLabel}>Stage</span>
              </div>
              <div style={styles.metricDivider} />
              <div style={styles.metric}>
                <span style={styles.metricValue}>{company.founded}</span>
                <span style={styles.metricLabel}>Founded</span>
              </div>
            </div>
            
            <div style={styles.cardFooter}>
              <span style={styles.cardDate}>{company.addedAt}</span>
              <span style={styles.cardAction}>VIEW BRIEF →</span>
            </div>
          </div>
        ))}
      </div>

      {filteredCompanies.length === 0 && (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>◇</span>
          <p>No companies match current filters</p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedCompany && (
        <div style={styles.modalOverlay} onClick={() => setSelectedCompany(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setSelectedCompany(null)}>×</button>
            
            <div style={styles.modalTop}>
              <div style={{
                ...styles.modalSectorBadge,
                backgroundColor: SECTORS[selectedCompany.sector]?.color,
              }}>
                {SECTORS[selectedCompany.sector]?.icon}
              </div>
              <div style={styles.modalTitleBlock}>
                <span style={styles.modalSectorLabel}>{SECTORS[selectedCompany.sector]?.label}</span>
                <h2 style={styles.modalTitle}>{selectedCompany.name}</h2>
                <p style={styles.modalTagline}>{selectedCompany.tagline}</p>
              </div>
              <div style={{
                ...styles.modalStatusBadge,
                backgroundColor: STATUS[selectedCompany.status]?.color,
              }}>
                {STATUS[selectedCompany.status]?.label}
              </div>
            </div>

            <div style={styles.modalMetrics}>
              {[
                { label: 'CAPITAL RAISED', value: selectedCompany.raised },
                { label: 'STAGE', value: selectedCompany.stage },
                { label: 'HEADQUARTERS', value: selectedCompany.hq },
                { label: 'FOUNDED', value: selectedCompany.founded },
              ].map((item, i) => (
                <div key={i} style={styles.modalMetric}>
                  <span style={styles.modalMetricLabel}>{item.label}</span>
                  <span style={styles.modalMetricValue}>{item.value}</span>
                </div>
              ))}
            </div>

            <RunwayChart 
              company={selectedCompany}
              localOverrides={localOverrides[selectedCompany.id]}
              onOverrideChange={(field, value) => handleOverrideChange(selectedCompany.id, field, value)}
            />

            <div style={styles.briefSection}>
              <div style={styles.briefHeader}>
                <span style={styles.briefIcon}>◈</span>
                <span style={styles.briefTitle}>STRATEGIC BRIEF</span>
              </div>
              <div style={styles.briefContent}>
                {formatNotes(selectedCompany.cfoNotes)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={styles.footer}>
        <p>Built by <a href="https://williamhwang.me" target="_blank" rel="noopener noreferrer" style={styles.footerLink}>William Wang</a></p>
        <p style={styles.footerNote}>Runway calculations are estimates based on public data. Play with the numbers above.</p>
      </footer>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f8f9fa',
    color: '#1e293b',
    fontFamily: "'IBM Plex Sans', -apple-system, sans-serif",
    position: 'relative',
  },
  gridBg: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `
      linear-gradient(rgba(30, 41, 59, 0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(30, 41, 59, 0.03) 1px, transparent 1px)
    `,
    backgroundSize: '32px 32px',
    pointerEvents: 'none',
  },
  header: {
    background: '#1e293b',
    borderBottom: '3px solid #c9a227',
    position: 'relative',
  },
  headerTop: {
    display: 'flex',
    alignItems: 'center',
    padding: '20px 32px',
    gap: '24px',
    flexWrap: 'wrap',
  },
  logoMark: {
    width: '48px',
    height: '48px',
    background: '#c9a227',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    color: '#1e293b',
    fontSize: '1.5rem',
    fontWeight: 700,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 600,
    margin: 0,
    color: '#fff',
    letterSpacing: '3px',
  },
  subtitle: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    margin: '4px 0 0',
    letterSpacing: '1px',
  },
  headerStats: {
    display: 'flex',
    gap: '24px',
    alignItems: 'center',
  },
  headerStat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  headerStatNum: {
    fontSize: '1.4rem',
    fontWeight: 600,
    color: '#fff',
  },
  headerStatLabel: {
    fontSize: '0.65rem',
    color: '#64748b',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  headerStatDivider: {
    width: '1px',
    height: '32px',
    background: '#334155',
  },
  controlBar: {
    padding: '20px 32px',
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  searchInput: {
    padding: '12px 16px',
    fontSize: '0.9rem',
    background: '#f8f9fa',
    border: '1px solid #e2e8f0',
    color: '#1e293b',
    fontFamily: 'inherit',
    outline: 'none',
    maxWidth: '400px',
  },
  filterSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  filterLabel: {
    fontSize: '0.65rem',
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: '1px',
    minWidth: '50px',
  },
  filterGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  filterChip: {
    padding: '6px 12px',
    fontSize: '0.7rem',
    background: 'transparent',
    border: '1px solid #e2e8f0',
    color: '#64748b',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontWeight: 500,
    letterSpacing: '0.5px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.15s',
  },
  filterChipActive: {
    background: '#1e293b',
    borderColor: '#1e293b',
    color: '#fff',
  },
  filterIcon: {
    fontSize: '0.7rem',
  },
  statusChip: {
    padding: '5px 10px',
    fontSize: '0.65rem',
    background: 'transparent',
    border: '1px solid #e2e8f0',
    color: '#64748b',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontWeight: 600,
    letterSpacing: '0.5px',
    transition: 'all 0.15s',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
    gap: '24px',
    padding: '32px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  card: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    padding: '24px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative',
    animation: 'slideUp 0.4s ease forwards',
    opacity: 0,
    transform: 'translateY(12px)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
  },
  sectorIndicator: {
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '0.8rem',
  },
  cardSector: {
    fontSize: '0.65rem',
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: '1px',
    flex: 1,
  },
  cardStatus: {
    fontSize: '0.65rem',
    fontWeight: 600,
    letterSpacing: '0.5px',
  },
  cardName: {
    fontSize: '1.3rem',
    fontWeight: 600,
    margin: '0 0 8px',
    color: '#1e293b',
  },
  cardTagline: {
    fontSize: '0.85rem',
    color: '#64748b',
    margin: '0 0 20px',
    lineHeight: 1.5,
  },
  cardMetrics: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    paddingTop: '16px',
    borderTop: '1px solid #f1f5f9',
  },
  metric: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  metricValue: {
    fontSize: '0.95rem',
    fontWeight: 600,
    color: '#1e293b',
  },
  metricLabel: {
    fontSize: '0.6rem',
    color: '#94a3b8',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  metricDivider: {
    width: '1px',
    height: '24px',
    background: '#e2e8f0',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '16px',
    paddingTop: '12px',
    borderTop: '1px solid #f1f5f9',
  },
  cardDate: {
    fontSize: '0.7rem',
    color: '#94a3b8',
  },
  cardAction: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#c9a227',
    letterSpacing: '0.5px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 24px',
    color: '#94a3b8',
  },
  emptyIcon: {
    fontSize: '2rem',
    display: 'block',
    marginBottom: '12px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(15, 23, 42, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
    overflowY: 'auto',
  },
  modal: {
    background: '#fff',
    maxWidth: '720px',
    width: '100%',
    maxHeight: '90vh',
    overflow: 'auto',
    position: 'relative',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    margin: 'auto',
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
    zIndex: 10,
  },
  modalTop: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    padding: '32px 32px 24px',
    borderBottom: '1px solid #e2e8f0',
    flexWrap: 'wrap',
  },
  modalSectorBadge: {
    width: '48px',
    height: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '1.2rem',
  },
  modalTitleBlock: {
    flex: 1,
    minWidth: '200px',
  },
  modalSectorLabel: {
    fontSize: '0.65rem',
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: '1px',
  },
  modalTitle: {
    fontSize: '1.5rem',
    fontWeight: 600,
    margin: '4px 0',
    color: '#1e293b',
  },
  modalTagline: {
    margin: 0,
    color: '#64748b',
    fontSize: '0.9rem',
  },
  modalStatusBadge: {
    padding: '6px 12px',
    fontSize: '0.65rem',
    fontWeight: 600,
    color: '#fff',
    letterSpacing: '0.5px',
  },
  modalMetrics: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '1px',
    background: '#e2e8f0',
    margin: '0',
  },
  modalMetric: {
    padding: '16px 20px',
    background: '#f8f9fa',
  },
  modalMetricLabel: {
    display: 'block',
    fontSize: '0.6rem',
    color: '#64748b',
    letterSpacing: '1px',
    marginBottom: '4px',
  },
  modalMetricValue: {
    fontSize: '1rem',
    fontWeight: 600,
    color: '#1e293b',
  },
  briefSection: {
    margin: '0 32px 32px',
  },
  briefHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '2px solid #1e293b',
  },
  briefIcon: {
    color: '#c9a227',
    fontSize: '1rem',
  },
  briefTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#1e293b',
    letterSpacing: '2px',
  },
  briefContent: {
    fontSize: '0.9rem',
    lineHeight: 1.7,
    color: '#475569',
  },
  noteHeading: {
    color: '#1e293b',
    fontSize: '0.9rem',
    fontWeight: 600,
    marginTop: '20px',
    marginBottom: '8px',
  },
  noteBullet: {
    marginLeft: '16px',
    marginBottom: '6px',
    color: '#475569',
  },
  notePara: {
    margin: '8px 0',
    color: '#64748b',
  },
  footer: {
    textAlign: 'center',
    padding: '32px',
    borderTop: '1px solid #e2e8f0',
    background: '#fff',
    color: '#94a3b8',
    fontSize: '0.85rem',
  },
  footerLink: {
    color: '#c9a227',
    textDecoration: 'none',
  },
  footerNote: {
    fontSize: '0.75rem',
    marginTop: '8px',
    color: '#cbd5e1',
  },
};

// Add animation keyframes
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes slideUp {
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @media (max-width: 768px) {
    .grid {
      grid-template-columns: 1fr !important;
    }
  }
`;
document.head.appendChild(styleSheet);
