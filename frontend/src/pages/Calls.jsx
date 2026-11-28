import { useEffect, useState } from "react";
import { api } from "../api";
import { money, ms, num } from "../format";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";

const PAGE = 25;

export default function Calls() {
  const [rows, setRows] = useState([]);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.calls(PAGE, offset)
      .then(setRows)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [offset]);

  return (
    <div className="space-y-6">
      <PageHeader title="Call log" subtitle="Every call, newest first." />
      {error && <p className="text-bad text-sm">{error}</p>}

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="py-2 pr-4 font-medium">Time</th>
                <th className="py-2 pr-4 font-medium">Model</th>
                <th className="py-2 pr-4 font-medium">Source</th>
                <th className="py-2 pr-4 font-medium">Tokens</th>
                <th className="py-2 pr-4 font-medium">Latency</th>
                <th className="py-2 pr-4 font-medium">Cost</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-2.5 pr-4 num whitespace-nowrap text-muted">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="py-2.5 pr-4 font-medium">{r.model}</td>
                  <td className="py-2.5 pr-4">{r.source}</td>
                  <td className="py-2.5 pr-4 num">{num(r.total_tokens)}</td>
                  <td className="py-2.5 pr-4 num">{ms(r.latency_ms)}</td>
                  <td className="py-2.5 pr-4 num">{money(r.cost_usd)}</td>
                  <td className="py-2.5">
                    <span className={"text-xs font-medium px-2 py-0.5 rounded-full bg-soft " + (r.status === "success" ? "text-cost" : "text-bad")}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && rows.length === 0 && <p className="text-muted text-sm mt-3">No calls here yet.</p>}

        <div className="flex gap-2 mt-4">
          <button onClick={() => setOffset(Math.max(0, offset - PAGE))} disabled={offset === 0} className="btn btn-ghost">Newer</button>
          <button onClick={() => setOffset(offset + PAGE)} disabled={rows.length < PAGE} className="btn btn-ghost">Older</button>
        </div>
      </Panel>
    </div>
  );
}