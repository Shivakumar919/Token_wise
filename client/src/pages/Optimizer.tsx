import { useState } from "react";
import { Sparkles } from "lucide-react";
import { AIInput } from "../components/AIInput";
import { WorkloadForm } from "../components/WorkloadForm";
import { useWorkloads } from "../hooks/useWorkloads";
import type { Workload } from "../types/workload";

export function Optimizer() {
  const {
    workloads,
    lastSaved,
    addWorkload,
    removeWorkload,
    updateWorkload,
    resetWorkloads,
  } = useWorkloads();

  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [inferredById, setInferredById] = useState<Record<string, string[]>>({});
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);

  const handleExtracted = (
    items: Workload[],
    inferredByWorkloadId: Record<string, string[]>,
    extractedAssumptions: string[]
  ) => {
    setFallbackReason(null);
    setInferredById(inferredByWorkloadId);
    setAssumptions(extractedAssumptions);

    items.forEach((item, index) => {
      if (index === 0 && workloads.length === 1) {
        updateWorkload(workloads[0].id, item);
      } else {
        addWorkload();
      }
    });
  };

  const inferredCount = Object.values(inferredById).reduce(
    (sum, fields) => sum + fields.length,
    0
  );

  return (
    <section className="space-y-6">
      <AIInput
        onExtracted={handleExtracted}
        onFallbackManual={(reason) => {
          setFallbackReason(reason);
          setAssumptions([]);
        }}
      />

      {fallbackReason && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {fallbackReason}
        </div>
      )}

      {(assumptions.length > 0 || inferredCount > 0) && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 space-y-1.5">
          <div className="flex items-center gap-2 font-medium text-slate-900">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>AI Extraction Summary</span>
            {inferredCount > 0 && (
              <span className="ml-auto rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                {inferredCount} inferred field{inferredCount === 1 ? "" : "s"}
              </span>
            )}
          </div>
          {assumptions.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-slate-600 space-y-0.5">
              {assumptions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <WorkloadForm
        workloads={workloads}
        lastSaved={lastSaved}
        onAdd={addWorkload}
        onRemove={removeWorkload}
        onUpdate={updateWorkload}
        onReset={resetWorkloads}
      />
    </section>
  );
}
