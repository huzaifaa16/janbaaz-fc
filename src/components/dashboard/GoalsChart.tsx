"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface GoalsChartProps {
  data: Array<{
    name: string;
    goals: number;
    homeScore: number;
    awayScore: number;
    date: string;
  }>;
}

export function GoalsChart({ data }: GoalsChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-slate-500 font-medium">
        No match goal events recorded yet.
      </div>
    );
  }

  return (
    <div className="h-72 w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
          <defs>
            <linearGradient id="neonPitchGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00F59B" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#059669" stopOpacity={0.3} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
            interval={0}
            angle={-15}
            textAnchor="end"
          />
          <YAxis
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(8, 14, 30, 0.95)",
              borderColor: "rgba(0, 245, 155, 0.3)",
              borderRadius: "1rem",
              color: "#F8FAFC",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.7), 0 0 15px -3px rgba(0, 245, 155, 0.2)",
              backdropFilter: "blur(12px)",
              fontSize: "12px",
            }}
            formatter={(val: number) => [`${val} Total Goals`, "Match Goals"]}
            labelFormatter={(label) => `Fixture: ${label}`}
          />
          <Bar
            dataKey="goals"
            fill="url(#neonPitchGradient)"
            radius={[8, 8, 0, 0]}
            maxBarSize={44}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
