import { useEffect, useState } from "react";
import type { Workload } from "../types/workload";

const STORAGE_KEY = "tokenwise:workloads:v1";

export const createEmptyWorkload = (): Workload => ({
  id: crypto.randomUUID(),
  provider: "OpenAI",
  model: "gpt-4o",
  monthlyRequests: 40000,
  inputTokens: 2000,
  outputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixPct: 40,
  batchEligiblePct: 30,
});

function loadInitialWorkloads(): Workload[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createEmptyWorkload()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Recover cleanly from malformed storage
  }
  return [createEmptyWorkload()];
}

export function useWorkloads() {
  const [workloads, setWorkloads] = useState<Workload[]>(loadInitialWorkloads);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    setLastSaved(new Date().toLocaleTimeString());
  }, [workloads]);

  const addWorkload = () => setWorkloads((prev) => [...prev, createEmptyWorkload()]);
  const removeWorkload = (id: string) =>
    setWorkloads((prev) => (prev.length > 1 ? prev.filter((w) => w.id !== id) : prev));
  const updateWorkload = (id: string, patch: Partial<Workload>) =>
    setWorkloads((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  const resetWorkloads = () => {
    const fresh = [createEmptyWorkload()];
    setWorkloads(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  return { workloads, lastSaved, addWorkload, removeWorkload, updateWorkload, resetWorkloads };
}