# Metrics & Instrumentation

## North Star Metric
- **Qualified Monthly Savings Identified ($/month)** across completed workload calculations (or **Completed Cost Reports Generated**).

## 3 Input Metrics
1. **Calculator Completion Rate:** % of visitors who submit a workload (via text or form) and view the results breakdown.
2. **Report Share / Email Capture Rate:** % of users who generate a shareable link or request an emailed report after seeing results.
3. **AI-to-Manual Fallback Rate:** % of plain-English requests that succeed via Gemini vs. falling back to the deterministic parser.

## What to Instrument First
- Track `workload_submitted` (mode: `text` | `form`), `report_created`, `email_sent` (`true` | `false`), and `share_link_opened`.

## Pivot Threshold
- `[PLACEHOLDER: Define your concrete threshold, e.g., if <X% of users who see >$500/mo in savings click the Meterline CTA or share a report after 100 sessions, revisit positioning or target segment.]`
