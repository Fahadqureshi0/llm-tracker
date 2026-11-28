import { useEffect, useState } from "react";
import { API_URL, api } from "../api";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [name, setName] = useState("");
  const [newKey, setNewKey] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.keys().then(setKeys).catch((e) => setError(e.message));
  }

  useEffect(load, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await api.createKey(name);
      setNewKey(res.key);
      setName("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function revoke(id) {
    await api.revokeKey(id);
    load();
  }

  const curl = `curl -X POST ${API_URL}/api/ingest \\
  -H "x-api-key: ${newKey || "YOUR_KEY"}" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"llama-3.1-8b-instant","prompt_tokens":120,"completion_tokens":300,"latency_ms":640}'`;

  const python = `import time, requests

start = time.time()
res = client.chat.completions.create(model="llama-3.1-8b-instant", messages=messages)
latency_ms = int((time.time() - start) * 1000)

requests.post("${API_URL}/api/ingest",
    headers={"x-api-key": "${newKey || "YOUR_KEY"}"},
    json={
        "model": "llama-3.1-8b-instant",
        "prompt_tokens": res.usage.prompt_tokens,
        "completion_tokens": res.usage.completion_tokens,
        "latency_ms": latency_ms,
    })`;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="API keys" subtitle="Send call logs from your own apps. They show up on the dashboard next to your Playground runs." />

      <Panel title="Create a key">
        <form onSubmit={create} className="flex gap-3 flex-wrap">
          <label htmlFor="keyname" className="sr-only">Key name</label>
          <input id="keyname" required placeholder="Key name, e.g. production backend"
            value={name} onChange={(e) => setName(e.target.value)} className="input flex-1 min-w-60" />
          <button className="btn btn-primary">Create key</button>
        </form>

        {newKey && (
          <div className="mt-4 border border-slow rounded-lg p-3 text-sm">
            <p className="font-medium mb-1">Copy this key now. It will not be shown again.</p>
            <code className="num break-all">{newKey}</code>
          </div>
        )}
        {error && <p className="text-bad mt-3 text-sm">{error}</p>}
      </Panel>

      <Panel title="Your keys">
        {keys.length === 0 && <p className="text-muted text-sm">No keys yet.</p>}
        {keys.map((k) => (
          <div key={k.id} className="flex items-center justify-between border-t border-line first:border-t-0 py-3 text-sm gap-3 flex-wrap">
            <div>
              <div className="font-medium">{k.name}</div>
              <div className="num text-xs text-muted">
                {k.key_prefix}... · last used {k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "never"}
              </div>
            </div>
            <button onClick={() => revoke(k.id)} className="btn btn-ghost text-bad">Revoke</button>
          </div>
        ))}
      </Panel>

      <Panel title="Send a call from your app">
        <p className="text-sm text-muted mb-2">curl</p>
        <pre className="num text-xs bg-soft rounded-lg p-3 overflow-x-auto">{curl}</pre>
        <p className="text-sm text-muted mt-4 mb-2">Python, wrapping a Groq call</p>
        <pre className="num text-xs bg-soft rounded-lg p-3 overflow-x-auto">{python}</pre>
      </Panel>
    </div>
  );
}