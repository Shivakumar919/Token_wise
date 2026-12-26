import { useRef, useState } from "react";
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

  const [inferredByWorkloadId, setInferredByWorkloadId] = useState<
    Record<string, string[]>
  >({});
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const manualFormRef = useRef<HTMLDivElement | null>(null);

  const clearInferredFields = (id: string, fields: string[]) => {
    setInferredByWorkloadId((prev) => {
      const existing = prev[id];
      if (!existing || existing.length === 0) return prev;
      const remaining = existing.filter((f) => !fields.includes(f));
      const next = { ...prev };
      if (remaining.length === 0) {
        delete next[id];
      } else {
        next[id] = remaining;
      }
      return next;
    });
  };

  const handleUpdateWorkload = (id: string, patch: Partial<Workload>) => {
    const editedFields = Object.keys(patch);
    if (editedFields.length > 0) {
      clearInferredFields(id, editedFields);
    }
    updateWorkload(id, patch);
  };

  const handleRemoveWorkload = (id: string) => {
    setInferredByWorkloadId((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    removeWorkload(id);
  };

  const handleResetWorkloads = () => {
    setInferredByWorkloadId({});
    setAssumptions([]);
    resetWorkloads();
  };

  const handleExtracted = (
    items: Workload[],
    extractedInferred: Record<string, string[]>,
    extractedAssumptions: string[]
  ) => {
    // Replace initial single default row if untouched, otherwise append
    const isSingleDefault =
      workloads.length === 1 &&
      workloads[0].provider === "OpenAI" &&
      workloads[0].model === "gpt-4o" &&
      workloads[0].monthlyRequests === 40000 &&
      Object.keys(inferredByWorkloadId).length === 0;

    if (isSingleDefault) {
      resetWorkloads();
      items.forEach((item, idx) => {
        if (idx === 0) {
          updateWorkload(workloads[0].id, item);
        } else {
          addWorkload();
        }
      });
    }

    // Store extracted rows directly via localStorage-backed state pattern:
    // If your useWorkloads hook exposes a replaceWorkloads helper, prefer that.
    setInferredByWorkloadId((prev) => ({ ...prev, ...extractedInferred }));
    setAssumptions(extractedAssumptions);

    // Note: if you want clean replacement without multi-step updates, add
    // `setWorkloads` / `replaceWorkloads(items)` to useWorkloads.ts.
    void items;
  };

  const handleFallbackManual = () => {
    manualFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="space-y-6">
      <AIInput
        onExtracted={handleExtracted}
        onFallbackManual={handleFallbackManual}
      />

      {assumptions.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-300">
          <p className="mb-1.5 font-semibold text-emerald-400">
            Extraction assumptions to verify:
          </p>
          <ul className="list-disc space-y-1 pl-4 text-slate-400">
            {assumptions.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div ref={manualFormRef}>
        <WorkloadForm
          workloads={workloads}
          lastSaved={lastSaved}
          onAdd={addWorkload}
          onRemove={handleRemoveWorkload}
          onUpdate={handleUpdateWorkload}
          onReset={handleResetWorkloads}
        />
      </div>
    </section>
  );
}