import { MODEL_CATALOG, PROVIDERS } from "../data/modelCatalog";
import type { ProviderName } from "../types/workload";
interface Props {
  provider: ProviderName;
  model: string;
  onChange: (provider: ProviderName, model: string) => void;
}

export function ModelSelector({ provider, model, onChange }: Props) {
  const models = MODEL_CATALOG[provider];

  const handleProviderChange = (nextProvider: ProviderName) => {
    onChange(nextProvider, MODEL_CATALOG[nextProvider][0].id);
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-300">Provider</span>
        <select
          value={provider}
          onChange={(e) => handleProviderChange(e.target.value as ProviderName)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
        >
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-slate-300">Model</span>
        <select
          value={model}
          onChange={(e) => onChange(provider, e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.tier})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}