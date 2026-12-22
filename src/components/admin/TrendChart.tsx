import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { TrendPoint } from '@/lib/api';
import { EASE } from '@/utils/motion';

interface TrendChartProps {
  title: string;
  subtitle: string;
  data: TrendPoint[];
  accentColor?: string;
  valueLabel: string;
}

function formatShortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function TrendChart({
  title,
  subtitle,
  data,
  accentColor = '#B58B62',
  valueLabel,
}: TrendChartProps) {
  const reduce = useReducedMotion();
  const gradientId = useId();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const totalInPeriod = data.reduce((sum, pt) => sum + pt.count, 0);
  const maxVal = Math.max(...data.map((pt) => pt.count), 1);

  const width = 560;
  const height = 190;
  const padX = 14;
  const padTop = 18;
  const padBottom = 26;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const points = data.map((pt, idx) => {
    const x =
      data.length > 1
        ? padX + (idx / (data.length - 1)) * innerW
        : padX + innerW / 2;
    const y = padTop + innerH - (pt.count / maxVal) * innerH;
    return { x, y, ...pt };
  });

  const linePath =
    points.length > 0
      ? points
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ')
      : '';

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const activePoint =
    hoveredIndex !== null && points[hoveredIndex] ? points[hoveredIndex] : null;

  const startLabel = data[0] ? formatShortDate(data[0].date) : '';
  const midLabel = data[Math.floor(data.length / 2)]
    ? formatShortDate(data[Math.floor(data.length / 2)].date)
    : '';
  const endLabel = data[data.length - 1]
    ? formatShortDate(data[data.length - 1].date)
    : '';

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_1px_3px_rgba(23,23,23,0.04)] transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(23,23,23,0.06)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold tracking-tight text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
        </div>
        <div className="rounded-xl bg-cream px-3 py-1.5 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            30-Day Total
          </p>
          <p className="font-display text-lg font-bold leading-tight text-ink">
            {totalInPeriod}
          </p>
        </div>
      </div>

      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-48 w-full overflow-visible"
          role="img"
          aria-label={`${title} chart`}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + innerH * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#171717"
                strokeOpacity="0.06"
                strokeDasharray="3 4"
              />
            );
          })}

          {/* Area Fill */}
          {areaPath && (
            <motion.path
              d={areaPath}
              fill={`url(#${gradientId})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
            />
          )}

          {/* Trend Line */}
          {linePath && (
            <motion.path
              d={linePath}
              fill="none"
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduce ? undefined : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.85, ease: EASE }}
            />
          )}

          {/* Active Hover Crosshair & Dot */}
          {activePoint && (
            <>
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + innerH}
                stroke="#171717"
                strokeOpacity="0.18"
                strokeDasharray="3 3"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="5"
                fill="#FFFFFF"
                stroke={accentColor}
                strokeWidth="2.5"
              />
            </>
          )}

          {/* Invisible Hover Targets */}
          {points.map((pt, idx) => {
            const sliceW = innerW / Math.max(points.length, 1);
            return (
              <rect
                key={pt.date}
                x={pt.x - sliceW / 2}
                y={padTop}
                width={sliceW}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoveredIndex(idx)}
                onFocus={() => setHoveredIndex(idx)}
                className="cursor-pointer"
              />
            );
          })}

          {/* X-axis Labels */}
          <text
            x={padX}
            y={height - 6}
            fontSize="10"
            fill="#6B6560"
            textAnchor="start"
          >
            {startLabel}
          </text>
          <text
            x={width / 2}
            y={height - 6}
            fontSize="10"
            fill="#6B6560"
            textAnchor="middle"
          >
            {midLabel}
          </text>
          <text
            x={width - padX}
            y={height - 6}
            fontSize="10"
            fill="#6B6560"
            textAnchor="end"
          >
            {endLabel}
          </text>
        </svg>

        {/* Floating Tooltip */}
        {activePoint && (
          <div
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-xl border border-black/10 bg-ink px-3 py-1.5 text-center text-cream shadow-lg"
            style={{
              left: `${Math.min(Math.max((activePoint.x / width) * 100, 12), 88)}%`,
            }}
          >
            <p className="text-[10px] font-medium text-cream/70">
              {formatShortDate(activePoint.date)}
            </p>
            <p className="text-xs font-bold">
              {activePoint.count} {valueLabel}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
