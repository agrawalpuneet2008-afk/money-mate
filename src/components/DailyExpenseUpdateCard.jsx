import React, { useState, useRef, useMemo } from 'react';
import {
  Plus,
  IndianRupee,
  Calendar,
  Pencil,
  Trash2,
  Check,
  X,
  ReceiptText,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/demoData';
import { CategoryIcon } from './CategoryIcon';
import { formatINR, toLocalDateKey } from '../utils/finance';

const QUICK_AMOUNTS = [20, 50, 100, 150];

export function DailyExpenseUpdateCard({
  expenses,
  dailyLimit,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) {
  const todayKey = toLocalDateKey(new Date());

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Mess/Canteen');
  const [note, setNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const amountInputRef = useRef(null);

  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('Mess/Canteen');
  const [editNote, setEditNote] = useState('');
  const [editDate, setEditDate] = useState(todayKey);

  const isViewingToday = selectedDate === todayKey;

  const dayExpenses = useMemo(() => {
    return expenses
      .filter((e) => toLocalDateKey(e.timestamp) === selectedDate)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }, [expenses, selectedDate]);

  const runningDailyTotal = useMemo(() => {
    return (
      Math.round(
        dayExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0) * 100
      ) / 100
    );
  }, [dayExpenses]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) {
      amountInputRef.current?.focus();
      return;
    }

    const added = onAddExpense({
      amount: numeric,
      category,
      note,
      date: selectedDate,
    });

    if (added) {
      setAmount('');
      setNote('');
      amountInputRef.current?.focus();
    }
  };

  const handleQuickChip = (delta) => {
    const current = Number(amount) || 0;
    setAmount(String(current + delta));
    amountInputRef.current?.focus();
  };

  const startEdit = (expense) => {
    setEditingId(expense.id);
    setEditAmount(String(expense.amount));
    setEditCategory(expense.category);
    setEditNote(expense.note || '');
    setEditDate(toLocalDateKey(expense.timestamp));
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = (expenseId) => {
    const numeric = Number(editAmount);
    if (!numeric || numeric <= 0) return;
    const ok = onUpdateExpense(expenseId, {
      amount: numeric,
      category: editCategory,
      note: editNote,
      date: editDate,
    });
    if (ok) {
      setEditingId(null);
    }
  };

  const formatTimeOnly = (iso) =>
    new Date(iso).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <section id="section-add" className="bento-card p-5 sm:p-6 flex flex-col gap-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#A7F3D0]">
            Daily Expense Update
          </span>
          <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5">
            Log &amp; Manage {isViewingToday ? "Today's" : selectedDate} Spend
          </h2>
        </div>

        {/* Date selector */}
        <div className="flex items-center gap-2">
          {!isViewingToday && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayKey)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#ECFDF5] text-[#1B4332] border border-[#D1FAE5] hover:bg-[#D1FAE5] transition-colors"
            >
              Jump to Today
            </button>
          )}
          <label className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F3EE] dark:bg-[#262522] border border-[#E6E4DD] dark:border-[#3A3833] text-xs font-semibold text-[#18181B] dark:text-[#F5F3EE] cursor-pointer">
            <Calendar className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#A7F3D0] shrink-0" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || todayKey)}
              className="bg-transparent focus:outline-none text-xs font-semibold cursor-pointer tabular-nums"
              aria-label="Select date to log or review daily expenses"
            />
          </label>
        </div>
      </div>

      {/* Quick-Add Expense Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-4 space-y-3.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Amount Input */}
          <div className="sm:col-span-5">
            <label
              htmlFor="daily-expense-amount"
              className="block text-[11px] font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
            >
              Amount (₹)
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-[#57534E]">
                <IndianRupee className="w-4 h-4" />
              </div>
              <input
                ref={amountInputRef}
                id="daily-expense-amount"
                type="number"
                min="1"
                step="any"
                placeholder="e.g. 60"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-base font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332]"
                required
              />
            </div>
          </div>

          {/* Short Note */}
          <div className="sm:col-span-7">
            <label
              htmlFor="daily-expense-note"
              className="block text-[11px] font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
            >
              Short Note
            </label>
            <input
              id="daily-expense-note"
              type="text"
              placeholder="e.g. Evening chai & samosa, lab printouts..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs sm:text-sm text-[#18181B] dark:text-[#F5F3EE] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332]"
            />
          </div>
        </div>

        {/* Quick Amount Chips + Date */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickChip(val)}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold tabular-nums bg-[#FFFFFF] dark:bg-[#1C1B19] hover:bg-[#ECFDF5] dark:hover:bg-[#1B4332]/30 text-[#57534E] dark:text-[#D6D3CB] hover:text-[#1B4332] border border-[#E6E4DD] dark:border-[#2E2D2A] transition-colors"
              >
                +₹{val}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#57534E] dark:text-[#A8A29E] tabular-nums">
            Date: <strong className="text-[#18181B] dark:text-[#F5F3EE]">{selectedDate}</strong>
          </span>
        </div>

        {/* Category Chips */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                  active
                    ? 'bg-[#18181B] dark:bg-[#F5F3EE] text-[#FFFFFF] dark:text-[#18181B] border-[#18181B] dark:border-[#F5F3EE]'
                    : 'bg-[#FFFFFF] dark:bg-[#1C1B19] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#2E2D2A] hover:border-[#18181B]/30'
                }`}
              >
                <CategoryIcon category={cat.id} className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          className="w-full py-2.5 px-4 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Daily Expense
        </button>
      </form>

      {/* Today's / Selected Date's Daily Log Table */}
      <div className="flex-1 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-[#57534E]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              {isViewingToday ? "Today's Daily Log" : `Daily Log (${selectedDate})`}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F5F3EE] dark:bg-[#262522] text-[#57534E] dark:text-[#D6D3CB] border border-[#E6E4DD] dark:border-[#3A3833]">
              {dayExpenses.length} {dayExpenses.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#57534E] dark:text-[#A8A29E]">
              Running Total:
            </span>
            <span
              className={`font-bold text-sm tabular-nums ${
                runningDailyTotal > dailyLimit
                  ? 'text-[#B91C1C]'
                  : 'text-[#1B4332] dark:text-[#A7F3D0]'
              }`}
            >
              {formatINR(runningDailyTotal)}
            </span>
          </div>
        </div>

        {dayExpenses.length === 0 ? (
          <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-dashed border-[#E6E4DD] dark:border-[#2E2D2A] py-6 px-4 text-center">
            <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
              No personal expenses logged for {isViewingToday ? 'today' : selectedDate}.
            </p>
            <p className="text-[11px] text-[#78716C] mt-0.5">
              Use the quick-add form above to log an expense.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E6E4DD] dark:border-[#2E2D2A] max-h-60 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#F5F3EE] dark:bg-[#262522] text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E] border-b border-[#E6E4DD] dark:border-[#2E2D2A]">
                <tr>
                  <th className="py-2 px-3">Expense</th>
                  <th className="py-2 px-2 hidden sm:table-cell">Time</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {dayExpenses.map((exp, idx) => {
                  const catMeta =
                    CATEGORY_MAP[exp.category] || CATEGORY_MAP.Misc;
                  const isEditing = editingId === exp.id;

                  if (isEditing) {
                    return (
                      <tr
                        key={exp.id}
                        className="bg-[#ECFDF5] dark:bg-[#1B4332]/25 border-t border-[#D1FAE5]"
                      >
                        <td colSpan={4} className="p-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              type="number"
                              min="1"
                              step="any"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#141413] border border-[#1B4332] text-xs font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
                              aria-label="Edit amount"
                            />
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              className="sm:col-span-3 px-2 py-1.5 rounded-md bg-white dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
                              aria-label="Edit category"
                            >
                              {CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={editNote}
                              onChange={(e) => setEditNote(e.target.value)}
                              placeholder="Note"
                              className="sm:col-span-3 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
                              aria-label="Edit note"
                            />
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="sm:col-span-2 px-2 py-1.5 rounded-md bg-white dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] text-[11px] text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
                              aria-label="Edit date"
                            />
                            <div className="sm:col-span-2 flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => saveEdit(exp.id)}
                                className="p-1.5 rounded-md bg-[#1B4332] text-white hover:bg-[#143326] transition-colors"
                                title="Save changes"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="p-1.5 rounded-md bg-[#E6E4DD] dark:bg-[#2E2D2A] text-[#18181B] dark:text-[#F5F3EE] hover:bg-[#D6D3CB] transition-colors"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={exp.id}
                      className={`hover:bg-[#FAF9F6] dark:hover:bg-[#262522]/50 transition-colors ${
                        idx > 0 ? 'receipt-divider' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${catMeta.bgLight} ${catMeta.bgDark}`}
                          >
                            <CategoryIcon
                              category={exp.category}
                              className="w-3.5 h-3.5"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#18181B] dark:text-[#F5F3EE] truncate max-w-[160px] sm:max-w-[220px]">
                              {exp.note || exp.category}
                            </p>
                            <p className="text-[10px] text-[#57534E] dark:text-[#A8A29E]">
                              {catMeta.label}
                              <span className="sm:hidden">
                                {' '}
                                • {formatTimeOnly(exp.timestamp)}
                              </span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-[#57534E] dark:text-[#A8A29E] whitespace-nowrap hidden sm:table-cell tabular-nums">
                        {formatTimeOnly(exp.timestamp)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE] whitespace-nowrap">
                        {formatINR(exp.amount)}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(exp)}
                            className="p-1.5 rounded-md text-[#57534E] hover:text-[#1B4332] hover:bg-[#ECFDF5] dark:hover:bg-[#1B4332]/30 transition-colors"
                            title="Edit expense"
                            aria-label={`Edit ${exp.note || exp.category}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteExpense(exp.id)}
                            className="p-1.5 rounded-md text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-[#B91C1C]/20 transition-colors"
                            title="Delete expense"
                            aria-label={`Delete ${exp.note || exp.category}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
