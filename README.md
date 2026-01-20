# Frontier Ledger

Strategic finance intelligence tracker for frontier companies. Features a public-facing dashboard and password-protected admin panel.

## Features

- **Public Dashboard**: Browse companies, filter by sector/status, view strategic briefs
- **Runway Model**: Interactive burn rate calculator with scenario analysis
- **Admin Panel**: Password-protected CRUD interface at `/admin`
- **Supabase Backend**: Real-time database with row-level security

## Quick Start

```bash
# Install dependencies
npm install

# Run locally
npm run dev
```

Visit `http://localhost:5173` for the main site, `/admin` for the admin panel.

## Deploy to Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Add environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_PASSWORD`
4. Deploy

**Important**: Set these in Vercel's Environment Variables settings, not in a committed file.

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `VITE_ADMIN_PASSWORD` | Password for `/admin` access |

## How It Works

### For Visitors
- View all tracked companies
- Filter by sector (Defense, Space, Biotech, Energy, etc.)
- Filter by status (Monitoring, Diligence, Outreach, Engaged, Archived)
- Click any company to see detailed brief + runway model
- Play with runway numbers locally (doesn't persist)

### For You (Admin)
1. Go to `/admin`
2. Enter your password
3. Add, edit, or delete companies
4. Changes save to Supabase and appear on the public site immediately

## Database Schema

The Supabase `companies` table:

```sql
CREATE TABLE companies (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  sector TEXT NOT NULL,
  status TEXT NOT NULL,
  raised TEXT,
  stage TEXT,
  hq TEXT,
  founded INTEGER,
  tagline TEXT,
  last_round_date DATE,
  last_round_amount NUMERIC,
  estimated_headcount INTEGER,
  burn_per_head INTEGER DEFAULT 200000,
  non_headcount_burn NUMERIC DEFAULT 0,
  cfo_notes TEXT,
  added_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Security Notes

- Admin password is checked client-side (simple protection)
- Supabase row-level security allows public reads but blocks writes without service key
- For production, consider adding Supabase Auth for proper admin authentication

---

Built for tracking frontier companies and modeling runway as a strategic finance tool.
