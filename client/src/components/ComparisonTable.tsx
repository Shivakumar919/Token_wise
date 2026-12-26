import type { WorkloadAnalysis } from "../services/costEngine";

interface Props {
  workloads: WorkloadAnalysis[];
}

const BADGE_STYLES: Record<string, string> = {
  "Current model": "bg-neutral-100 text-neutral-700 border-neutral-200",
  Recommended: "bg-neutral-900 text-white border-neutral-900",
  "Best value": "bg-neutral-100 text-neutral-800 border-neutral-300",
  "Lowest cost": "bg-neutral-50 text-neutral-600 border-neutral-200",
};

export function ComparisonTable({ workloads }: Props) {
  return (
    <div className="space-y-4">
      {workloads.map((item, idx) => (
        <div
          key={item.workload.id}
          className="rounded-xl border border-neutral-200 bg-white p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">
                Workload {idx + 1}: {item.workload.provider} / {item.workload.model}
              </h3>
              <p className="text-xs capitalize text-neutral-500">
                {item.workload.taskType} • {item.workload.monthlyRequests.toLocaleString()} req/mo • Quality:{" "}
                {item.workload.qualityRequirement.replace("_", " ")}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-neutral-500">Current monthly</div>
              <div className="text-sm font-semibold text-neutral-900">
                ${item.currentCost.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th className="py-2 pr-3 font-medium">Model</th>
                  <th className="py-2 pr-3 font-medium">Tier</th>
                  <th className="py-2 pr-3 font-medium">Input / 1M</th>
                  <th className="py-2 pr-3 font-medium">Output / 1M</th>
                  <th className="py-2 pr-3 font-medium">Est. Monthly</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 font-medium">Tradeoff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {item.topModels.map((opt) => (
                  <tr key={opt.modelId} className="text-neutral-700">
                    <td className="py-2.5 pr-3 font-medium text-neutral-900">
                      {opt.provider} • {opt.modelName}
                    </td>
                    <td className="py-2.5 pr-3 capitalize text-neutral-500">{opt.tier}</td>
                    <td className="py-2.5 pr-3 text-neutral-600">${opt.inputPer1M.toFixed(3)}</td>
                    <td className="py-2.5 pr-3 text-neutral-600">${opt.outputPer1M.toFixed(3)}</td>
                    <td className="py-2.5 pr-3 font-semibold text-neutral-900">
                      ${opt.monthlyCost.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          BADGE_STYLES[opt.badge] ?? "bg-neutral-100 text-neutral-700 border-neutral-200"
                        }`}
                      >
                        {opt.badge}
                      </span>
                    </td>
                    <td className="py-2.5 text-neutral-500">{opt.tradeoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
