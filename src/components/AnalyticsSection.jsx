import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  PieChart,
  Download,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import {
  getLast7DaysSeries,
  getCategoryBreakdown,
  getBudgetStatus,
  formatINR,
  exportToCSV,
} from '../utils/finance';

export function AnalyticsSection({
  expenses,
  splits,
  groups,
  dailyLimit,
  includeSplitsInDailyLimit,
  onClearDemoData,
  onRestoreDemoData,
}) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [hoveredCatId, setHoveredCatId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const sevenDays = useMemo(
    () => getLast7DaysSeries(expenses, splits, includeSplitsInDailyLimit),
    [expenses, splits, includeSplitsInDailyLimit]
  );

  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(expenses, splits, includeSplitsInDailyLimit),
    [expenses, splits, includeSplitsInDailyLimit]
  );

  const maxChartVal = useMemo(() => {
    const maxDay = Math.max(...sevenDays.map((d) => d.total), 0);
    return Math.max(maxDay, dailyLimit, 100) * 1.15;
  }, [sevenDays, dailyLimit]);

  const weeklyTotal = sevenDays.reduce((sum, d) => sum + d.total, 0);
  const totalCatAmount = categoryBreakdown.reduce((s, c) => s + c.amount, 0);

  const donutRadius = 56;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let accumulatedOffset = 0;
  const donutSegments = categoryBreakdown.map((cat) => {
    const fraction = totalCatAmount > 0 ? cat.amount / totalCatAmount : 0;
    const dashLength = fraction * donutCircumference;
    const segment = {
      ...cat,
      dashArray: `${dashLength} ${donutCircumference}`,
      dashOffset: -accumulatedOffset,
    };
    accumulatedOffset += dashLength;
    return segment;
  });

  const activeCategory =
    categoryBreakdown.find((c) => c.id === hoveredCatId) || null;

  return (
    <section id="section-analytics" className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* 7-Day Spending Bar Chart */}
        <div className="lg:col-span-7 bento-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                7-Day Trend
              </span>
              <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1B4332] dark:text-[#A7F3D0]" />
                Weekly Spending vs Daily Limit
              </h2>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                7-Day Total
              </p>
              <p className="font-bold text-base text-[#18181B] dark:text-[#F5F3EE]">
                {formatINR(weeklyTotal)}
              </p>
            </div>
          </div>

          <div className="relative pt-6 pb-2">
            {/* Limit Reference Line */}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-[#D97706] pointer-events-none z-10 flex justify-end"
              style={{
                bottom: `${Math.min(
                  (dailyLimit / maxChartVal) * 160 + 28,
                  188
                )}px`,
              }}
            >
              <span className="text-[10px] font-semibold text-[#D97706] bg-[#FFFFFF] dark:bg-[#1C1B19] px-1.5 -mt-2.5 rounded tabular-nums">
                Limit {formatINR(dailyLimit)}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44">
              {sevenDays.map((day) => {
                const barHeightPx = Math.max(
                  (day.total / maxChartVal) * 160,
                  day.total > 0 ? 8 : 4
                );
                const status = getBudgetStatus(day.total, dailyLimit);
                const isHovered = hoveredDay?.key === day.key;

                return (
                  <div
                    key={day.key}
                    onMouseEnter={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="flex flex-col items-center justify-end h-full relative group cursor-pointer"
                  >
                    {isHovered && (
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#18181B] text-[#FAF9F6] text-[11px] font-bold shadow-md whitespace-nowrap z-20 pointer-events-none tabular-nums">
                        {day.fullDate}: {formatINR(day.total)}
                      </div>
                    )}

                    <span className="text-[10px] font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1 hidden sm:block tabular-nums">
                      {day.total > 0 ? `₹${Math.round(day.total)}` : ''}
                    </span>

                    <div
                      className="w-full max-w-[36px] rounded-t-md transition-all duration-500 group-hover:opacity-85"
                      style={{
                        height: `${barHeightPx}px`,
                        backgroundColor:
                          day.total === 0 ? '#E6E4DD' : status.hex,
                      }}
                    />

                    <span
                      className={`text-[11px] mt-2 font-medium ${
                        day.label === 'Today'
                          ? 'text-[#1B4332] dark:text-[#A7F3D0] font-bold'
                          : 'text-[#57534E] dark:text-[#A8A29E]'
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Breakdown Donut Chart */}
        <div className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                Spending Mix
              </span>
              <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-[#57534E]" />
                Category Breakdown
              </h2>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#57534E]">
              Add expenses to see your category breakdown chart.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-5 my-auto">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 144 144">
                  <circle
                    cx="72"
                    cy="72"
                    r={donutRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="18"
                    className="text-[#F5F3EE] dark:text-[#262522]"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.id}
                      cx="72"
                      cy="72"
                      r={donutRadius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={hoveredCatId === seg.id ? 22 : 18}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      onMouseEnter={() => setHoveredCatId(seg.id)}
                      onMouseLeave={() => setHoveredCatId(null)}
                      className="transition-all duration-300 cursor-pointer"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none tabular-nums">
                  <span className="text-[10px] text-[#57534E] truncate max-w-[85px]">
                    {activeCategory ? activeCategory.shortLabel : 'All Time'}
                  </span>
                  <span className="font-bold text-base text-[#18181B] dark:text-[#F5F3EE]">
                    {formatINR(
                      activeCategory ? activeCategory.amount : totalCatAmount
                    )}
                  </span>
                  {activeCategory && (
                    <span className="text-[10px] font-semibold text-[#1B4332]">
                      {activeCategory.percentage}%
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 w-full space-y-1.5">
                {categoryBreakdown.map((cat) => (
                  <div
                    key={cat.id}
                    onMouseEnter={() => setHoveredCatId(cat.id)}
                    onMouseLeave={() => setHoveredCatId(null)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      hoveredCatId === cat.id
                        ? 'bg-[#F5F3EE] dark:bg-[#262522]'
                        : 'hover:bg-[#FAF9F6] dark:hover:bg-[#262522]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-[#18181B] dark:text-[#F5F3EE] truncate">
                        {cat.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-bold text-[#18181B] dark:text-[#F5F3EE]">
                        {formatINR(cat.amount)}
                      </span>
                      <span className="text-[11px] text-[#57534E] w-8 text-right">
                        {cat.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Data Persistence & Export Controls */}
      <div className="bento-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#18181B] dark:text-[#F5F3EE]">
            Local Storage Auto-Sync Active
          </p>
          <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            Your expenses, roommate groups, and balances stay saved on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportToCSV(expenses, splits, groups)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] hover:bg-[#143326] text-white transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={onRestoreDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#F5F3EE] dark:bg-[#262522] hover:bg-[#ECE9E1] text-[#18181B] dark:text-[#F5F3EE] border border-[#E6E4DD] dark:border-[#3A3833] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Demo Data
          </button>

          {confirmClear ? (
            <div className="inline-flex items-center gap-1.5 bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-2.5 py-1">
              <span className="text-[11px] font-semibold text-[#B91C1C]">
                Clear all?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearDemoData();
                  setConfirmClear(false);
                }}
                className="px-2 py-1 rounded bg-[#B91C1C] text-white text-[11px] font-bold"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 rounded text-[11px] font-semibold text-[#57534E]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear My Data
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
