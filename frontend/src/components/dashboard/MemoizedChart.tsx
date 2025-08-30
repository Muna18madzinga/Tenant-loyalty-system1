import React, { memo, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  Area,
  AreaChart,
  Pie,
  PieChart,
} from 'recharts';
import { useThrottledResizeObserver } from '../../hooks/useResizeObserver';

interface ChartData {
  [key: string]: any;
}

interface ChartProps {
  type: 'bar' | 'line' | 'area' | 'pie';
  data: ChartData[];
  xAxisKey: string;
  yAxisKey?: string;
  series: Array<{
    key: string;
    color?: string;
    name?: string;
    strokeWidth?: number;
    fillOpacity?: number;
  }>;
  width?: number | string;
  height?: number | string;
  className?: string;
  legend?: boolean;
  grid?: boolean;
  tooltip?: boolean;
  xAxis?: boolean;
  yAxis?: boolean;
  aspect?: number;
  barSize?: number;
  isAnimationActive?: boolean;
  onBarClick?: (data: any, index: number) => void;
  ariaLabel?: string;
}

const MemoizedChart = memo(function MemoizedChart({
  type = 'bar',
  data = [],
  xAxisKey,
  yAxisKey = 'value',
  series = [],
  width = '100%',
  height = 300,
  className = '',
  legend = true,
  grid = true,
  tooltip = true,
  xAxis = true,
  yAxis = true,
  aspect,
  barSize,
  isAnimationActive = true,
  onBarClick,
  ariaLabel = 'Chart',
}: ChartProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { width: containerWidth, height: containerHeight } = useThrottledResizeObserver(
    containerRef,
    { width: typeof width === 'number' ? width : 300, height: typeof height === 'number' ? height : 300 },
    100
  );

  const chartData = useMemo(() => data, [JSON.stringify(data)]);
  const chartSeries = useMemo(() => series, [JSON.stringify(series)]);

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
      accessibilityLayer: true,
      role: 'img',
      'aria-label': ariaLabel,
    };

    const renderSeries = () => {
      switch (type) {
        case 'bar':
          return chartSeries.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name || s.key}
              fill={s.color || `#${Math.floor(Math.random() * 16777215).toString(16)}`}
              barSize={barSize}
              isAnimationActive={isAnimationActive}
              onClick={onBarClick}
              role="graphics-symbol"
              aria-label={`${s.name || s.key} bar`}
            >
              {onBarClick &&
                chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    cursor="pointer"
                    onClick={() => onBarClick(entry, index)}
                    tabIndex={0}
                    onKeyDown={(e) => 
                      (e.key === 'Enter' || e.key === ' ') && onBarClick(entry, index)
                    }
                  />
                ))}
            </Bar>
          ));
        case 'line':
          return chartSeries.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name || s.key}
              stroke={s.color || `#${Math.floor(Math.random() * 16777215).toString(16)}`}
              strokeWidth={s.strokeWidth || 2}
              dot={false}
              isAnimationActive={isAnimationActive}
              activeDot={{ r: 4 }}
              role="graphics-symbol"
              aria-label={`${s.name || s.key} line`}
            />
          ));
        case 'area':
          return chartSeries.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name || s.key}
              stroke={s.color || `#${Math.floor(Math.random() * 16777215).toString(16)}`}
              fill={s.color || `#${Math.floor(Math.random() * 16777215).toString(16)}`}
              fillOpacity={s.fillOpacity || 0.3}
              strokeWidth={s.strokeWidth || 2}
              isAnimationActive={isAnimationActive}
              activeDot={{ r: 4 }}
              role="graphics-symbol"
              aria-label={`${s.name || s.key} area`}
            />
          ));
        case 'pie':
          return (
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey={yAxisKey}
              nameKey={xAxisKey}
              isAnimationActive={isAnimationActive}
              role="graphics-symbol"
              aria-label="Pie chart"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`#${Math.floor(Math.random() * 16777215).toString(16)}`}
                  role="graphics-symbol"
                  aria-label={`${entry[xAxisKey]}`}
                />
              ))}
            </Pie>
          );
        default:
          return null;
      }
    };

    const chartContent = (
      <>
        {grid && <CartesianGrid strokeDasharray="3 3" />}
        {xAxis && type !== 'pie' && <XAxis dataKey={xAxisKey} />}
        {yAxis && type !== 'pie' && <YAxis />}
        {tooltip && <Tooltip />}
        {legend && <Legend />}
        {renderSeries()}
      </>
    );

    const chartProps = {
      ...commonProps,
      width: containerWidth,
      height: containerHeight,
      ...(aspect && { aspect }),
    };

    switch (type) {
      case 'bar':
        return <BarChart {...chartProps}>{chartContent}</BarChart>;
      case 'line':
        return <LineChart {...chartProps}>{chartContent}</LineChart>;
      case 'area':
        return <AreaChart {...chartProps}>{chartContent}</AreaChart>;
      case 'pie':
        return (
          <PieChart {...chartProps}>
            {chartContent}
            <Tooltip />
          </PieChart>
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`chart-container ${className}`}
      style={{
        width,
        height,
        minHeight: '200px',
        position: 'relative',
      }}
      role="region"
      aria-label={ariaLabel}
    >
      <ResponsiveContainer width="100%" height="100%">
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
});

export { MemoizedChart };
