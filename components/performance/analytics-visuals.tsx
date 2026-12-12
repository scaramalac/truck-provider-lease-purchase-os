import { formatCents } from '@/lib/lifecycle';

export function PerformanceCorrelationScatter({
  title,
  xLabel,
  yLabel,
  xKey,
  yKey,
  rows,
  moneyY = false
}: {
  title: string;
  xLabel: string;
  yLabel: string;
  xKey: 'safetyScore' | 'reliabilityScore' | 'productivityScore' | 'equipmentScore' | 'financialScore';
  yKey: 'grossLinehaulCents' | 'netSettlementCents' | 'repairCostCents' | 'overdueCents' | 'loadedRpm';
  rows: Array<Record<string, unknown> & { legalName: string }>;
  moneyY?: boolean;
}) {
  const points = rows.map((row) => ({ x: Number(row[xKey]), y: Number(row[yKey]), name: row.legalName })).filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
  const width = 620;
  const height = 330;
  const left = 76;
  const right = 20;
  const top = 24;
  const bottom = 48;
  const maxX = Math.max(100, ...points.map((point) => point.x));
  const maxY = Math.max(1, ...points.map((point) => point.y));
  const xScale = (value: number) => left + value / maxX * (width - left - right);
  const yScale = (value: number) => height - bottom - value / maxY * (height - top - bottom);
  const formatY = (value: number) => moneyY ? formatCents(value) : value.toLocaleString();
  const formatAxisY = (value: number) => moneyY
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(value / 100)
    : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  return <div className="min-w-0">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title} scatter chart with ${points.length} synthetic contractor points`} className="h-auto w-full">
      <rect x="0" y="0" width={width} height={height} rx="18" fill="rgb(var(--color-panel))" fillOpacity="0.35" />
      {[0,.25,.5,.75,1].map((ratio) => {
        const x = left + ratio * (width - left - right);
        const y = top + ratio * (height - top - bottom);
        return <g key={ratio}>
          <line x1={x} x2={x} y1={top} y2={height-bottom} stroke="rgb(var(--color-border))" strokeOpacity=".55" />
          <line x1={left} x2={width-right} y1={y} y2={y} stroke="rgb(var(--color-border))" strokeOpacity=".55" />
          <text x={x} y={height-27} textAnchor="middle" fill="rgb(var(--color-muted))" fontSize="11">{Math.round(maxX*ratio)}</text>
          <text x={left-8} y={y+4} textAnchor="end" fill="rgb(var(--color-muted))" fontSize="10">{formatAxisY(maxY*(1-ratio))}</text>
        </g>;
      })}
      <text x={width/2} y={height-8} textAnchor="middle" fill="rgb(var(--color-foreground))" fontSize="12" fontWeight="700">{xLabel}</text>
      <text x="14" y={top+10} fill="rgb(var(--color-foreground))" fontSize="12" fontWeight="700" transform={`rotate(-90 14 ${top+10})`}>{yLabel}</text>
      {points.map((point, index) => <g key={`${point.name}-${index}`}>
        <circle cx={xScale(point.x)} cy={yScale(point.y)} r="6" fill="#06B6D4" fillOpacity=".82" stroke="#0F172A" strokeWidth="1.2">
          <title>{point.name}: {xLabel} {point.x.toFixed(1)}, {yLabel} {formatY(point.y)}</title>
        </circle>
      </g>)}
    </svg>
    <div className="sr-only">{title}: {points.map((point) => `${point.name}, ${xLabel} ${point.x.toFixed(1)}, ${yLabel} ${formatY(point.y)}`).join('; ')}</div>
  </div>;
}
