# TokenWise (AI Model Cost Optimizer)

TokenWise is a deterministic LLM API cost optimization tool that analyzes multi-line AI workloads and computes savings across model downgrades, prompt caching, batch pricing, and request routing. Users can describe their workload in plain English (via a server-side Gemini extraction endpoint with Zod validation and deterministic fallback) or enter it directly via a structured form, then view, share, or email their cost report.

## Screenshots

- `[PLACEHOLDER: Main Workload Input & Cost Breakdown Screenshot]`
- `[PLACEHOLDER: Multi-Model Comparison & Lever Chart Screenshot]`
- `[PLACEHOLDER: Shareable Report & Email Capture Screenshot]`

## Demo Video

- `[PLACEHOLDER: Link to Demo Video]`

## Deployed URL

- `[PLACEHOLDER: Deployed Vercel Frontend URL]`
- `[PLACEHOLDER: Deployed Render Backend URL]`

## Quick Start

### Prerequisites
- Node.js 18+
- npm

### 1. Backend (`server`)
```bash
cd server
npm install
cp .env.example .env # or create .env with required variables
npm run dev
```

### 2. Frontend (`client`)
```bash
cd client
npm install
npm run dev
```

## Environment Variables

### Server (`server/.env`)
- `PORT`: Backend server port (default `5000`)
- `FRONTEND_URL`: Live frontend URL for report links (e.g., `https://your-app.vercel.app`)
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SECRET_KEY`: Supabase service/secret key
- `RESEND_API_KEY`: Resend API key for transactional report emails
- `EMAIL_FROM`: Verified sender address (e.g., `TokenWise <noreply@yourdomain.com>`)
- `GEMINI_API_KEY`: Google Gemini API key for plain-English workload extraction
- `DAILY_AI_BUDGET_USD`: Hard daily spend cap for the AI intake endpoint (e.g., `5`)

### Client (`client/.env`)
- `VITE_API_URL`: Backend API base URL (optional if proxied, e.g., `https://your-backend.onrender.com`)

## Key Engineering Decisions & Trade-offs

1. **Deterministic Cost Engine vs. LLM-Estimated Costs:** All pricing math runs deterministically in TypeScript (`costEngine.ts`) rather than asking an LLM to estimate costs, ensuring reproducible numbers and zero hallucinated math.
2. **Non-Double-Counting Lever Order:** Optimization levers (downgrade, prompt caching, batch pricing, routing) are applied sequentially so savings are never double-counted on already-eliminated spend.
3. **Plain-English Intake with Deterministic Fallback:** The Gemini extraction endpoint is isolated on the server, validated with Zod, and backed by a regex-based fallback (`parseTextToWorkloadFallback`) so the app works even if the AI key is missing or rate-limited.
4. **Separate Express Backend + Vite/React Frontend:** Kept `client` and `server` decoupled for straightforward deployment on Vercel (frontend) and Render (backend) with explicit CORS and rate-limiting.
5. **Public Shareable Reports Without Auth:** Reports are stored in Supabase with a random token and strip PII (email/company name) on public reads, avoiding login friction while protecting user privacy.
