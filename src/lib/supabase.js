import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper to convert DB row to app format
export const dbToApp = (row) => ({
  id: row.id,
  name: row.name,
  sector: row.sector,
  status: row.status,
  raised: row.raised,
  stage: row.stage,
  hq: row.hq,
  founded: row.founded,
  tagline: row.tagline,
  lastRoundDate: row.last_round_date,
  lastRoundAmount: row.last_round_amount,
  estimatedHeadcount: row.estimated_headcount,
  burnPerHead: row.burn_per_head,
  nonHeadcountBurn: row.non_headcount_burn,
  cfoNotes: row.cfo_notes,
  addedAt: row.added_at,
});

// Helper to convert app format to DB row
export const appToDb = (company) => ({
  name: company.name,
  sector: company.sector,
  status: company.status,
  raised: company.raised,
  stage: company.stage,
  hq: company.hq,
  founded: company.founded ? parseInt(company.founded) : null,
  tagline: company.tagline,
  last_round_date: company.lastRoundDate || null,
  last_round_amount: company.lastRoundAmount || null,
  estimated_headcount: company.estimatedHeadcount || null,
  burn_per_head: company.burnPerHead || 200000,
  non_headcount_burn: company.nonHeadcountBurn || 0,
  cfo_notes: company.cfoNotes,
  added_at: company.addedAt || new Date().toISOString().split('T')[0],
});
