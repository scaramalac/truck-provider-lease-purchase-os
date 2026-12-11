'use client';

import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { MeasuredChart } from '@/components/charts/measured-chart';
import { MeasuredResponsiveContainer as ResponsiveContainer } from '@/components/charts/measured-responsive-container';

type TrendPoint = { period: string; metric: string; value: number | null };

export function KpiTrendChart({ points }: { points: TrendPoint[] }) {
  const periods = [...new Set(points.map((point) => point.period))];
  const rows = periods.map((period) => {
    const row: Record<string, string | number | null> = { period };
    for (const point of points.filter((item) => item.period === period)) row[point.metric] = point.value;
    return row;
  });
  const metrics = [...new Set(points.map((point) => point.metric))].slice(0, 5);
  const colors = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed'];
  if (!rows.length || !metrics.length) return <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-muted">Insufficient snapshot history for trend chart.</div>;
  return <MeasuredChart className="h-72 min-w-0"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><LineChart data={rows} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="period" /><YAxis /><Tooltip /><Legend />{metrics.map((metric, index) => <Line key={metric} type="monotone" dataKey={metric} stroke={colors[index % colors.length]} connectNulls dot />)}</LineChart></ResponsiveContainer></MeasuredChart>;
}
