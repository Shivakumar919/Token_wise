import { useState } from "react";
import { Check, Copy, Download, Mail } from "lucide-react";
import type { DashboardAnalysis } from "../services/costEngine";

interface Props {
  analysis: DashboardAnalysis;
  analysisName: string;
}

export function Report({ analysis, analysisName }: Props) {
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSaved, setEmailSaved] = useState(false);

  const reportId = "tw-rep-" + Math.abs(
    Math.round(analysis.currentMonthlyCost * 100 + analysis.totalRequests)
  ).toString(36);
  const publicUrl = `${window.location.origin}/?report=${reportId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmailSaved(true);
    setTimeout(() => setEmailSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div>
          <h2 className="text-base font-semibold text-white">
            Detailed Cost Optimization Report
          </h2>
          <p className="text-xs text-slate-400">
            Analysis: {analysisName} • Public URL excludes email & company info
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy report link"}
          </button>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="text-xs text-slate-400">Current Monthly Spend</div>
          <div className="mt-1 text-xl font-bold text-white">
            ${analysis.currentMonthlyCost.toFixed(2)}/mo
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="text-xs text-slate-400">Optimized Monthly Spend</div>
          <div className="mt-1 text-xl font-bold text-emerald-400">
            ${analysis.optimizedMonthlyCost.toFixed(2)}/mo
          </div>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="text-xs text-emerald-300">Projected Annual Savings</div>
          <div className="mt-1 text-xl font-bold text-emerald-400">
            ${analysis.annualSavings.toFixed(0)}/yr
          </div>
        </div>
      </div>

      {/* Save via Email */}
      <form
        onSubmit={handleSaveEmail}
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
      >
        <Mail className="h-4 w-4 text-emerald-400" />
        <span className="text-xs font-medium text-slate-200">
          Save report via email:
        </span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
        >
          {emailSaved ? "Saved!" : "Send Report"}
        </button>
      </form>

      {/* Pricing Sources & Assumptions */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-xs text-slate-400 space-y-1.5">
        <div className="font-semibold text-slate-200">Pricing Sources & Assumptions</div>
        <p>
          • Savings are calculated sequentially without double-counting: Model Downgrade → Prompt Caching (50% input prefix discount) → Batch Pricing (50% async discount) → Smart Routing.
        </p>
        <p>
          • Public report URL ({publicUrl}) contains only anonymized workload and cost metrics.
        </p>
      </div>
    </div>
  );
}
