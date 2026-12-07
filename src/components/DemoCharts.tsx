import React from 'react';
import { formatINR, formatKg } from '../data/demoData';
import { DemoBooking, MaterialCategory } from '../types/waste';

const CATEGORY_COLORS: Record<MaterialCategory, string> = {
  Metals: '#14532D',
  Paper: '#CA8A04',
  Plastics: '#059669',
  Glass: '#65A30D',
};

export function MaterialCategoryChart({
  data,
}: {
  data: { category: MaterialCategory; kg: number; value: number }[];
}) {
  const maxKg = Math.max(...data.map((d) => d.kg), 1);

  return (
    <div className="space-y-4">
      {data.map((row) => {
        const pct = Math.max(4, Math.round((row.kg / maxKg) * 100));
        return (
          <div key={row.category} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#17281D]">{row.category}</span>
              <div className="flex items-center gap-3 text-xs text-[#4F6357] font-mono-tabular">
                <span>{formatKg(row.kg)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#14532D]">{formatINR(row.value)}</span>
              </div>
            </div>
            <div className="w-full h-3 rounded-full bg-[#EDF3EE] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${row.kg === 0 ? 0 : pct}%`,
                  backgroundColor: CATEGORY_COLORS[row.category],
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RewardTrendSvgChart({ bookings }: { bookings: DemoBooking[] }) {
  const activeBookings = bookings
    .filter((b) => b.status !== 'Cancelled')
    .slice(0, 6)
    .reverse();

  if (activeBookings.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-sm text-[#5A6E61] bg-[#F6FAF7] rounded-xl border border-[#E3ECE5]">
        No active demo bookings available to chart.
      </div>
    );
  }

  const maxVal = Math.max(
    ...activeBookings.map((b) => Math.max(b.estimatedReward, b.verifiedReward ?? 0)),
    100
  );

  const chartHeight = 160;
  const barWidth = 34;
  const gap = 36;
  const svgWidth = Math.max(360, activeBookings.length * (barWidth + gap) + 48);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${svgWidth} 215`}
        className="w-full min-w-[360px] h-56"
        role="img"
        aria-label="Demonstration booking reward comparison chart"
      >
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = 16 + chartHeight * (1 - step);
          const labelVal = Math.round(maxVal * step);
          return (
            <g key={step}>
              <line
                x1={44}
                y1={y}
                x2={svgWidth - 16}
                y2={y}
                stroke="#E4ECE6"
                strokeDasharray={step === 0 ? undefined : '3 3'}
              />
              <text
                x={38}
                y={y + 4}
                textAnchor="end"
                className="fill-[#647A6C] text-[10px]"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                ₹{labelVal}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {activeBookings.map((booking, idx) => {
          const x = 56 + idx * (barWidth + gap);
          const estHeight = Math.max(4, (booking.estimatedReward / maxVal) * chartHeight);
          const verVal = booking.verifiedReward ?? booking.estimatedReward;
          const verHeight = Math.max(4, (verVal / maxVal) * chartHeight);
          const isPaid = booking.status === 'Demo Payout Completed';
          const shortId = booking.id.replace('WTC-2026-', '#');

          return (
            <g key={booking.id}>
              {/* Estimated bar */}
              <rect
                x={x}
                y={16 + chartHeight - estHeight}
                width={barWidth / 2 - 2}
                height={estHeight}
                rx={3}
                fill="#A7F3D0"
              />
              {/* Verified or Projected bar */}
              <rect
                x={x + barWidth / 2}
                y={16 + chartHeight - verHeight}
                width={barWidth / 2 - 2}
                height={verHeight}
                rx={3}
                fill={isPaid ? '#14532D' : '#059669'}
              />
              <text
                x={x + barWidth / 2}
                y={196}
                textAnchor="middle"
                className="fill-[#415749] text-[10px]"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {shortId}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center gap-5 text-xs text-[#4F6357] mt-1 px-2">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#A7F3D0] inline-block" />
          Estimated Reward
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#059669] inline-block" />
          Verified / In Progress
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#14532D] inline-block" />
          Simulated Paid
        </span>
      </div>
    </div>
  );
}
