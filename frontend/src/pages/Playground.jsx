import { useEffect, useState } from "react";
import { api } from "../api";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import ResultStats from "../components/ResultStats";

export default function Playground() {
  const [models, setModels] = useState([]);
  const [model, setModel] = useState("");
  const [prompt, setPrompt] = useState("Explain what an API rate limit is in three sentences.");
  const [maxTokens, setMaxTokens] = useState(1024);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.models().then((list) => {
      setModels(list);
      if (list.length > 0) setModel(list[0].model);
    }).catch((e) => setError(e.message));
  }, []);

  async function run(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(await api.chat({ model, prompt, max_tokens: Number(maxTokens) }));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Playground" subtitle="Run a prompt on a Groq model and see exactly what it cost." />

      <Panel>
        <form onSubmit={run} className="space-y-4">
          <div className="grid sm:grid-cols-[1fr_10rem] gap-4">
            <div>
              <label htmlFor="model" className="label">Model</label>
              <select id="model" value={model} onChange={(e) => setModel(e.target.value)} className="input">
                {models.map((m) => <option key={m.model} value={m.model}>{m.model}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="max" className="label">Max output tokens</label>
              <input id="max" type="number" min={16} max={4096} value={maxTokens}
                onChange={(e) => setMaxTokens(e.target.value)} className="input num" />
            </div>
          </div>

          <div>
            <label htmlFor="prompt" className="label">Prompt</label>
            <textarea id="prompt" rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="input" />
          </div>

          <button disabled={busy || !model} className="btn btn-primary">
            {busy ? "Running..." : "Run and measure"}
          </button>
        </form>
      </Panel>

      {error && <p className="text-bad text-sm">{error}</p>}

      {result && (
        <Panel title={result.status === "success" ? "Result" : "The call failed"}>
          <ResultStats r={result} />
          <div className="mt-4">
            {result.status === "success"
              ? <p className="whitespace-pre-wrap leading-relaxed text-sm">{result.answer}</p>
              : <p className="text-bad text-sm">{result.error}</p>}
          </div>
        </Panel>
      )}
    </div>
  );
}