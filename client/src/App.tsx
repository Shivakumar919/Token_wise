import { useMemo, useState } from "react";
import {
  ArrowUp,
  CheckCircle2,
  FileCode2,
  GitCompare,
  History,
  LayoutDashboard,
  Menu,
  MessageSquarePlus,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { SummaryCards } from "./components/SummaryCards";
import { SavingsChart } from "./components/SavingsChart";
import { ComparisonTable } from "./components/ComparisonTable";
import { analyzeWorkloads } from "./services/costEngine";
import {
  extractWorkloadsAPI,
  saveLeadAndReportAPI,
  createPublicReportAPI,
  disablePublicReportAPI,
  type LeadCapturePayload,
} from "./services/api";
import { PublicReportPage } from "./pages/PublicReportPage";
import {
  WorkloadZodSchema,
  parseTextToWorkloadFallback,
} from "./schemas/workloadSchema";
import { useProfileHistory } from "./hooks/useProfileHistory";
import type {
  ProviderName,
  QualityRequirement,
  TaskType,
  Workload,
} from "./types/workload";

type ViewTab = "overview" | "comparison" | "parameters";

const EXAMPLE_PROMPTS = [
  "100k customer support tickets/month on GPT-4o, 1500 input tokens, 400 output tokens, 40% repeated system prompt",
  "250k code review requests/month using Claude 3.5 Sonnet, 3000 input tokens, 800 output tokens, 20% batch eligible",
  "1M document classification calls/month on Gemini 2.5 Pro, 800 input tokens, 100 output tokens, strict quality",
];

export const AI_PROVIDERS = {
  OpenAI: [
    { id: "gpt-4o", name: "GPT-4o" },
    { id: "gpt-4o-mini", name: "GPT-4o Mini" },
    { id: "gpt-4.1", name: "GPT-4.1" },
    { id: "gpt-4.1-mini", name: "GPT-4.1 Mini" },
    { id: "gpt-4.1-nano", name: "GPT-4.1 Nano" },
  ],
  Google: [
    { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
    { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash-Lite" },
  ],
  Anthropic: [
    { id: "claude-sonnet-4", name: "Claude Sonnet 4" },
    { id: "claude-opus-4", name: "Claude Opus 4" },
    { id: "claude-haiku-4-5", name: "Claude Haiku 4.5" },
  ],
  DeepSeek: [
    { id: "deepseek-chat", name: "DeepSeek Chat" },
    { id: "deepseek-reasoner", name: "DeepSeek Reasoner" },
  ],
  xAI: [
    { id: "grok-3", name: "Grok 3" },
    { id: "grok-3-mini", name: "Grok 3 Mini" },
  ],
  Mistral: [
    { id: "mistral-large-latest", name: "Mistral Large" },
    { id: "mistral-small-latest", name: "Mistral Small" },
  ],
  Groq: [
    { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B" },
    { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B" },
    { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B" },
  ],
} as const;

type AIProviderKey = keyof typeof AI_PROVIDERS;
const PROVIDERS = Object.keys(AI_PROVIDERS) as AIProviderKey[];

function getModelsForProvider(provider: string) {
  if (provider === "Google Gemini") return AI_PROVIDERS.Google;
  return AI_PROVIDERS[provider as AIProviderKey] ?? AI_PROVIDERS.OpenAI;
}

const TASK_TYPES: TaskType[] = [
  "chat",
  "classification",
  "summarization",
  "extraction",
  "code",
  "rag_qa",
  "agentic",
  "other",
];

const QUALITY_OPTIONS: QualityRequirement[] = [
  "good_enough",
  "frontier",
  "cheapest",
];

export default function App() {
  const {
    history,
    activeId,
    activeItem,
    setActiveId,
    saveCalculation,
    updateCalculation,
    deleteCalculation,
  } = useProfileHistory();

  const [inputText, setInputText] = useState("");
  const [inputMode, setInputMode] = useState<"text" | "form">("text");
  const [formDraft, setFormDraft] = useState<Omit<Workload, "id">>({
    provider: "OpenAI",
    model: "gpt-4o",
    monthlyRequests: 50000,
    inputTokens: 1500,
    outputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPct: 20,
    batchEligiblePct: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [zodError, setZodError] = useState<string | null>(null);
  const [alertEmail, setAlertEmail] = useState("");
  const [alertSubscribed, setAlertSubscribed] = useState(false);
  const [leadForm, setLeadForm] = useState<LeadCapturePayload>({
    email: "",
    company: "",
    role: "",
    monthlySpend: "below_50",
  });
  const [leadSaving, setLeadSaving] = useState(false);
  const [leadResult, setLeadResult] = useState<{
    success: boolean;
    message: string;
    reportUrl?: string;
  } | null>(null);
  const [publicShare, setPublicShare] = useState<{
    id: string;
    url: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [viewingPublicId, setViewingPublicId] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/report\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
  });

  const activeWorkloads = activeItem?.workloads ?? [];
  const analysis = useMemo(
    () => (activeWorkloads.length > 0 ? analyzeWorkloads(activeWorkloads) : null),
    [activeWorkloads]
  );

  const handleNewCalculation = () => {
    setActiveId(null);
    setInputText("");
    setZodError(null);
    setActiveTab("overview");
    setSidebarOpen(false);
  };

  const handleSubmitText = async (textToProcess?: string) => {
    const text = (textToProcess ?? inputText).trim();
    if (!text || isLoading) return;

    setIsLoading(true);
    setZodError(null);

    try {
      const apiResult = await extractWorkloadsAPI(text);
      const validWorkloads: Workload[] = [];

      if (!apiResult.manualFallback && apiResult.workloads.length > 0) {
        for (const draft of apiResult.workloads) {
          const parsed = WorkloadZodSchema.safeParse({
            id: draft.id ?? crypto.randomUUID(),
            provider: draft.provider ?? "OpenAI",
            model: draft.model ?? "gpt-4o",
            monthlyRequests: draft.monthlyRequests ?? 50000,
            inputTokens: draft.inputTokens ?? 1500,
            outputTokens: draft.outputTokens ?? 400,
            taskType: draft.taskType ?? "chat",
            qualityRequirement: draft.qualityRequirement ?? "good_enough",
            repeatedPrefixPct: draft.repeatedPrefixPct ?? 0,
            batchEligiblePct: draft.batchEligiblePct ?? 0,
          });
          if (parsed.success) {
            validWorkloads.push(parsed.data);
          }
        }
      }

      if (validWorkloads.length > 0) {
        const title = text.length > 42 ? `${text.slice(0, 42)}...` : text;
        saveCalculation({
          title,
          rawInput: text,
          workloads: validWorkloads,
          source: "ai",
          assumptions: apiResult.assumptions,
        });
      } else {
        // Fallback to deterministic local Zod parser + manual calculation engine
        const fallback = parseTextToWorkloadFallback(text);
        const title = text.length > 42 ? `${text.slice(0, 42)}...` : text;
        const reasonNote = apiResult.reason
          ? [`AI unavailable (${apiResult.reason}) — calculated using local Zod fallback.`]
          : ["Calculated using local Zod fallback."];
        saveCalculation({
          title,
          rawInput: text,
          workloads: [fallback.workload],
          source: "manual",
          assumptions: [...reasonNote, ...fallback.assumptions],
        });
      }

      setInputText("");
      setActiveTab("parameters");
    } catch (err) {
      const fallback = parseTextToWorkloadFallback(text);
      const title = text.length > 42 ? `${text.slice(0, 42)}...` : text;
      saveCalculation({
        title,
        rawInput: text,
        workloads: [fallback.workload],
        source: "manual",
        assumptions: [
          err instanceof Error
            ? `AI failed (${err.message}) — calculated using local Zod fallback.`
            : "AI failed — calculated using local Zod fallback.",
          ...fallback.assumptions,
        ],
      });
      setInputText("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setZodError(null);
    const parsed = WorkloadZodSchema.safeParse({
      id: crypto.randomUUID(),
      ...formDraft,
    });
    if (!parsed.success) {
      setZodError(parsed.error.issues[0]?.message ?? "Invalid form input");
      return;
    }
    const w = parsed.data;
    const summaryText = `${w.monthlyRequests.toLocaleString()} ${w.taskType} req/mo on ${w.provider} ${w.model} (${w.inputTokens} in / ${w.outputTokens} out)`;
    saveCalculation({
      title: `${w.provider} ${w.model} (${w.monthlyRequests.toLocaleString()}/mo)`,
      rawInput: summaryText,
      workloads: [w],
      source: "manual",
      assumptions: ["Entered manually via structured Zod input form."],
    });
    setInputMode("text");
    setActiveTab("overview");
  };

  const handleManualWorkloadChange = (
    workloadId: string,
    patch: Partial<Workload>
  ) => {
    if (!activeItem) return;
    const updated = activeItem.workloads.map((w) =>
      w.id === workloadId ? { ...w, ...patch } : w
    );
    const target = updated.find((w) => w.id === workloadId);
    if (target) {
      const check = WorkloadZodSchema.safeParse(target);
      if (!check.success) {
        setZodError(check.error.issues[0]?.message ?? "Invalid parameter");
      } else {
        setZodError(null);
      }
    }
    updateCalculation(activeItem.id, {
      workloads: updated,
      source: "manual",
    });
  };

  if (viewingPublicId) {
    return (
      <PublicReportPage
        reportId={viewingPublicId}
        onBackToApp={() => {
          window.history.pushState({}, "", "/");
          setViewingPublicId(null);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen bg-white text-neutral-900 antialiased">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (ChatGPT-style History & Profile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-neutral-200 bg-neutral-50 transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3.5">
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            TokenWise
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-200/60 md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={handleNewCalculation}
            className="flex w-full items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
          >
            <MessageSquarePlus className="h-4 w-4 text-neutral-600" />
            <span>New calculation</span>
          </button>
        </div>

        <div className="px-4 py-1.5 text-[11px] font-medium uppercase tracking-wider text-neutral-400">
          Saved History
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto px-2 py-1">
          {history.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-neutral-400">
              No saved calculations yet.
            </div>
          ) : (
            history.map((item) => {
              const isActive = item.id === activeId;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setActiveId(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs transition ${
                    isActive
                      ? "bg-neutral-200/75 font-medium text-neutral-900"
                      : "text-neutral-600 hover:bg-neutral-200/40 hover:text-neutral-900"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <History className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    <span className="truncate">{item.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCalculation(item.id);
                    }}
                    className="hidden rounded p-1 text-neutral-400 hover:bg-neutral-300/50 hover:text-neutral-700 group-hover:block"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Profile Footer */}
        <div className="border-t border-neutral-200 p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-white">
              <User className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-neutral-900">
                Profile
              </div>
        
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Top Header */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            {/* <span className="text-sm font-medium text-neutral-900">
              {activeItem ? activeItem.title : "AI Model Cost Calculator"}
            </span>
            {activeItem && (
              <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600">
                {activeItem.source === "ai" ? "AI + Zod" : "Manual Fallback "}
              </span>
            )} */}
            <span className="text-sm font-medium text-neutral-900">
  {activeItem ? activeItem.title : "AI Model Cost Calculator"}
</span>

{activeItem && (
  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600">
    {activeItem.source === "ai" ? "AI Generated" : "Manual Entry"}
  </span>
)}
          </div>

          {activeItem && (
            <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  activeTab === "overview"
                    ? "bg-white text-neutral-900 shadow-2xs"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Overview</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("comparison")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  activeTab === "comparison"
                    ? "bg-white text-neutral-900 shadow-2xs"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <GitCompare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Comparison</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("parameters")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  activeTab === "parameters"
                    ? "bg-white text-neutral-900 shadow-2xs"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Schema</span>
              </button>
            </div>
          )}
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
          <div className="mx-auto max-w-4xl">
            {!activeItem || !analysis ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50">
                  <Sparkles className="h-5 w-5 text-neutral-800" />
                </div>
                <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
       TokenWise – AI API Cost Intelligence Platform
                </h1>
                <p className="mt-2 max-w-md text-sm text-neutral-500">
                TokenWise helps developers and businesses track, analyze, and optimize their AI API usage. Compare leading AI models, estimate token costs, monitor usage, and identify cost-effective alternatives. Make smarter decisions about AI model selection while keeping your development costs under control.
                </p>

                <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-2.5 text-left">
                  {EXAMPLE_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSubmitText(prompt)}
                      className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* User Prompt Echo */}
                <div className="flex justify-end">
                  <div className="max-w-2xl rounded-2xl bg-neutral-100 px-4 py-2.5 text-sm text-neutral-800">
                    {activeItem.rawInput}
                  </div>
                </div>

                {/* Assumptions / Fallback Info */}
                {activeItem.assumptions.length > 0 && (
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs text-neutral-600">
                    <div className="mb-1 flex items-center gap-1.5 font-medium text-neutral-800">
                      <CheckCircle2 className="h-3.5 w-3.5 text-neutral-700" />
                      <span>Extraction & Validation Notes</span>
                    </div>
                   
                  </div>
                )}

                {activeTab === "overview" && (
                  <div className="space-y-6">
                    <SummaryCards
                      currentMonthlyCost={analysis.currentMonthlyCost}
                      optimizedMonthlyCost={analysis.optimizedMonthlyCost}
                      monthlySavings={analysis.monthlySavings}
                      reductionPct={analysis.reductionPct}
                      annualSavings={analysis.annualSavings}
                    />

                    {/* Per-Line Breakdown */}
                    <div className="rounded-xl border border-neutral-200 bg-white p-5">
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Per-Line Breakdown
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Current model & cost → recommended change → monthly savings
                      </p>
                      <div className="mt-4 divide-y divide-neutral-100">
                        {analysis.workloads.map((item, idx) => (
                          <div
                            key={item.workload.id}
                            className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                          >
                            <div className="space-y-0.5">
                              <div className="text-xs font-semibold text-neutral-900">
                                Line {idx + 1}: {item.workload.provider} / {item.workload.model} ($
                                {item.currentCost.toFixed(2)}/mo) →{" "}
                                <span className="underline decoration-neutral-400 underline-offset-2">
                                  {item.recommendedModel.provider} / {item.recommendedModel.name}
                                </span>
                              </div>
                              <div className="text-xs text-neutral-500">
                                {item.topModels.find((m) => m.badge === "Recommended")?.reason ??
                                  "Optimized for your task type and quality requirement."}
                              </div>
                            </div>
                            <div className="shrink-0 text-right">
                              <div className="text-sm font-semibold text-neutral-900">
                                -${item.savings.total.toFixed(2)}/mo
                              </div>
                              <div className="text-[11px] text-neutral-500">
                                Est. ${item.optimizedCost.toFixed(2)}/mo
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <SavingsChart
                      currentMonthlyCost={analysis.currentMonthlyCost}
                      optimizedMonthlyCost={analysis.optimizedMonthlyCost}
                      levers={analysis.levers}
                    />

                    {/* Conditional CTA: >$1,000/mo Meterline vs <$50/mo Already Efficient */}
                    {analysis.monthlySavings > 1000 && (
                      <div className="rounded-xl border border-neutral-900 bg-neutral-900 p-5 text-white">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div>
                            <div className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                              High-Impact Opportunity
                            </div>
                            <h3 className="mt-1 text-base font-semibold text-white">
                              Capture even more with Meterline
                            </h3>
                            <p className="mt-1 text-xs text-neutral-300">
                              With ${analysis.monthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo in
                              identified savings, Meterline&apos;s flat 20% committed capacity and automated
                              routing can lock in additional margin without code rewrites.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("comparison")}
                            className="shrink-0 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-200"
                          >
                            View Model Options
                          </button>
                        </div>
                      </div>
                    )}

                    {analysis.monthlySavings < 50 && (
                      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                        <h3 className="text-sm font-semibold text-neutral-900">
                          Your stack is already cost-efficient
                        </h3>
                        <p className="mt-1 text-xs text-neutral-600">
                          Estimated savings are under $50/mo—we won&apos;t invent savings where none exist.
                          Leave your email and we&apos;ll notify you when provider prices drop for your stack.
                        </p>
                        {alertSubscribed ? (
                          <div className="mt-3 text-xs font-medium text-neutral-800">
                            Subscribed ({alertEmail}). We&apos;ll notify you on price drops.
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (alertEmail.trim()) setAlertSubscribed(true);
                            }}
                            className="mt-3 flex max-w-md gap-2"
                          >
                            <input
                              type="email"
                              required
                              value={alertEmail}
                              onChange={(e) => setAlertEmail(e.target.value)}
                              placeholder="you@company.com"
                              className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
                            >
                              Tell me when prices drop
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Save & Email Report (Lead Capture) */}
                    <div className="rounded-xl border border-neutral-200 bg-white p-5">
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Save &amp; Email Report
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Save this analysis to Supabase and receive a secure 7-day report link via email.
                      </p>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!leadForm.email.trim() || leadSaving) return;
                          setLeadSaving(true);
                          setLeadResult(null);
                          const res = await saveLeadAndReportAPI(leadForm, {
                            title: activeItem.title,
                            currentMonthlyCost: analysis.currentMonthlyCost,
                            optimizedMonthlyCost: analysis.optimizedMonthlyCost,
                            monthlySavings: analysis.monthlySavings,
                            annualSavings: analysis.annualSavings,
                            workloads: activeItem.workloads,
                          });
                          setLeadSaving(false);
                          if (res.success) {
                            setLeadResult({
                              success: true,
                              message: res.emailSent
                                ? "Report saved and emailed!"
                                : "Report saved! (Email not sent—check Resend config.)",
                              reportUrl: res.reportUrl,
                            });
                          } else {
                            setLeadResult({
                              success: false,
                              message: res.error ?? "Failed to save report.",
                            });
                          }
                        }}
                        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                      >
                        <input
                          type="email"
                          required
                          value={leadForm.email}
                          onChange={(e) =>
                            setLeadForm((p) => ({ ...p, email: e.target.value }))
                          }
                          placeholder="Email address *"
                          className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={leadForm.company}
                          onChange={(e) =>
                            setLeadForm((p) => ({ ...p, company: e.target.value }))
                          }
                          placeholder="Company name"
                          className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={leadForm.role}
                          onChange={(e) =>
                            setLeadForm((p) => ({ ...p, role: e.target.value }))
                          }
                          placeholder="Job role"
                          className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                        />
                        <select
                          value={leadForm.monthlySpend}
                          onChange={(e) =>
                            setLeadForm((p) => ({
                              ...p,
                              monthlySpend: e.target.value as LeadCapturePayload["monthlySpend"],
                            }))
                          }
                          className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                        >
                          <option value="below_50">Below $50/mo</option>
                          <option value="50_200">$50–$200/mo</option>
                          <option value="200_1000">$200–$1,000/mo</option>
                          <option value="1000_5000">$1,000–$5,000/mo</option>
                          <option value="above_5000">Above $5,000/mo</option>
                        </select>
                        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="submit"
                            disabled={leadSaving}
                            className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-700 disabled:bg-neutral-300"
                          >
                            {leadSaving ? "Saving..." : "Save & Email Report"}
                          </button>
                          {leadResult && (
                            <span
                              className={`text-xs ${
                                leadResult.success ? "text-neutral-800" : "text-red-600"
                              }`}
                            >
                              {leadResult.message}
                            </span>
                          )}
                        </div>
                      </form>
                    </div>

                    {/* Share Public Report (Growth Loop) */}
                    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-neutral-900">
                            Share Public Report
                          </h3>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            Generates a sanitized public URL (hides email, company, and personal info).
                          </p>
                        </div>
                        {!publicShare ? (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await createPublicReportAPI({
                                currentMonthlyCost: analysis.currentMonthlyCost,
                                optimizedMonthlyCost: analysis.optimizedMonthlyCost,
                                monthlySavings: analysis.monthlySavings,
                                workloads: analysis.workloads.map((w) => ({
                                  provider: w.workload.provider,
                                  currentModel: w.workload.model,
                                  recommendedProvider: w.recommendedModel.provider,
                                  recommendedModel: w.recommendedModel.name,
                                  monthlyRequests: w.workload.monthlyRequests,
                                  inputTokens: w.workload.inputTokens,
                                  outputTokens: w.workload.outputTokens,
                                  currentCost: w.currentCost,
                                  optimizedCost: w.optimizedCost,
                                  savings: w.savings.total,
                                  reason:
                                    w.topModels.find((m) => m.badge === "Recommended")?.reason ??
                                    "Optimized for task type and quality.",
                                })),
                              });
                              if (res.success && res.publicId && res.publicUrl) {
                                setPublicShare({ id: res.publicId, url: res.publicUrl });
                              }
                            }}
                            className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-700"
                          >
                            Generate Public Link
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(publicShare.url);
                                setCopiedLink(true);
                                setTimeout(() => setCopiedLink(false), 2000);
                              }}
                              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
                            >
                              {copiedLink ? "Copied!" : "Copy Public Link"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                window.history.pushState({}, "", `/report/${publicShare.id}`);
                                setViewingPublicId(publicShare.id);
                              }}
                              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
                            >
                              Preview Public Report
                            </button>
                            <a
                              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicShare.url)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
                            >
                              Share on LinkedIn
                            </a>
                            <a
                              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`We could save $${analysis.monthlySavings.toFixed(0)}/mo on AI APIs using TokenWise:`)}&url=${encodeURIComponent(publicShare.url)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
                            >
                              Share on X
                            </a>
                            <button
                              type="button"
                              onClick={async () => {
                                await disablePublicReportAPI(publicShare.id);
                                setPublicShare(null);
                              }}
                              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Disable Public Link
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "comparison" && (
                  <ComparisonTable workloads={analysis.workloads} />
                )}

                {activeTab === "parameters" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
                      <div className="text-xs text-neutral-600">
                        Review & edit extracted Zod parameters before calculating.
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const newLine: Workload = {
                              id: crypto.randomUUID(),
                              provider: "OpenAI",
                              model: "gpt-4o-mini",
                              monthlyRequests: 25000,
                              inputTokens: 1000,
                              outputTokens: 300,
                              taskType: "summarization",
                              qualityRequirement: "good_enough",
                              repeatedPrefixPct: 0,
                              batchEligiblePct: 50,
                            };
                            updateCalculation(activeItem.id, {
                              workloads: [...activeItem.workloads, newLine],
                            });
                          }}
                          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
                        >
                          + Add workload line
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("overview")}
                          className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
                        >
                          Confirm & Calculate
                        </button>
                      </div>
                    </div>
                    {zodError && (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        Zod validation error: {zodError}
                      </div>
                    )}
                    {activeItem.workloads.map((w, idx) => (
                      <div
                        key={w.id}
                        className="rounded-xl border border-neutral-200 bg-white p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-neutral-900">
                            Workload {idx + 1} 
                          </h3>
                          <span className="text-xs text-neutral-500">
                            Auto-recalculates on edit
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Provider
                            </span>
                            <select
                              value={w.provider === "Google Gemini" ? "Google" : w.provider}
                              onChange={(e) => {
                                const nextProvider = e.target.value as AIProviderKey;
                                const models = getModelsForProvider(nextProvider);
                                handleManualWorkloadChange(w.id, {
                                  provider: nextProvider as ProviderName,
                                  model: models[0]?.id ?? w.model,
                                });
                              }}
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            >
                              {PROVIDERS.map((p) => (
                                <option key={p} value={p}>
                                  {p}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Model
                            </span>
                            <select
                              value={w.model}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  model: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            >
                              {getModelsForProvider(w.provider).map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Monthly Requests
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={w.monthlyRequests}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  monthlyRequests: Number(e.target.value) || 1,
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            />
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Input Tokens / Req
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={w.inputTokens}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  inputTokens: Number(e.target.value) || 1,
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            />
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Output Tokens / Req
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={w.outputTokens}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  outputTokens: Number(e.target.value) || 1,
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            />
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Task Type
                            </span>
                            <select
                              value={w.taskType}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  taskType: e.target.value as TaskType,
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            >
                              {TASK_TYPES.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Quality Requirement
                            </span>
                            <select
                              value={w.qualityRequirement}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  qualityRequirement: e.target
                                    .value as QualityRequirement,
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            >
                              {QUALITY_OPTIONS.map((q) => (
                                <option key={q} value={q}>
                                  {q.replace("_", " ")}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Repeated Prefix (%)
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={w.repeatedPrefixPct}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  repeatedPrefixPct: Math.min(
                                    100,
                                    Math.max(0, Number(e.target.value) || 0)
                                  ),
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            />
                          </label>

                          <label className="block text-xs">
                            <span className="mb-1 block font-medium text-neutral-600">
                              Batch Eligible (%)
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={w.batchEligiblePct}
                              onChange={(e) =>
                                handleManualWorkloadChange(w.id, {
                                  batchEligiblePct: Math.min(
                                    100,
                                    Math.max(0, Number(e.target.value) || 0)
                                  ),
                                })
                              }
                              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* Bottom ChatGPT-style Input Bar */}
        <footer className="shrink-0 border-t border-neutral-200 bg-white px-4 py-3 md:px-6">
          <div className="mx-auto max-w-4xl">
            <div className="mb-2 flex items-center justify-between">
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setInputMode("text")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    inputMode === "text"
                      ? "bg-white text-neutral-900 shadow-2xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  Text Prompt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (inputText.trim()) {
                      try {
                        const { workload } = parseTextToWorkloadFallback(inputText.trim());
                        const { id: _id, ...rest } = workload;
                        setFormDraft(rest);
                      } catch {
                        // Keep existing formDraft if text cannot be parsed
                      }
                    }
                    setInputMode("form");
                  }}
                  className={`rounded-md px-2.5 py-1 transition ${
                    inputMode === "form"
                      ? "bg-white text-neutral-900 shadow-2xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  Input Form
                </button>
              </div>
              {zodError && inputMode === "form" && (
                <span className="text-[11px] text-red-600">{zodError}</span>
              )}
            </div>

            {inputMode === "text" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmitText();
                }}
                className="flex items-end gap-2 rounded-2xl border border-neutral-300 bg-white px-4 py-2.5 shadow-2xs focus-within:border-neutral-900"
              >
                <textarea
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmitText();
                    }
                  }}
                  placeholder="Describe your workload (e.g., 100k support tickets/mo on GPT-4o, 1500 in / 400 out tokens)..."
                  className="max-h-32 flex-1 resize-none bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading || inputText.trim().length < 5}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition hover:bg-neutral-700 disabled:bg-neutral-200 disabled:text-neutral-400"
                  title="Calculate"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleSubmitForm}
                className="rounded-2xl border border-neutral-300 bg-white p-4 shadow-2xs"
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  <label className="block text-[11px]">
                    <span className="mb-1 block font-medium text-neutral-600">Provider</span>
                    <select
                      value={formDraft.provider}
                      onChange={(e) => {
                        const nextProvider = e.target.value as AIProviderKey;
                        const models = getModelsForProvider(nextProvider);
                        setFormDraft((p) => ({
                          ...p,
                          provider: nextProvider as ProviderName,
                          model: models[0]?.id ?? p.model,
                        }));
                      }}
                      className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    >
                      {PROVIDERS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-[11px]">
                    <span className="mb-1 block font-medium text-neutral-600">Model</span>
                    <select
                      value={formDraft.model}
                      onChange={(e) =>
                        setFormDraft((p) => ({ ...p, model: e.target.value }))
                      }
                      className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    >
                      {getModelsForProvider(formDraft.provider).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-[11px]">
                    <span className="mb-1 block font-medium text-neutral-600">Req / Month</span>
                    <input
                      type="number"
                      min={1}
                      value={formDraft.monthlyRequests}
                      onChange={(e) =>
                        setFormDraft((p) => ({
                          ...p,
                          monthlyRequests: Number(e.target.value) || 1,
                        }))
                      }
                      className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    />
                  </label>

                  <label className="block text-[11px]">
                    <span className="mb-1 block font-medium text-neutral-600">Input Tokens</span>
                    <input
                      type="number"
                      min={1}
                      value={formDraft.inputTokens}
                      onChange={(e) =>
                        setFormDraft((p) => ({
                          ...p,
                          inputTokens: Number(e.target.value) || 1,
                        }))
                      }
                      className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    />
                  </label>

                  <label className="block text-[11px]">
                    <span className="mb-1 block font-medium text-neutral-600">Output Tokens</span>
                    <input
                      type="number"
                      min={1}
                      value={formDraft.outputTokens}
                      onChange={(e) =>
                        setFormDraft((p) => ({
                          ...p,
                          outputTokens: Number(e.target.value) || 1,
                        }))
                      }
                      className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <select
                      value={formDraft.taskType}
                      onChange={(e) =>
                        setFormDraft((p) => ({
                          ...p,
                          taskType: e.target.value as TaskType,
                        }))
                      }
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-none"
                    >
                      {TASK_TYPES.map((t) => (
                        <option key={t} value={t}>
                          Task: {t}
                        </option>
                      ))}
                    </select>
                    <select
                      value={formDraft.qualityRequirement}
                      onChange={(e) =>
                        setFormDraft((p) => ({
                          ...p,
                          qualityRequirement: e.target.value as QualityRequirement,
                        }))
                      }
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-none"
                    >
                      {QUALITY_OPTIONS.map((q) => (
                        <option key={q} value={q}>
                          Quality: {q.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="rounded-lg bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-700"
                  >
                    Calculate
                  </button>
                </div>
              </form>
            )}

           
          </div>
        </footer>
      </div>
    </div>
  );
}
