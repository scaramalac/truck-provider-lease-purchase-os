'use client';

import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import { MeasuredChart } from '@/components/charts/measured-chart';
import { MeasuredResponsiveContainer as ResponsiveContainer } from '@/components/charts/measured-responsive-container';

const colors = ['#2563eb','#059669','#d97706','#dc2626','#7c3aed','#0891b2','#4f46e5','#65a30d','#be185d','#475569'];

type ServicePoint = { name: string; revenue: number; profit: number; participation: number };

export function AncillaryRevenueCharts({ points }: { points: ServicePoint[] }) {
  const data = points.filter((point) => point.revenue || point.profit || point.participation);
  if (!data.length) return <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-muted">No synthetic ancillary charge history yet; modeling assumptions remain below.</div>;
  return <div className="grid gap-4 xl:grid-cols-2">
    <MeasuredChart className="h-72 min-w-0"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" angle={-25} textAnchor="end" interval={0} height={70} /><YAxis /><Tooltip formatter={(value) => `$${(Number(value) / 100).toFixed(2)}`} /><Legend /><Bar dataKey="revenue" name="Commercial revenue" fill="#2563eb" /><Bar dataKey="profit" name="Net contribution" fill="#059669" /></BarChart></ResponsiveContainer></MeasuredChart>
    <MeasuredChart className="h-72 min-w-0"><ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}><PieChart><Pie data={data} dataKey="participation" nameKey="name" outerRadius={100} label>{data.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} /><Legend /></PieChart></ResponsiveContainer></MeasuredChart>
  </div>;
}
