interface Props {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  levers: {
    modelDowngrade: number;
    caching: number;
    batching: number;
    routing: number;
  };
}

export function SavingsChart({
  currentMonthlyCost,
  optimizedMonthlyCost,
  levers,
}: Props) {
  const maxCost = Math.max(currentMonthlyCost, optimizedMonthlyCost, 1);
  const currentPct = (currentMonthlyCost / maxCost) * 100;
  const optimizedPct = (optimizedMonthlyCost / maxCost) * 100;

  const committedCapacitySavings = optimizedMonthlyCost * 0.2;
  const leverItems = [
    { label: "1. Model downgrade", value: levers.modelDowngrade, color: "bg-neutral-900" },
    { label: "2. Prompt caching", value: levers.caching, color: "bg-neutral-700" },
    { label: "3. Batch pricing", value: levers.batching, color: "bg-neutral-500" },
    { label: "4. Smart routing", value: levers.routing, color: "bg-neutral-400" },
    { label: "5. Committed capacity (20% off)", value: committedCapacitySavings, color: "bg-neutral-300" },
  ];
  const maxLever = Math.max(...leverItems.map((i) => i.value), 1);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-neutral-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-neutral-900">Monthly Spend Comparison</h3>
        <p className="mt-0.5 text-xs text-neutral-500">Current vs. optimized architecture</p>

        <div className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-neutral-600">Current spend</span>
              <span className="font-semibold text-neutral-900">
                ${currentMonthlyCost.toFixed(2)}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-neutral-400 transition-all"
                style={{ width: `${currentPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-neutral-600">Optimized spend</span>
              <span className="font-semibold text-neutral-900">
                ${optimizedMonthlyCost.toFixed(2)}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-neutral-900 transition-all"
                style={{ width: `${optimizedPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-neutral-900">Savings Breakdown by Lever</h3>
        <p className="mt-0.5 text-xs text-neutral-500">Estimated monthly impact per optimization</p>

        <div className="mt-5 space-y-3">
          {leverItems.map((item) => {
            const pct = (item.value / maxLever) * 100;
            return (
              <div key={item.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-neutral-600">{item.label}</span>
                  <span className="font-medium text-neutral-900">
                    ${item.value.toFixed(2)}/mo
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
