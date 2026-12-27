# Automated Tests

## Running Tests

### Client
```bash
cd client
npm run build
```

### Server
```bash
cd server
npm run build
```

## Test Coverage Summary

> Note: Add or expand unit tests in `client/src` and `server/src` as needed. Current verification covers TypeScript compilation (`tsc --noEmit` / `tsc -b`) and production bundling (`vite build`) across both packages.

### Recommended Test Cases
1. **Cost Engine — Baseline Calculation:** Verifies monthly cost from published input/output per-token prices.
2. **Cost Engine — Model Downgrade:** Verifies selection of the cheapest model meeting the requested quality tier.
3. **Cost Engine — Prompt Caching:** Verifies cache read/write discount math on repeated input prefixes.
4. **Cost Engine — Batch Pricing:** Verifies batch discount on the 24h-eligible traffic percentage.
5. **Cost Engine — Non-Double-Counting Proof:** Verifies that sequential levers never exceed 100% of baseline spend and do not apply caching/batching to traffic already routed or downgraded away.
6. **Zod Schema — Valid Workload:** Verifies `WorkloadZodSchema.safeParse` accepts valid structured inputs.
7. **Zod Schema — Invalid Workload:** Verifies `WorkloadZodSchema.safeParse` rejects negative/zero token counts or invalid providers.
8. **Fallback Parser:** Verifies `parseTextToWorkloadFallback` extracts requests, tokens, and provider from plain English.
