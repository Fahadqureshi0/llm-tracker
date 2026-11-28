import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { api } from "../api";
import { useProfile } from "../ProfileContext";
import { money, ms, num, shortModel } from "../format";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import { DailyCost, DailyLatency, ModelCost, ModelLatency } from "../components/Charts";

function Metric({ label, value }) {
  return (
    <div className="card px-4 py-3.5">
      <div className="text-xs text-muted">{label}</div>
      <div className="num text-xl font-medium mt-1">{value}</div>
    </div>
  );
}

function Budget({ profile }) {
  const budget = Number(profile?.monthly_budget_usd || 0);
  if (!budget) return null;

  const spent = profile.month_spend;
  const pct = Math.min(100, (spent / budget) * 100);
  const color = pct >= 100 ? "bg-bad" : pct >= 80 ? "bg-slow" : "bg-cost";

  return (
    <Panel>
      <div className="flex justify-between text-sm mb-2 gap-3 flex-wrap">
        <span className="font-medium">Monthly budget</span>
        <span className="num text-muted">{money(spent)} of {money(budget)} ({pct.toFixed(0)}%)</span>
      </div>
      <div className="h-2 bg-soft rounded-full">
        <div className={"h-2 rounded-full " + color} style={{ width: pct + "%" }} />
      </div>
    </Panel>
  );
}

export default function Dashboard() {
  const { profile, reload } = useProfile();
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [insights, setInsights] = useState("");
  const [insightsBusy, setInsightsBusy] = useState(false);

  useEffect(() => { reload(); }, []);

  useEffect(() => {
    setData(null);
    setInsights("");
    setError("");
    api.stats(days).then(setData).catch((e) => setError(e.message));
  }, [days]);

  async function getInsights() {
    setInsightsBusy(true);
    try {
      const res = await api.insights(days);
      setInsights(res.insights);
    } catch (e) {
      setInsights(e.message);
    }
    setInsightsBusy(false);
  }

  if (error) return <p className="text-bad">{error}</p>;
  if (!data) return <p className="text-muted">Loading dashboard...</p>;

  const s = data.summary;
  const byModel = data.by_model.map((m) => ({ ...m, name: shortModel(m.model) }));

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Cost and speed of every model call.">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="input w-auto" aria-label="Time range">
          <option value={1}>Last 24 hours</option>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </PageHeader>

      <Budget profile={profile} />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <Metric label="Total cost" value={money(s.total_cost)} />
        <Metric label="Calls" value={num(s.total_calls)} />
        <Metric label="Tokens" value={num(s.total_tokens)} />
        <Metric label="Avg latency" value={ms(s.avg_latency_ms)} />
        <Metric label="P95 latency" value={ms(s.p95_latency_ms)} />
        <Metric label="Error rate" value={s.error_rate + "%"} />
      </div>

      {s.total_calls === 0 ? (
        <Panel>
          <p className="mb-3">No calls in this period yet.</p>
          <Link to="/playground" className="btn btn-primary">Run your first prompt</Link>
        </Panel>
      ) : (
        <>
          <div className="grid lg:grid-cols-2 gap-4">
            <Panel title="Cost per day"><DailyCost data={data.daily} /></Panel>
            <Panel title="Latency per day (ms)"><DailyLatency data={data.daily} /></Panel>
            <Panel title="Cost by model"><ModelCost data={byModel} /></Panel>
            <Panel title="Latency by model (ms)"><ModelLatency data={byModel} /></Panel>
          </div>

          <Panel title="Models compared">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Model</th>
                    <th className="py-2 pr-4 font-medium">Calls</th>
                    <th className="py-2 pr-4 font-medium">Tokens</th>
                    <th className="py-2 pr-4 font-medium">Cost</th>
                    <th className="py-2 pr-4 font-medium">Avg latency</th>
                    <th className="py-2 pr-4 font-medium">P95 latency</th>
                    <th className="py-2 font-medium">Tokens/sec</th>
                  </tr>
                </thead>
                <tbody>
                  {data.by_model.map((m) => (
                    <tr key={m.model} className="border-t border-line">
                      <td className="py-2.5 pr-4 font-medium">{m.model}</td>
                      <td className="py-2.5 pr-4 num">{num(m.calls)}</td>
                      <td className="py-2.5 pr-4 num">{num(m.tokens)}</td>
                      <td className="py-2.5 pr-4 num">{money(m.cost)}</td>
                      <td className="py-2.5 pr-4 num">{ms(m.avg_latency)}</td>
                      <td className="py-2.5 pr-4 num">{ms(m.p95_latency)}</td>
                      <td className="py-2.5 num">{m.avg_tps ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="AI insights" description="A Groq model reads your numbers and suggests where to save money or time.">
            <button onClick={getInsights} disabled={insightsBusy} className="btn btn-primary">
              <Sparkles size={16} />
              {insightsBusy ? "Analysing..." : "Analyse my usage"}
            </button>
            {insights && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed max-w-3xl">{insights}</p>}
          </Panel>
        </>
      )}
    </div>
  );
}