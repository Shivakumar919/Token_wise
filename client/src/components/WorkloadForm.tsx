import { Plus, RotateCcw, Trash2 } from "lucide-react";
import type { QualityRequirement, TaskType, Workload } from "../types/workload";
import { ModelSelector } from "./ModelSelector.tsx";

interface Props {
  workloads: Workload[];
  lastSaved: string | null;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Workload>) => void;
  onReset: () => void;
}

export function WorkloadForm({ workloads, lastSaved, onAdd, onRemove, onUpdate, onReset }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-white">Your AI Workloads</h2>
          <p className="text-xs text-slate-400">
            {lastSaved ? `Auto-saved locally at ${lastSaved}` : "Changes save automatically"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" /> Add Workload
          </button>
        </div>
      </div>

      {workloads.map((w, index) => (
        <div
          key={w.id}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-400">Workload #{index + 1}</span>
            <button
              type="button"
              onClick={() => onRemove(w.id)}
              disabled={workloads.length === 1}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>

          <ModelSelector
            provider={w.provider}
            model={w.model}
            onChange={(provider, model) => onUpdate(w.id, { provider, model })}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Monthly Requests</span>
              <input
                type="number"
                min={1}
                value={w.monthlyRequests}
                onChange={(e) =>
                  onUpdate(w.id, { monthlyRequests: Math.max(1, Number(e.target.value)) })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Input Tokens / Req</span>
              <input
                type="number"
                min={0}
                value={w.inputTokens}
                onChange={(e) =>
                  onUpdate(w.id, { inputTokens: Math.max(0, Number(e.target.value)) })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Output Tokens / Req</span>
              <input
                type="number"
                min={0}
                value={w.outputTokens}
                onChange={(e) =>
                  onUpdate(w.id, { outputTokens: Math.max(0, Number(e.target.value)) })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Task Type</span>
              <select
                value={w.taskType}
                onChange={(e) => onUpdate(w.id, { taskType: e.target.value as TaskType })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              >
                <option value="chat">Chat / Support</option>
                <option value="classification">Classification</option>
                <option value="summarization">Summarization</option>
                <option value="extraction">Extraction</option>
                <option value="code">Code Generation</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Quality Req.</span>
              <select
                value={w.qualityRequirement}
                onChange={(e) =>
                  onUpdate(w.id, { qualityRequirement: e.target.value as QualityRequirement })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              >
                <option value="good_enough">Good enough is fine</option>
                <option value="strict">Strict parity</option>
                <option value="frontier">Frontier only</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Repeated Prefix (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={w.repeatedPrefixPct}
                onChange={(e) =>
                  onUpdate(w.id, {
                    repeatedPrefixPct: Math.min(100, Math.max(0, Number(e.target.value))),
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>

            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-300">Batch Eligible (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={w.batchEligiblePct}
                onChange={(e) =>
                  onUpdate(w.id, {
                    batchEligiblePct: Math.min(100, Math.max(0, Number(e.target.value))),
                  })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
              />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}