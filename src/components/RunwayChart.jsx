import React from 'react';

export default function RunwayChart({ company, localOverrides, onOverrideChange }) {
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
      <div style={styles.noData}>
        <span style={styles.noDataIcon}>◇</span>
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
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.title}>RUNWAY MODEL</span>
          {hasOverrides && <span style={styles.playgroundBadge}>PLAYGROUND MODE</span>}
        </div>
        <span style={styles.subtitle}>Estimated • ±25% confidence band</span>
      </div>
      
      <div style={styles.inputsRow}>
        <div style={styles.inputGroup}>
          <label style={styles.inputLabel}>Headcount</label>
          <input
            type="number"
            style={styles.input}
            value={estimatedHeadcount}
            onChange={(e) => onOverrideChange('estimatedHeadcount', parseInt(e.target.value) || 0)}
          />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.inputLabel}>$/Head</label>
          <input
            type="number"
            style={styles.input}
            value={burnPerHead}
            onChange={(e) => onOverrideChange('burnPerHead', parseInt(e.target.value) || 0)}
          />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.inputLabel}>Non-HC Burn ($M/yr)</label>
          <input
            type="number"
            style={styles.input}
            value={nonHeadcountBurn}
            onChange={(e) => onOverrideChange('nonHeadcountBurn', parseFloat(e.target.value) || 0)}
          />
        </div>
        {hasOverrides && (
          <button style={styles.resetBtn} onClick={() => onOverrideChange('__reset__', null)}>
            Reset
          </button>
        )}
      </div>

      <div style={styles.metricsRow}>
        <div style={styles.metricBox}>
          <span style={styles.metricValue}>{monthsSinceRaise}</span>
          <span style={styles.metricLabel}>MO. SINCE RAISE</span>
        </div>
        <div style={styles.metricBox}>
          <span style={styles.metricValue}>${monthlyBurn.toFixed(1)}M</span>
          <span style={styles.metricLabel}>EST. MONTHLY BURN</span>
        </div>
        <div style={styles.metricBox}>
          <span style={{
            ...styles.metricValue,
            color: runwayRemaining < 12 ? '#dc2626' : runwayRemaining < 18 ? '#c9a227' : '#6b9b37'
          }}>
            {runwayRemaining.toFixed(0)}
          </span>
          <span style={styles.metricLabel}>MO. REMAINING</span>
        </div>
        <div style={styles.metricBox}>
          <span style={styles.metricValue}>${Math.max(0, cashRemaining).toFixed(0)}M</span>
          <span style={styles.metricLabel}>EST. CASH LEFT</span>
        </div>
      </div>

      <div style={styles.barContainer}>
        <div style={styles.barLabel}>
          <span>Raised: ${lastRoundAmount}M</span>
          <span style={{ color: inRaiseWindow ? '#c9a227' : '#64748b' }}>
            {inRaiseWindow ? '⚠ RAISE WINDOW' : `~${Math.round(runwayRemaining)} mo. left`}
          </span>
        </div>
        <div style={styles.barTrack}>
          <div style={{
            ...styles.barFill,
            width: `${percentUsed}%`,
            backgroundColor: percentUsed > 75 ? '#dc2626' : percentUsed > 50 ? '#c9a227' : '#6b9b37',
          }} />
          <div style={{ ...styles.barMarker, left: `${Math.min(95, percentUsed)}%` }}>
            <span style={styles.barMarkerLabel}>NOW</span>
          </div>
        </div>
        <div style={styles.barLegend}>
          <span>{new Date(lastRoundDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
          <span style={{ color: '#94a3b8' }}>
            Est. zero: {new Date(now.getTime() + runwayRemaining * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>

      <div style={styles.scenarios}>
        <div style={styles.scenarioHeader}>
          <span>SCENARIO</span>
          <span>BURN/MO</span>
          <span>RUNWAY</span>
        </div>
        <div style={styles.scenarioRow}>
          <span style={styles.scenarioLabel}>Conservative</span>
          <span>${monthlyBurnLow.toFixed(1)}M</span>
          <span style={{ color: '#6b9b37' }}>{runwayLow.toFixed(0)} mo.</span>
        </div>
        <div style={{...styles.scenarioRow, background: '#f8f9fa'}}>
          <span style={styles.scenarioLabel}>Base Case</span>
          <span>${monthlyBurn.toFixed(1)}M</span>
          <span style={{ fontWeight: 600 }}>{runwayRemaining.toFixed(0)} mo.</span>
        </div>
        <div style={styles.scenarioRow}>
          <span style={styles.scenarioLabel}>Aggressive</span>
          <span>${monthlyBurnHigh.toFixed(1)}M</span>
          <span style={{ color: runwayHigh < 12 ? '#dc2626' : '#64748b' }}>{runwayHigh.toFixed(0)} mo.</span>
        </div>
      </div>

      <div style={styles.assumptions}>
        <span style={styles.assumptionsTitle}>Model:</span>
        <span>
          {estimatedHeadcount} heads × ${(burnPerHead/1000).toFixed(0)}k = ${headcountBurnAnnual.toFixed(1)}M
          {nonHeadcountBurn > 0 && ` + $${nonHeadcountBurn}M capex`}
          {` → $${annualBurn.toFixed(1)}M/year`}
        </span>
      </div>
    </div>
  );
}

const styles = {
  container: { background: '#fff', border: '1px solid #e2e8f0', marginBottom: '24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8f9fa', flexWrap: 'wrap', gap: '8px' },
  title: { fontSize: '0.7rem', fontWeight: 600, color: '#1e293b', letterSpacing: '1px' },
  playgroundBadge: { fontSize: '0.6rem', fontWeight: 600, color: '#fff', background: '#8b5aa3', padding: '2px 8px', marginLeft: '8px', letterSpacing: '0.5px' },
  subtitle: { fontSize: '0.65rem', color: '#94a3b8' },
  inputsRow: { display: 'flex', gap: '12px', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#fefefe', flexWrap: 'wrap', alignItems: 'flex-end' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '4px' },
  inputLabel: { fontSize: '0.6rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.5px' },
  input: { padding: '6px 10px', fontSize: '0.85rem', border: '1px solid #e2e8f0', background: '#fff', width: '100px', fontFamily: "'IBM Plex Mono', monospace" },
  resetBtn: { padding: '6px 12px', fontSize: '0.7rem', fontWeight: 600, background: '#fff', border: '1px solid #e2e8f0', color: '#64748b', cursor: 'pointer', letterSpacing: '0.5px' },
  metricsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: '#e2e8f0' },
  metricBox: { padding: '12px', background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  metricValue: { fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' },
  metricLabel: { fontSize: '0.55rem', color: '#64748b', letterSpacing: '0.5px', marginTop: '2px' },
  barContainer: { padding: '16px' },
  barLabel: { display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b', marginBottom: '8px' },
  barTrack: { height: '24px', background: '#e2e8f0', position: 'relative', overflow: 'visible' },
  barFill: { height: '100%', transition: 'width 0.5s ease' },
  barMarker: { position: 'absolute', top: '-8px', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  barMarkerLabel: { fontSize: '0.6rem', fontWeight: 600, color: '#1e293b', background: '#fff', padding: '2px 6px', border: '1px solid #1e293b' },
  barLegend: { display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#64748b', marginTop: '8px' },
  scenarios: { borderTop: '1px solid #e2e8f0' },
  scenarioHeader: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '8px 16px', fontSize: '0.6rem', fontWeight: 600, color: '#94a3b8', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' },
  scenarioRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '10px 16px', fontSize: '0.8rem', color: '#475569', borderBottom: '1px solid #f1f5f9' },
  scenarioLabel: { fontWeight: 500 },
  assumptions: { padding: '12px 16px', fontSize: '0.7rem', color: '#94a3b8', background: '#f8f9fa', borderTop: '1px solid #e2e8f0' },
  assumptionsTitle: { fontWeight: 600, marginRight: '8px' },
  noData: { padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: '#f8f9fa', border: '1px dashed #e2e8f0', marginBottom: '24px' },
  noDataIcon: { fontSize: '1.5rem' },
};
