import { useEffect, useState } from "react";
import type { Workload } from "../types/workload";

export interface SavedCalculation {
  id: string;
  title: string;
  createdAt: string;
  rawInput: string;
  workloads: Workload[];
  source: "ai" | "manual";
  assumptions: string[];
}

const HISTORY_STORAGE_KEY = "tokenwise:profile_history:v1";

function loadHistory(): SavedCalculation[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Ignore malformed storage
  }
  return [];
}

export function useProfileHistory() {
  const [history, setHistory] = useState<SavedCalculation[]>(loadHistory);
  const [activeId, setActiveId] = useState<string | null>(() => {
    const initial = loadHistory();
    return initial.length > 0 ? initial[0].id : null;
  });

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const saveCalculation = (entry: Omit<SavedCalculation, "id" | "createdAt">) => {
    const newEntry: SavedCalculation = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => [newEntry, ...prev]);
    setActiveId(newEntry.id);
    return newEntry;
  };

  const updateCalculation = (
    id: string,
    patch: Partial<Omit<SavedCalculation, "id" | "createdAt">>
  ) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const deleteCalculation = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeId === id) {
        setActiveId(next.length > 0 ? next[0].id : null);
      }
      return next;
    });
  };

  const activeItem = history.find((item) => item.id === activeId) ?? null;

  return {
    history,
    activeId,
    activeItem,
    setActiveId,
    saveCalculation,
    updateCalculation,
    deleteCalculation,
  };
}
