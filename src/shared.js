export const SECTORS = {
  'defense': { icon: '◆', label: 'DEFENSE', color: '#c9a227' },
  'space': { icon: '●', label: 'SPACE', color: '#4a90a4' },
  'biotech': { icon: '▲', label: 'BIOTECH', color: '#6b9b37' },
  'energy': { icon: '■', label: 'ENERGY', color: '#d4763a' },
  'charter-cities': { icon: '⬡', label: 'NEW CITIES', color: '#8b5aa3' },
  'fintech': { icon: '◇', label: 'FINTECH', color: '#5a8bb0' },
  'hardware': { icon: '▣', label: 'HARDWARE', color: '#7a7a7a' },
};

export const STATUS = {
  'watching': { label: 'MONITORING', color: '#6b7280' },
  'researching': { label: 'DILIGENCE', color: '#c9a227' },
  'outreach': { label: 'OUTREACH', color: '#4a90a4' },
  'in-talks': { label: 'ENGAGED', color: '#6b9b37' },
  'passed': { label: 'ARCHIVED', color: '#9ca3af' },
};

// Convert DB snake_case to JS camelCase
export const fromDB = (company) => ({
  id: company.id,
  name: company.name,
  sector: company.sector,
  status: company.status,
  raised: company.raised,
  stage: company.stage,
  hq: company.hq,
  founded: company.founded,
  tagline: company.tagline,
  lastRoundDate: company.last_round_date,
  lastRoundAmount: company.last_round_amount,
  estimatedHeadcount: company.estimated_headcount,
  burnPerHead: company.burn_per_head,
  nonHeadcountBurn: company.non_headcount_burn,
  cfoNotes: company.cfo_notes,
  addedAt: company.added_at,
});

// Convert JS camelCase to DB snake_case
export const toDB = (company) => ({
  name: company.name,
  sector: company.sector,
  status: company.status,
  raised: company.raised,
  stage: company.stage,
  hq: company.hq,
  founded: company.founded ? parseInt(company.founded) : null,
  tagline: company.tagline,
  last_round_date: company.lastRoundDate || null,
  last_round_amount: company.lastRoundAmount ? parseFloat(company.lastRoundAmount) : null,
  estimated_headcount: company.estimatedHeadcount ? parseInt(company.estimatedHeadcount) : null,
  burn_per_head: company.burnPerHead ? parseInt(company.burnPerHead) : 200000,
  non_headcount_burn: company.nonHeadcountBurn ? parseFloat(company.nonHeadcountBurn) : 0,
  cfo_notes: company.cfoNotes,
  added_at: company.addedAt || new Date().toISOString().split('T')[0],
});

export const styles = {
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
    cursor: 'pointer',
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
};
