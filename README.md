# Saakshi — The Household Money Witness

Saakshi helps household members record shared expenses, review spending proposals, track balances, settle debts, and generate weekly household briefs.

## Tech Stack
- Next.js 16 and React 19
- TypeScript
- Prisma ORM
- PostgreSQL (Neon)
- Supabase authentication
- Node.js and npm

## Setup
1. Install Node.js and npm.
2. Clone the repository and open its folder.
3. Install dependencies:

   ```bash
   npm install
   ```
4. Configure the environment variables listed below in `.env` or `.env.local`.
5. Apply the database migrations and generate the Prisma client:

   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

   For a deployed environment, use `npx prisma migrate deploy` instead of
   `npx prisma migrate dev`.
6. Start the development server:

   ```bash
   npm run dev
   ```

   On the Windows E: development environment, if Turbopack filesystem operations fail, use:

   ```bash
   npm run dev -- --webpack
   ```

7. Open http://localhost:3000.

## Environment Variables

Configure these variables with the credentials for your own environment. Never commit real credentials.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL pooled connection |
| `DATABASE_URL_UNPOOLED` | PostgreSQL direct connection |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (preferred) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Legacy Supabase anonymous key; accepted when no publishable key is set |
| `NEON_BRANCH` | Neon branch name |
| `NEON_BRANCH_ID` | Neon branch identifier |
| `NEON_FUNCTION_HOST_SUFFIX` | Neon connection host suffix |
| `DEMO_ANANYA_EMAIL` | Existing Ananya demo account |
| `DEMO_KABIR_EMAIL` | Existing Kabir demo account |
| `DEMO_MEMBER3_EMAIL` | Existing third-flatmate demo account |

The three demo email variables must refer to distinct users who have registered and signed in at least once.

## Architecture

- `src/app` — application pages, layouts, and API routes.
- `src/lib` — shared libraries, middleware, money utilities, and services.
- `prisma/schema.prisma` — database schema.
- `prisma/seed.ts` — Pack 06 demo-data seed.
- `tests` — automated tests.

### Main Data Models
User, Household, Membership, Evidence, SpendDraft, Proposal, ProposalShare, ProposalAction, Settlement, WeeklyBrief, and AuditEvent.

### Core Workflow
1. Household members submit expense evidence.
2. Evidence is converted into a spend draft.
3. Members review, accept, edit, or dispute proposals.
4. Balances are calculated from agreed proposal shares and settlements.
5. Weekly briefs summarize household spending.

Money values are stored as integer paise. AI-generated text does not determine ledger amounts.

## Demo Seed — Pack 06

The seed creates a demo household named **Flat 4B** with Ananya, Kabir, and a third flatmate. It prepares 14 days of mixed expense evidence, including agreed and disputed proposals, and a weekly brief.

Before running the seed:
1. Configure all three `DEMO_*_EMAIL` variables.
2. Ensure the three users already exist in the configured database.
3. Confirm that the database is the intended demo/development database.
4. Run:

   ```bash
   npm run db:seed
   ```

The seed is designed to avoid duplicating its demo records when rerun. Review its console output and verify the household data and balances after execution.

## Validation Commands

```bash
npm run typecheck
npm test
npm run lint
```
