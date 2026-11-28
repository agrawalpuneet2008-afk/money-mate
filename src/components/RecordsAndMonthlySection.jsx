import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  CalendarDays,
  FileDown,
  Flame,
  TrendingDown,
  TrendingUp,
  Filter,
  Calendar,
  Award,
} from 'lucide-react';
import { ALL_LEDGER_CATEGORIES, CATEGORY_MAP } from '../data/demoData';
import { CategoryIcon } from './CategoryIcon';
import {
  buildDailyCategoryLedger,
  getAvailableMonths,
  calculateMonthlySummary,
  formatINR,
  toMonthKey,
  formatMonthLabel,
} from '../utils/finance';
import { downloadMonthlySummaryPDF } from '../utils/pdfExport';

export function RecordsAndMonthlySection({
  expenses,
  splits,
  groups,
  dailyLimit,
  userProfile,
}) {
  const [activeTab, setActiveTab] = useState('monthly');
  const [selectedMonth, setSelectedMonth] = useState(() => toMonthKey(new Date()));
  const [filterDate, setFilterDate] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const ledgerItems = useMemo(
    () => buildDailyCategoryLedger(expenses, splits, groups),
    [expenses, splits, groups]
  );

  const availableMonths = useMemo(
    () => getAvailableMonths(ledgerItems),
    [ledgerItems]
  );

  const monthlySummary = useMemo(
    () => calculateMonthlySummary(ledgerItems, selectedMonth, dailyLimit),
    [ledgerItems, selectedMonth, dailyLimit]
  );

  const filteredLedger = useMemo(() => {
    return ledgerItems.filter((item) => {
      if (filterDate) {
        if (item.dateKey !== filterDate) return false;
      } else if (item.monthKey !== selectedMonth) {
        return false;
      }
      if (filterCategory !== 'All' && item.category !== filterCategory) {
        return false;
      }
      return true;
    });
  }, [ledgerItems, selectedMonth, filterDate, filterCategory]);

  const filteredTotal = useMemo(
    () =>
      Math.round(
        filteredLedger.reduce((sum, item) => sum + item.amount, 0) * 100
      ) / 100,
    [filteredLedger]
  );

  const handleDownloadPDF = () => {
    downloadMonthlySummaryPDF({
      summary: monthlySummary,
      userProfile,
      dailyLimit,
    });
  };

  return (
    <section id="section-monthly" className="bento-card p-5 sm:p-6 space-y-5">
      {/* Top Header + Tabs + Month Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
            Structured Records &amp; Reports
          </span>
          <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5">
            {activeTab === 'monthly'
              ? 'End-of-Month Expense Summary'
              : 'Daily Category Spending Record'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Month Selector */}
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F3EE] dark:bg-[#262522] border border-[#E6E4DD] dark:border-[#3A3833] text-xs font-semibold text-[#18181B] dark:text-[#F5F3EE]">
            <Calendar className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#A7F3D0]" />
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setFilterDate('');
              }}
              className="bg-transparent focus:outline-none text-xs font-semibold cursor-pointer"
              aria-label="Select month"
            >
              {availableMonths.map((mk) => (
                <option
                  key={mk}
                  value={mk}
                  className="bg-white dark:bg-[#1C1B19]"
                >
                  {formatMonthLabel(mk)}
                </option>
              ))}
            </select>
          </label>

          {/* Tab Switcher */}
          <div className="inline-flex rounded-lg bg-[#F5F3EE] dark:bg-[#262522] p-1 border border-[#E6E4DD] dark:border-[#3A3833]">
            <button
              type="button"
              onClick={() => setActiveTab('daily')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'daily'
                  ? 'bg-[#FFFFFF] dark:bg-[#1C1B19] text-[#18181B] dark:text-[#F5F3EE] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#18181B]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Daily Category Record
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('monthly')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'monthly'
                  ? 'bg-[#FFFFFF] dark:bg-[#1C1B19] text-[#18181B] dark:text-[#F5F3EE] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#18181B]'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Monthly Summary
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: DAILY CATEGORY SPENDING RECORD */}
      {activeTab === 'daily' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                  <Filter className="w-3.5 h-3.5 text-[#1B4332]" />
                  Filter by Date:
                </span>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="px-2.5 py-1 rounded-md bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs font-medium text-[#18181B] dark:text-[#F5F3EE] focus:outline-none tabular-nums"
                  aria-label="Filter daily category record by date"
                />
                {filterDate && (
                  <button
                    type="button"
                    onClick={() => setFilterDate('')}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#ECFDF5] text-[#1B4332] border border-[#D1FAE5] hover:bg-[#D1FAE5]"
                  >
                    Show All in {monthlySummary.monthLabel}
                  </button>
                )}
              </div>

              <div className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                Showing {filteredLedger.length}{' '}
                {filteredLedger.length === 1 ? 'record' : 'records'} • Total:{' '}
                <span className="font-bold text-[#18181B] dark:text-[#F5F3EE]">
                  {formatINR(filteredTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFilterCategory('All')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  filterCategory === 'All'
                    ? 'bg-[#18181B] dark:bg-[#F5F3EE] text-[#FFFFFF] dark:text-[#18181B] border-[#18181B]'
                    : 'bg-white dark:bg-[#1C1B19] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#2E2D2A] hover:border-[#18181B]/30'
                }`}
              >
                All Categories
              </button>
              {ALL_LEDGER_CATEGORIES.map((cat) => {
                const active = filterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilterCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      active
                        ? 'bg-[#18181B] dark:bg-[#F5F3EE] text-[#FFFFFF] dark:text-[#18181B] border-[#18181B]'
                        : 'bg-white dark:bg-[#1C1B19] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#2E2D2A] hover:border-[#18181B]/30'
                    }`}
                  >
                    <CategoryIcon category={cat.id} className="w-3 h-3" />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E6E4DD] dark:border-[#2E2D2A] max-h-[380px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#F5F3EE] dark:bg-[#262522] text-[11px] font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E] border-b border-[#E6E4DD] dark:border-[#2E2D2A]">
                <tr>
                  <th className="py-2.5 px-3.5">Date</th>
                  <th className="py-2.5 px-2.5">Time</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Note</th>
                  <th className="py-2.5 px-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {filteredLedger.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 px-4 text-center text-[#57534E]"
                    >
                      No records match the selected date or category.
                    </td>
                  </tr>
                ) : (
                  filteredLedger.map((item, idx) => {
                    const catMeta =
                      CATEGORY_MAP[item.category] || CATEGORY_MAP.Misc;
                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-[#FAF9F6] dark:hover:bg-[#262522]/45 transition-colors ${
                          idx > 0 ? 'receipt-divider' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-medium text-[#18181B] dark:text-[#F5F3EE] whitespace-nowrap tabular-nums">
                          {item.dateLabel}
                        </td>
                        <td className="py-2.5 px-2.5 text-[#57534E] dark:text-[#A8A29E] whitespace-nowrap tabular-nums">
                          {item.timeLabel}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${catMeta.bgLight} ${catMeta.bgDark}`}
                          >
                            <CategoryIcon
                              category={item.category}
                              className="w-3 h-3"
                            />
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#57534E] dark:text-[#D6D3CB] max-w-[260px] truncate">
                          {item.note}
                        </td>
                        <td className="py-2.5 px-3.5 text-right font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE] whitespace-nowrap">
                          {formatINR(item.amount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: END-OF-MONTH EXPENSE SUMMARY & BRICK CRIMSON HIGHLIGHTING */}
      {activeTab === 'monthly' && (
        <div className="space-y-5">
          {/* Action Banner + PDF Export Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] px-4 py-3">
            <div className="text-xs text-[#57534E] dark:text-[#A8A29E] tabular-nums">
              Aggregated across{' '}
              <strong className="text-[#18181B] dark:text-[#F5F3EE]">
                {monthlySummary.transactionCount}
              </strong>{' '}
              entries in{' '}
              <strong className="text-[#18181B] dark:text-[#F5F3EE]">
                {monthlySummary.monthLabel}
              </strong>{' '}
              ({monthlySummary.daysInMonth} days • Avg{' '}
              <strong className="text-[#18181B] dark:text-[#F5F3EE]">
                {formatINR(monthlySummary.avgDailySpend)}/day
              </strong>
              )
            </div>

            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <FileDown className="w-4 h-4" />
              Download Monthly Summary (PDF)
            </button>
          </div>

          {/* 4 Monthly KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                Total Monthly Spent
              </p>
              <p className="font-bold text-2xl text-[#18181B] dark:text-[#F5F3EE] tabular-nums mt-1">
                {formatINR(monthlySummary.totalSpent)}
              </p>
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] mt-1">
                {monthlySummary.transactionCount} personal &amp; split entries
              </p>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                Total Monthly Budget
              </p>
              <p className="font-bold text-2xl text-[#18181B] dark:text-[#F5F3EE] tabular-nums mt-1">
                {formatINR(monthlySummary.monthlyBudget)}
              </p>
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] mt-1 tabular-nums">
                {formatINR(dailyLimit)}/day × {monthlySummary.daysInMonth} days
              </p>
            </div>

            <div
              className={`rounded-xl p-4 border ${
                monthlySummary.isOverspent
                  ? 'bg-[#FEF2F2] dark:bg-[#B91C1C]/15 border-[#FECACA] dark:border-[#B91C1C]/40'
                  : 'bg-[#ECFDF5] dark:bg-[#1B4332]/25 border-[#D1FAE5] dark:border-[#2D6A4F]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <p
                  className={`text-[11px] font-semibold uppercase tracking-wider ${
                    monthlySummary.isOverspent
                      ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      : 'text-[#1B4332] dark:text-[#A7F3D0]'
                  }`}
                >
                  {monthlySummary.isOverspent ? 'Monthly Overspend' : 'Net Savings'}
                </p>
                {monthlySummary.isOverspent ? (
                  <TrendingUp className="w-4 h-4 text-[#B91C1C]" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-[#1B4332] dark:text-[#A7F3D0]" />
                )}
              </div>
              <p
                className={`font-bold text-2xl tabular-nums mt-1 ${
                  monthlySummary.isOverspent
                    ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    : 'text-[#1B4332] dark:text-[#A7F3D0]'
                }`}
              >
                {monthlySummary.isOverspent ? '-' : '+'}
                {formatINR(Math.abs(monthlySummary.netBalance))}
              </p>
              <p
                className={`text-[11px] mt-1 ${
                  monthlySummary.isOverspent
                    ? 'text-[#991B1B] dark:text-[#FECACA]/80'
                    : 'text-[#1B4332]/85 dark:text-[#A7F3D0]/80'
                }`}
              >
                {monthlySummary.isOverspent
                  ? 'Exceeded monthly budget'
                  : 'Saved under monthly limit'}
              </p>
            </div>

            {/* Highest Expense Category Card (Brick Crimson #B91C1C + Rose Wash #FEF2F2) */}
            <div
              className={`rounded-xl p-4 border ${
                monthlySummary.highestCategory
                  ? 'bg-[#FEF2F2] dark:bg-[#B91C1C]/18 border-[#FECACA] dark:border-[#B91C1C]/50'
                  : 'bg-[#FAF9F6] dark:bg-[#141413] border-[#E6E4DD] dark:border-[#2E2D2A]'
              }`}
            >
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#B91C1C] text-white">
                <Flame className="w-3 h-3" />
                Highest Spend Category
              </span>

              {monthlySummary.highestCategory ? (
                <>
                  <p className="font-editorial font-bold text-xl text-[#B91C1C] dark:text-[#FCA5A5] mt-2 truncate">
                    {monthlySummary.highestCategory.label}
                  </p>
                  <p className="text-xs font-semibold text-[#B91C1C] dark:text-[#FECACA] mt-0.5 tabular-nums">
                    {formatINR(monthlySummary.highestCategory.amount)} •{' '}
                    {monthlySummary.highestCategory.percentage}% of month
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#57534E] mt-3">
                  No spending recorded this month yet.
                </p>
              )}
            </div>
          </div>

          {/* Category-wise Breakdown Table & Visual Progress Bars */}
          <div className="overflow-x-auto rounded-xl border border-[#E6E4DD] dark:border-[#2E2D2A]">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#F5F3EE] dark:bg-[#262522] text-[11px] font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E] border-b border-[#E6E4DD] dark:border-[#2E2D2A]">
                <tr>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-3 text-center">Entries</th>
                  <th className="py-3 px-4 w-48 sm:w-64">Share Progress</th>
                  <th className="py-3 px-3 text-right">% Share</th>
                  <th className="py-3 px-4 text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="text-xs sm:text-sm">
                {monthlySummary.categoryRows.map((row, idx) => {
                  const isTop = row.isHighest;
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        idx > 0 ? 'receipt-divider' : ''
                      } ${
                        isTop
                          ? 'bg-[#FEF2F2] dark:bg-[#B91C1C]/15 hover:bg-[#FEE2E2]/80'
                          : 'hover:bg-[#FAF9F6] dark:hover:bg-[#262522]/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                              isTop
                                ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                                : `${row.bgLight} ${row.bgDark}`
                            }`}
                          >
                            <CategoryIcon
                              category={row.id}
                              className="w-3.5 h-3.5"
                            />
                          </span>
                          <span
                            className={`font-semibold ${
                              isTop
                                ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold'
                                : 'text-[#18181B] dark:text-[#F5F3EE]'
                            }`}
                          >
                            {row.label}
                          </span>
                          {isTop && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#B91C1C] text-white">
                              <Award className="w-3 h-3" />
                              Highest Spend Category
                            </span>
                          )}
                        </div>
                      </td>

                      <td
                        className={`py-3 px-3 text-center font-medium tabular-nums ${
                          isTop
                            ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold'
                            : 'text-[#57534E] dark:text-[#A8A29E]'
                        }`}
                      >
                        {row.count}
                      </td>

                      <td className="py-3 px-4">
                        <div className="h-2.5 w-full rounded-full bg-[#F5F3EE] dark:bg-[#262522] overflow-hidden border border-[#E6E4DD] dark:border-[#3A3833]">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${row.percentage}%`,
                              backgroundColor: isTop ? '#B91C1C' : row.color,
                            }}
                          />
                        </div>
                      </td>

                      <td
                        className={`py-3 px-3 text-right font-semibold tabular-nums ${
                          isTop
                            ? 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold'
                            : 'text-[#57534E] dark:text-[#D6D3CB]'
                        }`}
                      >
                        {row.percentage}%
                      </td>

                      <td
                        className={`py-3 px-4 text-right font-bold tabular-nums whitespace-nowrap ${
                          isTop
                            ? 'text-[#B91C1C] dark:text-[#FCA5A5] text-base'
                            : 'text-[#18181B] dark:text-[#F5F3EE]'
                        }`}
                      >
                        {formatINR(row.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
