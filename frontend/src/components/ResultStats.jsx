import { money, ms, num } from "../format";

export default function ResultStats({ r }) {
  const items = [
    ["Latency", ms(r.latency_ms)],
    ["Tokens in", num(r.prompt_tokens)],
    ["Tokens out", num(r.completion_tokens)],
    ["Tokens/sec", r.tokens_per_second ?? "-"],
    ["Cost", money(r.cost_usd)],
  ];

  return (
    <dl className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {items.map(([label, value]) => (
        <div key={label} className="bg-soft rounded-lg px-3 py-2.5">
          <dt className="text-muted text-xs">{label}</dt>
          <dd className="num font-medium mt-0.5">{value}</dd>
        </div>
      ))}
    </dl>
  );
}