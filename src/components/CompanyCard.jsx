import React from 'react';
import { SECTORS, STATUS } from '../lib/constants';

export default function CompanyCard({ company, onClick, index }) {
  return (
    <div
      onClick={onClick}
      style={{ ...styles.card, animationDelay: `${index * 0.06}s` }}
    >
      <div style={styles.header}>
        <div style={{ ...styles.sectorIndicator, backgroundColor: SECTORS[company.sector]?.color }}>
          <span>{SECTORS[company.sector]?.icon}</span>
        </div>
        <span style={styles.sectorLabel}>{SECTORS[company.sector]?.label}</span>
        <span style={{ ...styles.status, color: STATUS[company.status]?.color }}>
          {STATUS[company.status]?.label}
        </span>
      </div>
      
      <h3 style={styles.name}>{company.name}</h3>
      <p style={styles.tagline}>{company.tagline}</p>
      
      <div style={styles.metrics}>
        <div style={styles.metric}>
          <span style={styles.metricValue}>{company.raised || '—'}</span>
          <span style={styles.metricLabel}>Raised</span>
        </div>
        <div style={styles.divider} />
        <div style={styles.metric}>
          <span style={styles.metricValue}>{company.stage || '—'}</span>
          <span style={styles.metricLabel}>Stage</span>
        </div>
        <div style={styles.divider} />
        <div style={styles.metric}>
          <span style={styles.metricValue}>{company.founded || '—'}</span>
          <span style={styles.metricLabel}>Founded</span>
        </div>
      </div>
      
      <div style={styles.footer}>
        <span style={styles.date}>{company.addedAt}</span>
        <span style={styles.action}>VIEW BRIEF →</span>
      </div>
    </div>
  );
}

const styles = {
  card: { background: '#fff', border: '1px solid #e2e8f0', padding: '24px', cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative', animation: 'slideUp 0.4s ease forwards', opacity: 0, transform: 'translateY(12px)' },
  header: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' },
  sectorIndicator: { width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.8rem' },
  sectorLabel: { fontSize: '0.65rem', fontWeight: 600, color: '#64748b', letterSpacing: '1px', flex: 1 },
  status: { fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.5px' },
  name: { fontSize: '1.3rem', fontWeight: 600, margin: '0 0 8px', color: '#1e293b' },
  tagline: { fontSize: '0.85rem', color: '#64748b', margin: '0 0 20px', lineHeight: 1.5 },
  metrics: { display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' },
  metric: { display: 'flex', flexDirection: 'column', flex: 1 },
  metricValue: { fontSize: '0.95rem', fontWeight: 600, color: '#1e293b' },
  metricLabel: { fontSize: '0.6rem', color: '#94a3b8', letterSpacing: '0.5px', textTransform: 'uppercase' },
  divider: { width: '1px', height: '24px', background: '#e2e8f0' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' },
  date: { fontSize: '0.7rem', color: '#94a3b8' },
  action: { fontSize: '0.7rem', fontWeight: 600, color: '#c9a227', letterSpacing: '0.5px' },
};
