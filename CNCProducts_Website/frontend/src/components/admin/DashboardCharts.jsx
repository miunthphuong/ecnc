import { useEffect, useState } from 'react';

const SERIES = [
  { key: 'contactSubmissions', label: 'Contact Submissions', color: '#c65d2e' },
  { key: 'clients', label: 'Clients', color: '#1f5f6b' },
  { key: 'blogPosts', label: 'Blog Posts', color: '#b88a1b' },
  { key: 'portfolioItems', label: 'Portfolio', color: '#475569' },
];

export default function DashboardCharts({ trend = [], stats, rangeType, fromDate, toDate }) {
  const [selectedKeys, setSelectedKeys] = useState(() => SERIES.map((series) => series.key));
  const aggregation = aggregateTrend(trend, rangeType);
  const totalBySeries = SERIES.map((series) => ({
    ...series,
    value: Number(stats?.[series.key] ?? 0),
  }));
  const totalInRange = totalBySeries.reduce((sum, item) => sum + item.value, 0);

  function toggleSeries(key) {
    setSelectedKeys((current) => {
      const exists = current.includes(key);
      if (exists) {
        if (current.length === 1) {
          return current;
        }
        return current.filter((item) => item !== key);
      }
      return [...current, key];
    });
  }

  return (
    <div className="mt-10 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <div className="grid gap-6">
        <ChartCard
          eyebrow="Growth Line"
          title="Cumulative growth over selected period"
          description="Tracks how each content type accumulated across the selected date range."
          meta={getAggregationLabel(aggregation.mode, fromDate, toDate)}
        >
          <LineGrowthChart
            trend={aggregation.points}
            mode={aggregation.mode}
            selectedKeys={selectedKeys}
            onToggleSeries={toggleSeries}
          />
        </ChartCard>

        <ChartCard
          eyebrow="Daily Columns"
          title="Daily additions across the period"
          description="Stacked columns show how many new submissions or records were added on each day."
          meta={getAggregationLabel(aggregation.mode, fromDate, toDate)}
        >
          <StackedColumnChart
            trend={aggregation.points}
            mode={aggregation.mode}
            selectedKeys={selectedKeys}
            onToggleSeries={toggleSeries}
          />
        </ChartCard>
      </div>

      <ChartCard
        eyebrow="Share Pie"
        title="Contribution mix in selected range"
        description="Highlights which type contributed the largest share of growth in this period."
      >
        <PieCompositionChart items={totalBySeries} total={totalInRange} />
      </ChartCard>
    </div>
  );
}

function ChartCard({ eyebrow, title, description, meta, children }) {
  return (
    <section className="lift-card rounded-[2rem] border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{eyebrow}</p>
        {meta ? <p className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-steel">{meta}</p> : null}
      </div>
      <h2 className="mt-3 font-display text-2xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-steel">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function LineGrowthChart({ trend, mode, selectedKeys, onToggleSeries }) {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!trend.length) {
    return <ChartEmptyState label="No trend data available for the selected range." />;
  }

  const cumulativeTrend = [];
  const totals = {
    contactSubmissions: 0,
    clients: 0,
    blogPosts: 0,
    portfolioItems: 0,
  };

  trend.forEach((point) => {
    totals.contactSubmissions += Number(point.contactSubmissions ?? 0);
    totals.clients += Number(point.clients ?? 0);
    totals.blogPosts += Number(point.blogPosts ?? 0);
    totals.portfolioItems += Number(point.portfolioItems ?? 0);
    cumulativeTrend.push({
      date: point.date,
      ...totals,
    });
  });

  const width = 760;
  const height = 280;
  const padding = { top: 16, right: 18, bottom: 38, left: 40 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const activeSeries = SERIES.filter((series) => selectedKeys.includes(series.key));
  const maxValue = Math.max(1, ...cumulativeTrend.flatMap((point) => activeSeries.map((series) => point[series.key])));
  const ticks = getYAxisTicks(maxValue, 4);
  const labelIndexes = getLabelIndexes(cumulativeTrend.length, 6);
  const activePoint = activeIndex == null ? null : cumulativeTrend[activeIndex];
  const activeX = activeIndex == null ? null : padding.left + getX(activeIndex, cumulativeTrend.length, innerWidth);

  return (
    <div className="relative">
      <Legend selectedKeys={selectedKeys} onToggleSeries={onToggleSeries} />
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-5 w-full overflow-visible">
        {ticks.map((tick) => {
          const y = padding.top + innerHeight - (tick / maxValue) * innerHeight;
          return (
            <g key={tick}>
              <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#e2e8f0" strokeDasharray="4 6" />
              <text x={padding.left - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
                {tick}
              </text>
            </g>
          );
        })}

        {activeSeries.map((series) => {
          const path = cumulativeTrend
            .map((point, index) => {
              const x = padding.left + getX(index, cumulativeTrend.length, innerWidth);
              const y = padding.top + innerHeight - (point[series.key] / maxValue) * innerHeight;
              return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
            })
            .join(' ');

          return <path key={series.key} d={path} fill="none" stroke={series.color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />;
        })}

        {activePoint
          ? activeSeries.map((series) => {
              const y = padding.top + innerHeight - (activePoint[series.key] / maxValue) * innerHeight;
              return <circle key={series.key} cx={activeX} cy={y} r="4.5" fill={series.color} stroke="#ffffff" strokeWidth="2" />;
            })
          : null}

        {cumulativeTrend.map((point, index) => {
          const x = padding.left + getX(index, cumulativeTrend.length, innerWidth);
          return (
            <rect
              key={`hit-${point.label ?? point.date}`}
              x={x - Math.max(innerWidth / Math.max(cumulativeTrend.length, 1) / 2, 10)}
              y={padding.top}
              width={Math.max(innerWidth / Math.max(cumulativeTrend.length, 1), 20)}
              height={innerHeight}
              fill="transparent"
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            />
          );
        })}

        {labelIndexes.map((index) => {
          const x = padding.left + getX(index, cumulativeTrend.length, innerWidth);
          return (
            <text key={index} x={x} y={height - 10} textAnchor="middle" className="fill-slate-500 text-[11px]">
              {formatAxisDate(cumulativeTrend[index].date, cumulativeTrend[index].endDate, mode)}
            </text>
          );
        })}
      </svg>
      {activePoint ? <ChartTooltip point={activePoint} mode={mode} cumulative selectedKeys={selectedKeys} /> : null}
    </div>
  );
}

function StackedColumnChart({ trend, mode, selectedKeys, onToggleSeries }) {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    setActiveIndex(null);
  }, [mode, trend.length]);

  if (!trend.length) {
    return <ChartEmptyState label="No daily additions available for the selected range." />;
  }

  const width = 760;
  const height = 280;
  const padding = { top: 16, right: 18, bottom: 38, left: 40 };
  const activeSeries = SERIES.filter((series) => selectedKeys.includes(series.key));
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const maxTotal = Math.max(
    1,
    ...trend.map((point) => activeSeries.reduce((sum, series) => sum + Number(point[series.key] ?? 0), 0))
  );
  const ticks = getYAxisTicks(maxTotal, 4);
  const labelIndexes = getLabelIndexes(trend.length, 6);
  const barSlot = innerWidth / Math.max(trend.length, 1);
  const barWidth = Math.max(8, Math.min(22, barSlot * 0.62));
  const activePoint = activeIndex == null ? null : trend[activeIndex];

  function handleMouseMove(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width) {
      return;
    }

    const xSvg = ((event.clientX - bounds.left) / bounds.width) * width;
    const clampedX = Math.min(width - padding.right, Math.max(padding.left, xSvg));
    const ratio = innerWidth <= 0 ? 0 : (clampedX - padding.left) / innerWidth;
    const nextIndex = Math.round(ratio * Math.max(trend.length - 1, 0));
    setActiveIndex(nextIndex);
  }

  return (
    <div className="relative">
      <Legend selectedKeys={selectedKeys} onToggleSeries={onToggleSeries} />
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-5 w-full overflow-visible"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setActiveIndex(null)}
      >
        {ticks.map((tick) => {
          const y = padding.top + innerHeight - (tick / maxTotal) * innerHeight;
          return (
            <g key={tick}>
              <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#e2e8f0" strokeDasharray="4 6" />
              <text x={padding.left - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
                {tick}
              </text>
            </g>
          );
        })}

        {trend.map((point, index) => {
          const x = padding.left + getX(index, trend.length, innerWidth) - barWidth / 2;
          let offset = 0;
          return (
            <g key={point.label ?? point.date}>
              {activeSeries.map((series) => {
                const value = Number(point[series.key] ?? 0);
                if (!value) {
                  return null;
                }
                const segmentHeight = (value / maxTotal) * innerHeight;
                const y = padding.top + innerHeight - offset - segmentHeight;
                offset += segmentHeight;
                return <rect key={series.key} x={x} y={y} width={barWidth} height={segmentHeight} rx="4" fill={series.color} opacity="0.9" />;
              })}
            </g>
          );
        })}

        {labelIndexes.map((index) => {
          const x = padding.left + getX(index, trend.length, innerWidth);
          return (
            <text key={index} x={x} y={height - 10} textAnchor="middle" className="fill-slate-500 text-[11px]">
              {formatAxisDate(trend[index].date, trend[index].endDate, mode)}
            </text>
          );
        })}
      </svg>
      {activePoint ? <ChartTooltip point={activePoint} mode={mode} selectedKeys={selectedKeys} /> : null}
    </div>
  );
}

function PieCompositionChart({ items, total }) {
  const [activeKey, setActiveKey] = useState(items[0]?.key ?? null);

  if (!total) {
    return <ChartEmptyState label="No contribution mix to render in the selected range." compact />;
  }

  const size = 280;
  const strokeWidth = 48;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  let startAngle = -90;
  const activeItem = items.find((item) => item.key === activeKey) ?? items[0];
  const activePercentage = total ? Math.round((activeItem.value / total) * 100) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-center xl:grid-cols-1">
      <div className="mx-auto w-full max-w-[280px]">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full">
          <circle cx={center} cy={center} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
          {items.map((item) => {
            const percentage = item.value / total;
            const endAngle = startAngle + percentage * 360;
            const path = describeArc(center, center, radius, startAngle, endAngle);
            const isActive = activeItem.key === item.key;
            startAngle = endAngle;
            return (
              <path
                key={item.key}
                d={path}
                fill="none"
                stroke={item.color}
                strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
                strokeLinecap="butt"
                opacity={isActive ? 1 : 0.78}
                onMouseEnter={() => setActiveKey(item.key)}
              />
            );
          })}
          <text x={center} y={center - 8} textAnchor="middle" className="fill-slate-500 text-[13px] font-semibold uppercase tracking-[0.16em]">
            {activeItem.label}
          </text>
          <text x={center} y={center + 24} textAnchor="middle" className="fill-slate-900 text-[36px] font-semibold">
            {activeItem.value}
          </text>
        </svg>
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-steel">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-ink">Selected slice</span>
            <span className="font-semibold text-ink">{activePercentage}%</span>
          </div>
          <p className="mt-2">Hover a slice or legend row to inspect the share for each content type.</p>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const percentage = total ? Math.round((item.value / total) * 100) : 0;
          const isActive = activeItem.key === item.key;
          return (
            <div
              key={item.key}
              className={`rounded-2xl border px-4 py-3 ${isActive ? 'border-slate-400 bg-white shadow-sm' : 'border-slate-200 bg-slate-50'}`}
              onMouseEnter={() => setActiveKey(item.key)}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <p className="text-sm font-semibold text-ink">{item.label}</p>
                </div>
                <p className="text-sm font-semibold text-ink">{item.value}</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: item.color }} />
              </div>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-steel">{percentage}% of selected-period growth</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChartEmptyState({ label, compact = false }) {
  const spacingClass = compact ? 'py-10' : 'py-16';

  return (
    <div className={`rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 text-center text-sm text-steel ${spacingClass}`}>
      {label}
    </div>
  );
}

function Legend({ selectedKeys, onToggleSeries }) {
  return (
    <div className="flex flex-wrap gap-3">
      {SERIES.map((series) => (
        <button
          key={series.key}
          type="button"
          onClick={() => onToggleSeries(series.key)}
          className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${selectedKeys.includes(series.key) ? 'border-slate-300 bg-white text-steel' : 'border-slate-200 bg-slate-100/70 text-slate-400'}`}
          aria-pressed={selectedKeys.includes(series.key)}
        >
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: series.color }} />
          {series.label}
        </button>
      ))}
    </div>
  );
}

function getX(index, totalPoints, width) {
  if (totalPoints <= 1) {
    return width / 2;
  }
  return (index / (totalPoints - 1)) * width;
}

function getLabelIndexes(length, maxLabels) {
  if (length <= maxLabels) {
    return Array.from({ length }, (_, index) => index);
  }

  const indexes = [0];
  const step = (length - 1) / (maxLabels - 1);
  for (let index = 1; index < maxLabels - 1; index += 1) {
    indexes.push(Math.round(index * step));
  }
  indexes.push(length - 1);
  return Array.from(new Set(indexes));
}

function getYAxisTicks(maxValue, segments) {
  return Array.from({ length: segments + 1 }, (_, index) => Math.round((maxValue / segments) * index));
}

function formatAxisDate(value, endValue, mode = 'day') {
  if (mode === 'week' && endValue) {
    return `${shortAxisDate(value)}-${shortAxisDate(endValue)}`;
  }

  return shortAxisDate(value);
}

function shortAxisDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function ChartTooltip({ point, mode, cumulative = false, selectedKeys }) {
  const activeSeries = SERIES.filter((series) => selectedKeys.includes(series.key));
  const selectedTotal = activeSeries.reduce((sum, series) => sum + Number(point[series.key] ?? 0), 0);

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-steel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-ink">{formatTooltipRange(point.date, point.endDate, mode)}</p>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-steel">
          {cumulative ? 'Cumulative totals' : 'New records in bucket'}
        </p>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        {activeSeries.map((series) => (
          <div key={series.key} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: series.color }} />
              <span>{series.label}</span>
            </div>
            <span className="font-semibold text-ink">{point[series.key] ?? 0}</span>
          </div>
        ))}
      </div>
      {!cumulative ? <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-steel">Bucket total: {selectedTotal}</p> : null}
    </div>
  );
}

function formatTooltipRange(value, endValue, mode) {
  if (mode === 'week' && endValue) {
    return `${formatLongDate(value)} - ${formatLongDate(endValue)}`;
  }

  return formatLongDate(value);
}

function formatLongDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function aggregateTrend(trend, rangeType) {
  const shouldUseWeeklyBuckets = rangeType === 'custom' && trend.length > 45;
  if (!shouldUseWeeklyBuckets) {
    return {
      mode: 'day',
      points: trend.map((point) => ({
        ...point,
        label: point.date,
        endDate: point.date,
      })),
    };
  }

  const weeklyPoints = [];
  for (let index = 0; index < trend.length; index += 7) {
    const bucket = trend.slice(index, index + 7);
    const firstPoint = bucket[0];
    const lastPoint = bucket[bucket.length - 1];
    weeklyPoints.push({
      date: firstPoint.date,
      endDate: lastPoint.date,
      label: `${firstPoint.date}-${lastPoint.date}`,
      contactSubmissions: sumBucket(bucket, 'contactSubmissions'),
      clients: sumBucket(bucket, 'clients'),
      blogPosts: sumBucket(bucket, 'blogPosts'),
      portfolioItems: sumBucket(bucket, 'portfolioItems'),
      total: sumBucket(bucket, 'total'),
    });
  }

  return {
    mode: 'week',
    points: weeklyPoints,
  };
}

function sumBucket(bucket, key) {
  return bucket.reduce((sum, point) => sum + Number(point[key] ?? 0), 0);
}

function getAggregationLabel(mode, fromDate, toDate) {
  if (!fromDate || !toDate) {
    return mode === 'week' ? 'Weekly buckets' : 'Daily buckets';
  }

  return mode === 'week'
    ? `Weekly buckets for ${shortAxisDate(fromDate)}-${shortAxisDate(toDate)}`
    : `Daily buckets for ${shortAxisDate(fromDate)}-${shortAxisDate(toDate)}`;
}

function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeArc(centerX, centerY, radius, startAngle, endAngle) {
  const start = polarToCartesian(centerX, centerY, radius, endAngle);
  const end = polarToCartesian(centerX, centerY, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}