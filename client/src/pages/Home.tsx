interface Props {
  onStartOptimizer: () => void;
}

export function Home({ onStartOptimizer }: Props) {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
      <h1 className="text-3xl font-bold tracking-tight text-white">
        Cut your monthly LLM API spend without hurting quality.
      </h1>
      <p className="max-w-2xl text-sm text-slate-400">
        TokenWise audits model downgrades, prompt caching, batching, smart routing, and committed
        capacity using deterministic pricing math.
      </p>
      <button
        type="button"
        onClick={onStartOptimizer}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
      >
        Open Workload Optimizer
      </button>
    </section>
  );
}