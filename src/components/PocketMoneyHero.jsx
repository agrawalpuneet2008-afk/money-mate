import React from 'react';
import {
  AlertTriangle,
  TrendingUp,
  ShieldCheck,
  Flame,
  Users,
} from 'lucide-react';
import { formatINR, getBudgetStatus } from '../utils/finance';

export function PocketMoneyHero({
  dailySpend,
  dailyLimit,
  includeSplitsInDailyLimit,
  onToggleIncludeSplits,
}) {
  const status = getBudgetStatus(dailySpend.total, dailyLimit);
  const clampedPercent = Math.min(status.percentage, 100);

  // Circular gauge geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (clampedPercent / 100) * circumference;

  const badgeStyles = {
    safe: 'bg-[#ECFDF5] text-[#1B4332] border-[#D1FAE5] dark:bg-[#1B4332]/35 dark:text-[#A7F3D0] dark:border-[#2D6A4F]',
    warning:
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#D97706]/20 dark:text-[#FCD34D] dark:border-[#D97706]/40',
    exceeded:
      'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#B91C1C]/20 dark:text-[#FCA5A5] dark:border-[#B91C1C]/40',
  };

  return (
    <section
      id="section-overview"
      className={`bento-card p-5 sm:p-6 flex flex-col justify-between ${
        status.tier === 'exceeded' ? 'animate-coral-border' : ''
      }`}
    >
      {/* Persistent Overspend Alert Banner when daily limit exceeded */}
      {status.tier === 'exceeded' && (
        <div className="mb-4 rounded-xl bg-[#FEF2F2] dark:bg-[#B91C1C]/15 border border-[#FECACA] dark:border-[#B91C1C]/40 px-4 py-3 flex items-start sm:items-center gap-3">
          <div className="p-2 rounded-lg bg-[#B91C1C] text-white shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums">
              Daily Limit Exceeded by {formatINR(status.overspent)}
            </p>
            <p className="text-[11px] sm:text-xs text-[#991B1B] dark:text-[#FECACA]/90 mt-0.5 tabular-nums">
              Today’s cumulative spend is {formatINR(dailySpend.total)} vs your{' '}
              {formatINR(dailyLimit)} budget.
            </p>
          </div>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
            Today’s Pocket-Money Meter
          </span>
          <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5">
            Daily Spend Overview
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border tabular-nums ${
            badgeStyles[status.tier]
          }`}
        >
          {status.tier === 'safe' && <ShieldCheck className="w-3.5 h-3.5" />}
          {status.tier === 'warning' && <TrendingUp className="w-3.5 h-3.5" />}
          {status.tier === 'exceeded' && <Flame className="w-3.5 h-3.5" />}
          {status.label} • {status.percentage}%
        </span>
      </div>

      {/* Main Meter Body: Circular SVG + Stats */}
      <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
        {/* Circular Gauge */}
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 136 136">
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="11"
              className="text-[#F5F3EE] dark:text-[#262522]"
            />
            <circle
              cx="68"
              cy="68"
              r={radius}
              fill="none"
              stroke={status.hex}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2 tabular-nums">
            <span className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
              Spent Today
            </span>
            <span
              className="font-bold text-xl tracking-tight"
              style={{ color: status.hex }}
            >
              {formatINR(dailySpend.total)}
            </span>
            <span className="text-[10px] text-[#57534E] dark:text-[#A8A29E]">
              of {formatINR(dailyLimit)}
            </span>
          </div>
        </div>

        {/* Right Side Details & Linear Bar */}
        <div className="flex-1 w-full space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-3">
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                {status.tier === 'exceeded' ? 'Overspent By' : 'Remaining Today'}
              </p>
              <p
                className="font-bold text-xl sm:text-2xl tabular-nums mt-0.5"
                style={{
                  color: status.tier === 'exceeded' ? '#B91C1C' : status.hex,
                }}
              >
                {status.tier === 'exceeded'
                  ? `+${formatINR(status.overspent)}`
                  : formatINR(status.remaining)}
              </p>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-3">
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                Breakdown
              </p>
              <p className="text-xs font-semibold text-[#18181B] dark:text-[#F5F3EE] mt-1 tabular-nums">
                Personal: {formatINR(dailySpend.personal)}
              </p>
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                Hostel Share:{' '}
                {includeSplitsInDailyLimit
                  ? formatINR(dailySpend.splitShare)
                  : 'Off (Not counted)'}
              </p>
            </div>
          </div>

          {/* Linear Progress Bar */}
          <div>
            <div className="flex justify-between text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E] mb-1.5 tabular-nums">
              <span>0%</span>
              <span className="text-[#D97706]">80% Warning</span>
              <span>100% ({formatINR(dailyLimit)})</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F5F3EE] dark:bg-[#262522] overflow-hidden relative border border-[#E6E4DD] dark:border-[#2E2D2A]">
              <div
                className="absolute top-0 bottom-0 w-px bg-[#D97706] z-10"
                style={{ left: '80%' }}
              />
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${clampedPercent}%`,
                  backgroundColor: status.hex,
                }}
              />
            </div>
          </div>

          {/* Hostel Split Share Inclusion Toggle */}
          <div className="receipt-divider pt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#D6D3CB]">
              <Users className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#A7F3D0] shrink-0" />
              <span>Count my hostel split share in today’s limit</span>
            </div>
            <button
              type="button"
              onClick={onToggleIncludeSplits}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                includeSplitsInDailyLimit
                  ? 'bg-[#1B4332]'
                  : 'bg-[#D6D3CB] dark:bg-[#3F3D38]'
              }`}
              role="switch"
              aria-checked={includeSplitsInDailyLimit}
              aria-label="Count my hostel split share in today's daily limit"
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  includeSplitsInDailyLimit ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
