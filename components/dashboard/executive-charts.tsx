'use client';

import { Bar, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import { MeasuredChart } from '@/components/charts/measured-chart';
import { MeasuredResponsiveContainer } from '@/components/charts/measured-responsive-container';

import { chartColors } from '@/components/charts/palette';

export type SettlementTrendPoint = { month: string; freightRevenue: number; contractorCompensation: number; netSettlement: number; negativeSettlements: number };
export type FinancingMixPoint = { name: string; value: number; color: string };
export type EquipmentEconomicsPoint = { name: string; amount: number; color: string };
export type AncillaryPoint = { name: string; revenue: number; cost: number; contribution: number };

const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100);
const compactMoney = (cents: number) => `$${Math.round(cents / 100000)}k`;

function EmptyChart({ label }: { label: string }) {
  return <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-panel/70 p-6 text-center"><div className="text-sm font-semibold text-foreground">Insufficient data</div><p className="mt-1 max-w-sm text-xs leading-5 text-muted">{label}</p></div>;
}

function ChartFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return <div role="img" aria-label={label} className="h-full min-w-0"><MeasuredChart className="h-72 min-w-0">{children}</MeasuredChart></div>;
}

export function SettlementTrendChart({ data }: { data: SettlementTrendPoint[] }) {
  if (!data.length) return <EmptyChart label="No posted synthetic settlement periods are available. No revenue trend is fabricated." />;
  return <ChartFrame label="Monthly posted synthetic settlement trend">
    <MeasuredResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
      <ComposedChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: chartColors.neutral, fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(value) => compactMoney(Number(value))} tick={{ fill: chartColors.neutral, fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip formatter={(value, name) => [money(Number(value)), name]} contentStyle={{ borderRadius: 14, border: '1px solid rgba(100,116,139,.28)' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="freightRevenue" name="Freight revenue" fill={chartColors.revenue} radius={[7, 7, 0, 0]} maxBarSize={42} />
        <Bar dataKey="contractorCompensation" name="Contractor compensation" fill={chartColors.equipment} radius={[7, 7, 0, 0]} maxBarSize={42} />
        <Line type="monotone" dataKey="netSettlement" name="Net settlement" stroke={chartColors.profit} strokeWidth={3} dot={{ r: 3 }} />
      </ComposedChart>
    </MeasuredResponsiveContainer>
  </ChartFrame>;
}

export function FinancingMixChart({ data }: { data: FinancingMixPoint[] }) {
  const total = data.reduce((sum, row) => sum + row.value, 0);
  if (!total) return <EmptyChart label="No financing portfolio balances are available." />;
  return <ChartFrame label="Equipment financing portfolio composition">
    <MeasuredResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={70} outerRadius={104} paddingAngle={3} strokeWidth={0}>
          {data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
        </Pie>
        <Tooltip formatter={(value, name) => [money(Number(value)), name]} contentStyle={{ borderRadius: 14, border: '1px solid rgba(100,116,139,.28)' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <text x="50%" y="47%" textAnchor="middle" dominantBaseline="middle" className="fill-current text-xl font-bold">{money(total)}</text>
        <text x="50%" y="56%" textAnchor="middle" dominantBaseline="middle" className="fill-current text-xs">financed principal</text>
      </PieChart>
    </MeasuredResponsiveContainer>
  </ChartFrame>;
}

export function EquipmentEconomicsChart({ data }: { data: EquipmentEconomicsPoint[] }) {
  if (!data.some((row) => row.amount)) return <EmptyChart label="No equipment acquisition or resale economics are available." />;
  return <ChartFrame label="Equipment acquisition and financing economics">
    <MeasuredResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
      <ComposedChart data={data} layout="vertical" margin={{ top: 8, right: 18, left: 20, bottom: 4 }}>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tickFormatter={(value) => compactMoney(Number(value))} tick={{ fill: chartColors.neutral, fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="name" width={148} tick={{ fill: chartColors.neutral, fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip formatter={(value) => money(Number(value))} contentStyle={{ borderRadius: 14, border: '1px solid rgba(100,116,139,.28)' }} />
        <Bar dataKey="amount" radius={[0, 8, 8, 0]} maxBarSize={30}>{data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Bar>
      </ComposedChart>
    </MeasuredResponsiveContainer>
  </ChartFrame>;
}

export function AncillaryContributionChart({ data }: { data: AncillaryPoint[] }) {
  if (!data.length) return <EmptyChart label="No ancillary service financial events are available." />;
  return <ChartFrame label="Ancillary service contribution by category">
    <MeasuredResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
      <ComposedChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 24 }}>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" angle={-16} textAnchor="end" height={54} tick={{ fill: chartColors.neutral, fontSize: 10 }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={(value) => compactMoney(Number(value))} tick={{ fill: chartColors.neutral, fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip formatter={(value, name) => [money(Number(value)), name]} contentStyle={{ borderRadius: 14, border: '1px solid rgba(100,116,139,.28)' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="revenue" name="Commercial revenue" fill={chartColors.revenue} radius={[7, 7, 0, 0]} maxBarSize={34} />
        <Bar dataKey="cost" name="Direct/admin cost" fill={chartColors.danger} radius={[7, 7, 0, 0]} maxBarSize={34} />
        <Line type="monotone" dataKey="contribution" name="Net contribution" stroke={chartColors.profit} strokeWidth={3} dot={{ r: 3 }} />
      </ComposedChart>
    </MeasuredResponsiveContainer>
  </ChartFrame>;
}
