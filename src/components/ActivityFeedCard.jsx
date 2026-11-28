import React, { useState, useMemo } from 'react';
import { Trash2, Receipt, Users } from 'lucide-react';
import { CATEGORY_MAP, HOSTEL_SPLIT_CATEGORY } from '../data/demoData';
import { CategoryIcon } from './CategoryIcon';
import { formatINR, formatActivityTime } from '../utils/finance';

export function ActivityFeedCard({
  expenses,
  splits,
  groups,
  onDeleteExpense,
  onDeleteSplit,
}) {
  const [filter, setFilter] = useState('all');

  const groupMap = useMemo(
    () => Object.fromEntries(groups.map((g) => [g.id, g.name])),
    [groups]
  );

  const feedItems = useMemo(() => {
    const personalItems = expenses.map((e) => ({
      kind: 'personal',
      id: e.id,
      title: e.note || e.category,
      subtitle: e.category,
      amount: e.amount,
      timestamp: e.timestamp,
      raw: e,
    }));

    const splitItems = splits.map((s) => ({
      kind: 'split',
      id: s.id,
      title: s.title,
      subtitle: `${groupMap[s.groupId] || 'Hostel'} • Paid by ${s.paidBy}`,
      amount: s.totalAmount,
      yourShare: s.shares?.You ?? 0,
      timestamp: s.timestamp,
      raw: s,
    }));

    let combined = [];
    if (filter === 'personal') combined = personalItems;
    else if (filter === 'splits') combined = splitItems;
    else combined = [...personalItems, ...splitItems];

    return combined.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [expenses, splits, groupMap, filter]);

  return (
    <section className="bento-card p-5 sm:p-6 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
            Ledger Timeline
          </span>
          <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5">
            Recent Activity Feed
          </h2>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex rounded-lg bg-[#F5F3EE] dark:bg-[#262522] p-1 border border-[#E6E4DD] dark:border-[#3A3833]">
          {[
            { id: 'all', label: 'All' },
            { id: 'personal', label: 'Personal' },
            { id: 'splits', label: 'Hostel Splits' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#FFFFFF] dark:bg-[#1C1B19] text-[#18181B] dark:text-[#F5F3EE] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#18181B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Activity List with receipt-style dashed dividers */}
      <div className="flex-1 max-h-[380px] overflow-y-auto rounded-xl border border-[#E6E4DD] dark:border-[#2E2D2A] bg-[#FAF9F6] dark:bg-[#141413]">
        {feedItems.length === 0 ? (
          <div className="py-12 text-center">
            <Receipt className="w-8 h-8 text-[#A8A29E] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#57534E] dark:text-[#A8A29E]">
              No transactions in this view yet.
            </p>
            <p className="text-xs text-[#78716C] mt-1">
              Log a daily expense or split a hostel bill to see it here.
            </p>
          </div>
        ) : (
          feedItems.map((item, idx) => {
            const catMeta =
              item.kind === 'personal'
                ? CATEGORY_MAP[item.subtitle] || CATEGORY_MAP.Misc
                : HOSTEL_SPLIT_CATEGORY;

            return (
              <div
                key={`${item.kind}-${item.id}`}
                className={`group flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#FFFFFF] dark:hover:bg-[#1C1B19] transition-colors ${
                  idx > 0 ? 'receipt-divider' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${catMeta.bgLight} ${catMeta.bgDark}`}
                  >
                    {item.kind === 'split' ? (
                      <Users className="w-4 h-4" />
                    ) : (
                      <CategoryIcon category={item.subtitle} className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-[#18181B] dark:text-[#F5F3EE] truncate">
                        {item.title}
                      </p>
                      {item.kind === 'split' && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#ECFDF5] text-[#1B4332] border border-[#D1FAE5] shrink-0">
                          Split
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] truncate">
                      {item.subtitle} • {formatActivityTime(item.timestamp)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="text-right tabular-nums">
                    <p className="font-bold text-sm text-[#18181B] dark:text-[#F5F3EE]">
                      {formatINR(item.amount)}
                    </p>
                    {item.kind === 'split' && (
                      <p className="text-[10px] font-medium text-[#1B4332] dark:text-[#A7F3D0]">
                        Your share: {formatINR(item.yourShare)}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      item.kind === 'personal'
                        ? onDeleteExpense(item.id)
                        : onDeleteSplit(item.id)
                    }
                    className="p-1.5 rounded-md text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-[#B91C1C]/20 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete entry"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
