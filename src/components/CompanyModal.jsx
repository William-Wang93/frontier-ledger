import React from 'react';
import { SECTORS, STATUS } from '../lib/constants';
import RunwayChart from './RunwayChart';

export default function CompanyModal({ company, onClose, localOverrides, onOverrideChange }) {
  const formatNotes = (notes) => {
    if (!notes) return null;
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
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}>×</button>
        
        <div style={styles.modalTop}>
          <div style={{ ...styles.sectorBadge, backgroundColor: SECTORS[company.sector]?.color }}>
            {SECTORS[company.sector]?.icon}
          </div>
          <div style={styles.titleBlock}>
            <span style={styles.sectorLabel}>{SECTORS[company.sector]?.label}</span>
            <h2 style={styles.title}>{company.name}</h2>
            <p style={styles.tagline}>{company.tagline}</p>
          </div>
          <div style={{ ...styles.statusBadge, backgroundColor: STATUS[company.status]?.color }}>
            {STATUS[company.status]?.label}
          </div>
        </div>

        <div style={styles.metrics}>
          {[
            { label: 'CAPITAL RAISED', value: company.raised },
            { label: 'STAGE', value: company.stage },
            { label: 'HEADQUARTERS', value: company.hq },
            { label: 'FOUNDED', value: company.founded },
          ].map((item, i) => (
            <div key={i} style={styles.metric}>
              <span style={styles.metricLabel}>{item.label}</span>
              <span style={styles.metricValue}>{item.value || '—'}</span>
            </div>
          ))}
        </div>

        <div style={styles.runwaySection}>
          <RunwayChart 
            company={company}
            localOverrides={localOverrides}
            onOverrideChange={onOverrideChange}
          />
        </div>

        <div style={styles.briefSection}>
          <div style={styles.briefHeader}>
            <span style={styles.briefIcon}>◈</span>
            <span style={styles.briefTitle}>STRATEGIC BRIEF</span>
          </div>
          <div style={styles.briefContent}>
            {formatNotes(company.cfoNotes)}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', overflowY: 'auto' },
  modal: { background: '#fff', maxWidth: '720px', width: '100%', maxHeight: '90vh', overflow: 'auto', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', margin: 'auto' },
  closeBtn: { position: 'absolute', top: '16px', right: '20px', background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '2rem', cursor: 'pointer', fontWeight: 300, lineHeight: 1, zIndex: 10 },
  modalTop: { display: 'flex', alignItems: 'flex-start', gap: '16px', padding: '32px 32px 24px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' },
  sectorBadge: { width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.2rem' },
  titleBlock: { flex: 1, minWidth: '200px' },
  sectorLabel: { fontSize: '0.65rem', fontWeight: 600, color: '#64748b', letterSpacing: '1px' },
  title: { fontSize: '1.5rem', fontWeight: 600, margin: '4px 0', color: '#1e293b' },
  tagline: { margin: 0, color: '#64748b', fontSize: '0.9rem' },
  statusBadge: { padding: '6px 12px', fontSize: '0.65rem', fontWeight: 600, color: '#fff', letterSpacing: '0.5px' },
  metrics: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1px', background: '#e2e8f0' },
  metric: { padding: '16px 20px', background: '#f8f9fa' },
  metricLabel: { display: 'block', fontSize: '0.6rem', color: '#64748b', letterSpacing: '1px', marginBottom: '4px' },
  metricValue: { fontSize: '1rem', fontWeight: 600, color: '#1e293b' },
  runwaySection: { padding: '24px 32px 0' },
  briefSection: { margin: '0 32px 32px' },
  briefHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '2px solid #1e293b' },
  briefIcon: { color: '#c9a227', fontSize: '1rem' },
  briefTitle: { fontSize: '0.75rem', fontWeight: 600, color: '#1e293b', letterSpacing: '2px' },
  briefContent: { fontSize: '0.9rem', lineHeight: 1.7, color: '#475569' },
  noteHeading: { color: '#1e293b', fontSize: '0.9rem', fontWeight: 600, marginTop: '20px', marginBottom: '8px' },
  noteBullet: { marginLeft: '16px', marginBottom: '6px', color: '#475569' },
  notePara: { margin: '8px 0', color: '#64748b' },
};
