import { useEffect, useState } from "react";
import { api } from "../api";
import { money, ms } from "../format";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";

export default function Benchmark() {
  const [models, setModels] = useState([]);
  const [selected, setSelected] = useState([]);
  const [prompt, setPrompt] = useState("Write a Python function that checks if a string is a palindrome.");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.models().then((list) => {
      setModels(list);
      setSelected(list.slice(0, 3).map((m) => m.model));
    }).catch((e) => setError(e.message));
  }, []);

  function toggle(name) {
    if (selected.includes(name)) setSelected(selected.filter((m) => m !== name));
    else if (selected.length < 5) setSelected([...selected, name]);
  }

  async function run(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResults(null);
    try {
      const res = await api.benchmark({ models: selected, prompt, max_tokens: 512 });
      setResults([...res].sort((a, b) => a.latency_ms - b.latency_ms));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  const slowest = results ? Math.max(...results.map((r) => r.latency_ms), 1) : 1;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Benchmark" subtitle="Run one prompt on several models at the same time and compare speed and price." />

      <Panel>
        <form onSubmit={run} className="space-y-4">
          <fieldset>
            <legend className="label">Models (pick up to 5)</legend>
            <div className="flex flex-wrap gap-2">
              {models.map((m) => (
                <label key={m.model}
                  className={"border rounded-lg px-3 py-1.5 text-sm cursor-pointer " +
                    (selected.includes(m.model) ? "border-accent bg-accent text-accent-ink" : "border-line bg-panel hover:bg-soft")}>
                  <input type="checkbox" className="sr-only" checked={selected.includes(m.model)} onChange={() => toggle(m.model)} />
                  {m.model}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="prompt" className="label">Prompt</label>
            <textarea id="prompt" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="input" />
          </div>

          <button disabled={busy || selected.length === 0} className="btn btn-primary">
            {busy ? "Running all models..." : "Run benchmark"}
          </button>
        </form>
      </Panel>

      {error && <p className="text-bad text-sm">{error}</p>}

      {results && (
        <Panel title="Results, fastest first">
          <div className="space-y-5">
            {results.map((r) => (
              <div key={r.model}>
                <div className="flex justify-between text-sm mb-1.5 flex-wrap gap-2">
                  <span className="font-medium">{r.model}</span>
                  <span className="num text-muted text-xs sm:text-sm">
                    {ms(r.latency_ms)} · {money(r.cost_usd)} · {r.tokens_per_second ?? "-"} tok/s · {r.prompt_tokens}+{r.completion_tokens} tokens
                  </span>
                </div>
                <div className="h-2 bg-soft rounded-full">
                  <div className={"h-2 rounded-full " + (r.status === "success" ? "bg-cost" : "bg-bad")}
                    style={{ width: `${(r.latency_ms / slowest) * 100}%` }} />
                </div>
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer text-muted">{r.status === "success" ? "Show answer" : "Show error"}</summary>
                  <p className="mt-2 whitespace-pre-wrap">{r.status === "success" ? r.answer : r.error}</p>
                </details>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}