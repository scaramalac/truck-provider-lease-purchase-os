'use client';

import { useContext } from 'react';
import { ResponsiveContainer, type ResponsiveContainerProps } from 'recharts';
import { MeasuredChartSizeContext } from '@/components/charts/measured-chart';

export function MeasuredResponsiveContainer({ initialDimension, ...props }: ResponsiveContainerProps) {
  const measured = useContext(MeasuredChartSizeContext);
  return <ResponsiveContainer initialDimension={initialDimension ?? measured ?? { width: 1, height: 1 }} {...props} />;
}
