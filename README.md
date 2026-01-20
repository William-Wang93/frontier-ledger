# Frontier Ledger

Strategic finance intelligence tracker for frontier companies.

## Quick Start

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Build for production
npm run build
```

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" → Import your repo
4. Click "Deploy" (Vercel auto-detects Vite)
5. Done! Your site is live at `your-project.vercel.app`

Or use the CLI:

```bash
npm i -g vercel
vercel
```

## How It Works

### For Visitors
- Browse all tracked companies
- Click any card to see details + runway model
- **Play with the numbers** - change headcount, $/head, capex in the modal
- Changes are local only (playground mode) - they won't affect what others see

### For You (Updating Data)
Edit `src/data/companies.json` and push to GitHub. Vercel auto-redeploys.

To add a company:
```json
{
  "id": 7,
  "name": "New Company",
  "sector": "defense",
  "status": "watching",
  "raised": "$50M",
  "stage": "Series A",
  "hq": "Austin, TX",
  "founded": 2022,
  "tagline": "One-line description",
  "lastRoundDate": "2024-01-01",
  "lastRoundAmount": 50,
  "estimatedHeadcount": 75,
  "burnPerHead": 200000,
  "nonHeadcountBurn": 5,
  "cfoNotes": "**Section Header:**\nYour analysis here\n\n- Bullet point\n- Another bullet",
  "addedAt": "2026-01-20"
}
```

### Sectors
- `defense` - Defense tech
- `space` - Space & aerospace  
- `biotech` - Biotech & longevity
- `energy` - Energy & nuclear
- `charter-cities` - New cities & network states
- `fintech` - Financial technology
- `hardware` - Hardware & manufacturing

### Status
- `watching` - On radar, monitoring
- `researching` - Active diligence
- `outreach` - Reached out / in contact
- `in-talks` - Active conversations
- `passed` - Archived / passed

## Runway Model

The burn model calculates:

```
Monthly Burn = (Headcount × $/Head) / 12 + (Non-Headcount Burn / 12)
Runway = Cash Remaining / Monthly Burn
```

Visitors can adjust the inputs to model scenarios, but their changes don't persist.

## Custom Domain

In Vercel dashboard → Settings → Domains → Add `ledger.williamhwang.me` (or whatever subdomain)

Then add a CNAME record in your DNS pointing to `cname.vercel-dns.com`

---

Built for tracking frontier companies and modeling runway as a strategic finance tool.
