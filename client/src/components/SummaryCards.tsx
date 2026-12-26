import { DollarSign, TrendingDown, PiggyBank, Calendar } from "lucide-react";

interface Props {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  reductionPct: number;
  annualSavings: number;
}

export function SummaryCards({
  currentMonthlyCost,
  optimizedMonthlyCost,
  monthlySavings,
  reductionPct,
  annualSavings,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
          <span>Current monthly cost</span>
          <DollarSign className="h-4 w-4 text-neutral-400" />
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
          ${currentMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </div>
        <div className="mt-1 text-xs text-neutral-500">Before optimization</div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
          <span>Optimized monthly cost</span>
          <TrendingDown className="h-4 w-4 text-neutral-400" />
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
          ${optimizedMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </div>
        <div className="mt-1 text-xs text-neutral-500">After optimization</div>
      </div>

      <div className="rounded-xl border border-neutral-900 bg-neutral-900 p-4 text-white">
        <div className="flex items-center justify-between text-xs font-medium text-neutral-300">
          <span>Monthly savings</span>
          <PiggyBank className="h-4 w-4 text-neutral-300" />
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-white">
          ${monthlySavings.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </div>
        <div className="mt-1 text-xs text-neutral-300">
          {reductionPct.toFixed(0)}% reduction
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
          <span>Annual savings</span>
          <Calendar className="h-4 w-4 text-neutral-400" />
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
          ${annualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
        </div>
        <div className="mt-1 text-xs text-neutral-500">12-month projection</div>
      </div>
    </div>
  );
}
