import { useEffect, useState } from "react";
import { ArrowRight, Globe, Sparkles } from "lucide-react";
import { fetchPublicReportAPI, type PublicReportData } from "../services/api";

interface Props {
  reportId: string;
  onBackToApp: () => void;
}

export function PublicReportPage({ reportId, onBackToApp }: Props) {
  const [report, setReport] = useState<PublicReportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchPublicReportAPI(reportId).then((res) => {
      if (!mounted) return;
      if (res.success && res.report) {
        setReport(res.report);
      } else {
        setError(res.error ?? "This public report is unavailable or has been disabled.");
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [reportId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
        Loading public report...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
        <h1 className="text-lg font-semibold text-neutral-900">Report Unavailable</h1>
        <p className="mt-1 text-sm text-neutral-500">{error}</p>
        <button
          type="button"
          onClick={onBackToApp}
          className="mt-5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700"
        >
          Analyze your AI costs with TokenWise
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900 antialiased">
      <header className="border-b border-neutral-200 px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold tracking-tight text-neutral-900">
              TokenWise
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600">
              <Globe className="h-3 w-3" />
              Public Report
            </span>
          </div>
          <button
            type="button"
            onClick={onBackToApp}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
          >
            <span>Analyze your AI costs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-6 py-10">
        <div className="rounded-2xl border border-neutral-900 bg-neutral-900 p-8 text-white">
          <div className="text-xs font-medium uppercase tracking-wider text-neutral-400">
            Potential AI Cost Savings
          </div>
          <div className="mt-2 text-4xl font-bold tracking-tight">
            ${report.monthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/month
          </div>
          <div className="mt-1 text-sm text-neutral-300">
            {report.reductionPct.toFixed(1)}% reduction • $
            {(report.monthlySavings * 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            /year projected
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Models analyzed</div>
            <div className="mt-1 text-xl font-semibold">{report.modelsAnalyzed}</div>
          </div>
          <div className="rounded-xl border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Monthly tokens</div>
            <div className="mt-1 text-xl font-semibold">
              {(report.monthlyTokenVolume / 1_000_000).toFixed(1)}M
            </div>
          </div>
          <div className="rounded-xl border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Current cost</div>
            <div className="mt-1 text-xl font-semibold">
              ${report.currentMonthlyCost.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-neutral-200 p-4">
            <div className="text-xs text-neutral-500">Optimized cost</div>
            <div className="mt-1 text-xl font-semibold">
              ${report.optimizedMonthlyCost.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 p-5">
          <h2 className="text-sm font-semibold text-neutral-900">
            Model Comparison &amp; Recommendations
          </h2>
          <div className="mt-4 divide-y divide-neutral-100">
            {report.workloads.map((w, i) => (
              <div
                key={i}
                className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="text-xs font-semibold text-neutral-900">
                    {w.provider} / {w.currentModel} → {w.recommendedProvider} / {w.recommendedModel}
                  </div>
                  <div className="text-xs text-neutral-500">{w.reason}</div>
                </div>
                <div className="text-right text-xs font-semibold text-neutral-900">
                  -${w.savings.toFixed(2)}/mo
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-neutral-800" />
            <div>
              <div className="text-sm font-semibold text-neutral-900">
                Want to see how much your team can save?
              </div>
              <div className="text-xs text-neutral-500">
                Generated with TokenWise • Illustrative figures only
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToApp}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700"
          >
            Analyze your AI costs with TokenWise
          </button>
        </div>
      </main>
    </div>
  );
}
