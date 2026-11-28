import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { chartColors, useTheme } from "../ThemeContext";
import { money } from "../format";

function useChart() {
  const { resolved } = useTheme();
  const c = chartColors(resolved);
  return {
    c,
    tick: { fill: c.text, fontSize: 12 },
    tooltip: { background: c.panel, border: `1px solid ${c.grid}`, borderRadius: 8, fontSize: 12 },
  };
}

export function DailyCost({ data }) {
  const { c, tick, tooltip } = useChart();
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid stroke={c.grid} vertical={false} />
        <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} tick={tick} stroke={c.grid} />
        <YAxis tick={tick} width={60} stroke={c.grid} />
        <Tooltip formatter={(v) => money(v)} contentStyle={tooltip} cursor={{ fill: c.grid, opacity: 0.4 }} />
        <Bar dataKey="cost" name="Cost" fill={c.cost} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DailyLatency({ data }) {
  const { c, tick, tooltip } = useChart();
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data}>
        <CartesianGrid stroke={c.grid} vertical={false} />
        <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} tick={tick} stroke={c.grid} />
        <YAxis tick={tick} width={50} stroke={c.grid} />
        <Tooltip contentStyle={tooltip} />
        <Legend wrapperStyle={{ fontSize: 12, color: c.text }} />
        <Line type="monotone" dataKey="avg_latency" name="Average" stroke={c.avg} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="p95_latency" name="P95" stroke={c.slow} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ModelCost({ data }) {
  const { c, tick, tooltip } = useChart();
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ left: 30 }}>
        <CartesianGrid stroke={c.grid} horizontal={false} />
        <XAxis type="number" tick={tick} stroke={c.grid} />
        <YAxis type="category" dataKey="name" tick={tick} width={130} stroke={c.grid} />
        <Tooltip formatter={(v) => money(v)} contentStyle={tooltip} cursor={{ fill: c.grid, opacity: 0.4 }} />
        <Bar dataKey="cost" name="Cost" fill={c.cost} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ModelLatency({ data }) {
  const { c, tick, tooltip } = useChart();
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ left: 30 }}>
        <CartesianGrid stroke={c.grid} horizontal={false} />
        <XAxis type="number" tick={tick} stroke={c.grid} />
        <YAxis type="category" dataKey="name" tick={tick} width={130} stroke={c.grid} />
        <Tooltip contentStyle={tooltip} cursor={{ fill: c.grid, opacity: 0.4 }} />
        <Legend wrapperStyle={{ fontSize: 12, color: c.text }} />
        <Bar dataKey="avg_latency" name="Average" fill={c.avg} radius={[0, 4, 4, 0]} />
        <Bar dataKey="p95_latency" name="P95" fill={c.slow} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}