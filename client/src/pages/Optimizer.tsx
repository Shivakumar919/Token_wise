import { WorkloadForm } from "../components/WorkloadForm";
import { useWorkloads } from "../hooks/useWorkloads";

export function Optimizer() {
  const { workloads, lastSaved, addWorkload, removeWorkload, updateWorkload, resetWorkloads } =
    useWorkloads();

  return (
    <section className="space-y-6">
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