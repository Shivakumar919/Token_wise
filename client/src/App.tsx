import { useState } from "react";
import { Home } from "./pages/Home";
import { Optimizer } from "./pages/Optimizer";

export default function App() {
  const [view, setView] = useState<"home" | "optimizer">("optimizer");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <button
            type="button"
            onClick={() => setView("home")}
            className="text-lg font-bold tracking-tight text-white"
          >
            Token<span className="text-emerald-400">Wise</span>
          </button>
          <nav className="flex gap-3 text-xs">
            <button
              type="button"
              onClick={() => setView("home")}
              className="rounded-md px-3 py-1.5 text-slate-300 hover:bg-slate-800"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setView("optimizer")}
              className="rounded-md bg-slate-800 px-3 py-1.5 text-emerald-400"
            >
              Optimizer
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
        {view === "home" ? (
          <Home onStartOptimizer={() => setView("optimizer")} />
        ) : (
          <Optimizer />
        )}
      </main>
    </div>
  );
}