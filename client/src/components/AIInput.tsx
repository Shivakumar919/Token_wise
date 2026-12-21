import { useState } from "react";
import { AlertTriangle, Sparkles, X } from "lucide-react";
import { extractWorkloadsAPI } from "../services/api";
import type {
  ProviderName,
  QualityRequirement,
  TaskType,
  Workload,
} from "../types/workload";

const MAX_CHARS = 2000;

const VALID_PROVIDERS: ProviderName[] = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
];

const VALID_TASKS: TaskType[] = [
  "chat",
  "classification",
  "summarization",
  "extraction",
  "code",
  "other",
];

const VALID_QUALITIES: QualityRequirement[] = [
  "frontier",
  "good_enough",
  "strict",
];

interface Props {
  onExtracted: (
    items: Workload[],
    inferredByWorkloadId: Record<string, string[]>,
    assumptions: string[]
  ) => void;
  onFallbackManual: (reason: string) => void;
}

export function AIInput({ onExtracted, onFallbackManual }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);

  const trimmedLength = text.trim().length;
  const isOverLimit = text.length > MAX_CHARS;

  const handleAnalyze = async () => {
    if (trimmedLength < 5 || isOverLimit || loading) return;

    setLoading(true);
    setFallbackMessage(null);

    try {
      const result = await extractWorkloadsAPI(text);

      if (result.manualFallback || result.workloads.length === 0) {
        const message =
          result.reason ??
          "AI extraction is unavailable. Switch to the manual form below.";
        setFallbackMessage(message);
        onFallbackManual(message);
        return;
      }

      const inferredByWorkloadId: Record<string, string[]> = {};
      const mapped: Workload[] = result.workloads.map((draft) => {
        const id = crypto.randomUUID();
        inferredByWorkloadId[id] = Array.isArray(draft.inferredFields)
          ? [...draft.inferredFields]
          : [];

        const provider: ProviderName =
          draft.provider && VALID_PROVIDERS.includes(draft.provider)
            ? draft.provider
            : "OpenAI";

        const taskType: TaskType =
          draft.taskType && VALID_TASKS.includes(draft.taskType)
            ? draft.taskType
            : "chat";

        const qualityRequirement: QualityRequirement =
          draft.qualityRequirement &&
          VALID_QUALITIES.includes(draft.qualityRequirement)
            ? draft.qualityRequirement
            : "good_enough";

        return {
          id,
          provider,
          model: draft.model?.trim() || "gpt-4o",
          monthlyRequests:
            typeof draft.monthlyRequests === "number" && draft.monthlyRequests > 0
              ? Math.round(draft.monthlyRequests)
              : 10000,
          inputTokens:
            typeof draft.inputTokens === "number" && draft.inputTokens >= 0
              ? Math.round(draft.inputTokens)
              : 1000,
          outputTokens:
            typeof draft.outputTokens === "number" && draft.outputTokens >= 0
              ? Math.round(draft.outputTokens)
              : 300,
          taskType,
          qualityRequirement,
          repeatedPrefixPct:
            typeof draft.repeatedPrefixPct === "number"
              ? Math.min(100, Math.max(0, draft.repeatedPrefixPct))
              : 0,
          batchEligiblePct:
            typeof draft.batchEligiblePct === "number"
              ? Math.min(100, Math.max(0, draft.batchEligiblePct))
              : 0,
        };
      });

      onExtracted(mapped, inferredByWorkloadId, result.assumptions);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">
            AI Workload Extraction
          </h2>
          <p className="text-xs text-slate-400">
            Describe usage in plain English. Gemini extracts JSON; you can review
            and edit every field.
          </p>
        </div>
        <span
          className={`text-xs font-mono ${
            isOverLimit ? "text-rose-400" : "text-slate-400"
          }`}
        >
          {text.length} / {MAX_CHARS}
        </span>
      </div>

      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Example: 40,000 support chats/month (2,000 in, 500 out) on GPT-4o, plus 200,000 ticket classifications."
        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
      />

      {fallbackMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-2.5 text-xs text-amber-200"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-medium text-amber-100">
                Switched to manual workload form
              </p>
              <p className="text-amber-200/90">{fallbackMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFallbackMessage(null)}
            aria-label="Dismiss fallback notice"
            className="rounded p-0.5 text-amber-300 hover:bg-amber-900/50"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          {trimmedLength < 5 ? "Enter at least 5 characters" : "Ready to analyze"}
        </span>
        <button
          type="button"
          disabled={loading || trimmedLength < 5 || isOverLimit}
          onClick={handleAnalyze}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? "Analyzing..." : "Analyze with AI"}
        </button>
      </div>
    </div>
  );
}