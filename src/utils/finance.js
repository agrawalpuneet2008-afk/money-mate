import { CATEGORIES, ALL_LEDGER_CATEGORIES } from '../data/demoData.js';

export const LEGACY_CATEGORY_ALIASES = {
  'Canteen/Mess': 'Mess/Canteen',
  'Auto/Travel': 'Travel/Auto',
  Travel: 'Travel/Auto',
};

export function normalizeCategory(category) {
  return LEGACY_CATEGORY_ALIASES[category] || category || 'Misc';
}

/**
 * Format a number in INR (₹) cleanly without unnecessary decimal places.
 */
export function formatINR(amount) {
  const num = Number(amount) || 0;
  const rounded = Math.round(num * 100) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rounded % 1 === 0 ? 0 : 2,
  }).format(rounded);
}

/**
 * Return local YYYY-MM-DD key for any Date or ISO string.
 */
export function toLocalDateKey(dateInput) {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format a Date/ISO timestamp to a readable local datetime-local input value.
 */
export function toDateTimeLocalValue(dateInput = new Date()) {
  const d = new Date(dateInput);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function formatFriendlyDate(dateInput = new Date()) {
  return new Date(dateInput).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatActivityTime(isoString) {
  const d = new Date(isoString);
  const todayKey = toLocalDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);
  const key = toLocalDateKey(d);

  const timeStr = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (key === todayKey) return `Today, ${timeStr}`;
  if (key === yesterdayKey) return `Yesterday, ${timeStr}`;
  return (
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) +
    `, ${timeStr}`
  );
}

/**
 * Compute today's total spend: personal expenses + (optionally) user's share of today's hostel splits.
 */
export function calculateDailySpend(
  expenses,
  splits,
  dateKey,
  includeSplitsInDailyLimit
) {
  const personalToday = expenses
    .filter((e) => toLocalDateKey(e.timestamp) === dateKey)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const splitShareToday = includeSplitsInDailyLimit
    ? splits
        .filter((s) => toLocalDateKey(s.timestamp) === dateKey)
        .reduce((sum, s) => sum + Number(s.shares?.You || 0), 0)
    : 0;

  return {
    personal: Math.round(personalToday * 100) / 100,
    splitShare: Math.round(splitShareToday * 100) / 100,
    total: Math.round((personalToday + splitShareToday) * 100) / 100,
  };
}

/**
 * Determine dynamic status color & tier based on spent / limit ratio.
 * Emerald (#10B981) < 80%
 * Amber (#F59E0B) 80% - 100%
 * Coral Red (#EF4444) > 100%
 */
export function getBudgetStatus(spent, limit) {
  const safeLimit = Math.max(Number(limit) || 0, 1);
  const ratio = spent / safeLimit;
  const percentage = Math.round(ratio * 100);

  if (spent > safeLimit) {
    return {
      tier: 'exceeded',
      label: 'Limit Exceeded',
      hex: '#B91C1C',
      percentage,
      overspent: Math.round((spent - safeLimit) * 100) / 100,
      remaining: 0,
    };
  }

  if (ratio >= 0.8) {
    return {
      tier: 'warning',
      label: 'Near Limit',
      hex: '#D97706',
      percentage,
      overspent: 0,
      remaining: Math.round((safeLimit - spent) * 100) / 100,
    };
  }

  return {
    tier: 'safe',
    label: 'On Track',
    hex: '#1B4332',
    percentage,
    overspent: 0,
    remaining: Math.round((safeLimit - spent) * 100) / 100,
  };
}

/**
 * Compute simplified "Who Owes Whom" transfers for a group using net balance greedy matching.
 */
export function calculateGroupBalances(group, splits, settlements) {
  if (!group) {
    return { netByMember: {}, transfers: [], youOwe: 0, youAreOwed: 0 };
  }

  const net = {};
  group.members.forEach((m) => {
    net[m] = 0;
  });

  // Process splits belonging to this group
  splits
    .filter((s) => s.groupId === group.id)
    .forEach((split) => {
      const payer = split.paidBy;
      const total = Number(split.totalAmount || 0);
      if (net[payer] === undefined) net[payer] = 0;
      net[payer] += total;

      Object.entries(split.shares || {}).forEach(([member, share]) => {
        if (net[member] === undefined) net[member] = 0;
        net[member] -= Number(share || 0);
      });
    });

  // Process recorded settlements for this group
  settlements
    .filter((st) => st.groupId === group.id)
    .forEach((st) => {
      const amt = Number(st.amount || 0);
      if (net[st.from] === undefined) net[st.from] = 0;
      if (net[st.to] === undefined) net[st.to] = 0;
      // "from" paid "to" to settle debt -> "from" becomes less negative (+amt), "to" becomes less positive (-amt)
      net[st.from] += amt;
      net[st.to] -= amt;
    });

  const debtors = [];
  const creditors = [];

  Object.entries(net).forEach(([member, balance]) => {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded < -0.5) {
      debtors.push({ member, amount: -rounded });
    } else if (rounded > 0.5) {
      creditors.push({ member, amount: rounded });
    }
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const settleAmount = Math.round(Math.min(debtor.amount, creditor.amount) * 100) / 100;

    if (settleAmount > 0.5) {
      transfers.push({
        from: debtor.member,
        to: creditor.member,
        amount: settleAmount,
      });
    }

    debtor.amount -= settleAmount;
    creditor.amount -= settleAmount;

    if (debtor.amount <= 0.5) i++;
    if (creditor.amount <= 0.5) j++;
  }

  const youOwe = transfers
    .filter((t) => t.from === 'You')
    .reduce((sum, t) => sum + t.amount, 0);

  const youAreOwed = transfers
    .filter((t) => t.to === 'You')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    netByMember: net,
    transfers,
    youOwe: Math.round(youOwe * 100) / 100,
    youAreOwed: Math.round(youAreOwed * 100) / 100,
  };
}

/**
 * Compute last 7 days spending series for bar chart.
 */
export function getLast7DaysSeries(expenses, splits, includeSplitsInDailyLimit) {
  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const key = toLocalDateKey(d);
    const label =
      offset === 0
        ? 'Today'
        : d.toLocaleDateString('en-IN', { weekday: 'short' });
    const fullDate = d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });

    const spend = calculateDailySpend(
      expenses,
      splits,
      key,
      includeSplitsInDailyLimit
    );

    days.push({
      key,
      label,
      fullDate,
      personal: spend.personal,
      splitShare: spend.splitShare,
      total: spend.total,
    });
  }
  return days;
}

/**
 * Compute category breakdown across personal expenses (and optionally user's split shares under "Hostel Splits" or Misc).
 */
export function getCategoryBreakdown(expenses, splits, includeSplitsInDailyLimit) {
  const totals = {};
  CATEGORIES.forEach((c) => {
    totals[c.id] = 0;
  });

  expenses.forEach((e) => {
    const normalized = normalizeCategory(e.category);
    if (totals[normalized] === undefined) {
      totals[normalized] = 0;
    }
    totals[normalized] += Number(e.amount || 0);
  });

  const entries = CATEGORIES.map((c) => ({
    ...c,
    amount: Math.round((totals[c.id] || 0) * 100) / 100,
  }));

  if (includeSplitsInDailyLimit) {
    const splitTotal = splits.reduce(
      (sum, s) => sum + Number(s.shares?.You || 0),
      0
    );
    if (splitTotal > 0) {
      entries.push({
        id: 'Hostel Splits',
        label: 'Hostel Splits (Your Share)',
        shortLabel: 'Splits',
        color: '#14B8A6',
        amount: Math.round(splitTotal * 100) / 100,
      });
    }
  }

  const grandTotal = entries.reduce((sum, item) => sum + item.amount, 0);

  return entries
    .filter((item) => item.amount > 0)
    .map((item) => ({
      ...item,
      percentage:
        grandTotal > 0 ? Math.round((item.amount / grandTotal) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Export all personal expenses & hostel splits to a downloadable CSV file.
 */
export function exportToCSV(expenses, splits, groups) {
  const groupNameById = Object.fromEntries(groups.map((g) => [g.id, g.name]));
  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = [
    [
      'Type',
      'Date & Time',
      'Category / Group',
      'Description',
      'Total Amount (INR)',
      'Your Share (INR)',
      'Paid By',
    ],
  ];

  expenses.forEach((e) => {
    rows.push([
      'Personal',
      new Date(e.timestamp).toLocaleString('en-IN'),
      e.category,
      e.note || '-',
      e.amount,
      e.amount,
      'You',
    ]);
  });

  splits.forEach((s) => {
    rows.push([
      'Hostel Split',
      new Date(s.timestamp).toLocaleString('en-IN'),
      groupNameById[s.groupId] || 'Hostel Group',
      s.title,
      s.totalAmount,
      s.shares?.You ?? 0,
      s.paidBy,
    ]);
  });

  const csvContent =
    '\uFEFF' + rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `money-mate-export-${toLocalDateKey(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Return local YYYY-MM month key.
 */
export function toMonthKey(dateInput = new Date()) {
  return toLocalDateKey(dateInput).slice(0, 7);
}

/**
 * Return number of calendar days in YYYY-MM month.
 */
export function getDaysInMonth(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Build unified, structured date-wise Daily Category Ledger combining personal
 * expenses and the user's share of Hostel Splits.
 */
export function buildDailyCategoryLedger(expenses, splits, groups) {
  const groupNameById = Object.fromEntries(
    (groups || []).map((g) => [g.id, g.name])
  );

  const personalRows = (expenses || []).map((e) => {
    const dateKey = toLocalDateKey(e.timestamp);
    const d = new Date(e.timestamp);
    return {
      id: `exp-${e.id}`,
      rawId: e.id,
      kind: 'personal',
      dateKey,
      monthKey: dateKey.slice(0, 7),
      dateLabel: d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      timeLabel: d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      category: normalizeCategory(e.category),
      note: e.note || normalizeCategory(e.category),
      amount: Math.round(Number(e.amount || 0) * 100) / 100,
      timestamp: e.timestamp,
    };
  });

  const splitRows = (splits || [])
    .filter((s) => Number(s.shares?.You || 0) > 0)
    .map((s) => {
      const dateKey = toLocalDateKey(s.timestamp);
      const d = new Date(s.timestamp);
      const groupName = groupNameById[s.groupId] || 'Hostel Group';
      return {
        id: `spl-${s.id}`,
        rawId: s.id,
        kind: 'split',
        dateKey,
        monthKey: dateKey.slice(0, 7),
        dateLabel: d.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        timeLabel: d.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        category: 'Hostel Splits',
        note: `${s.title} (${groupName} • Paid by ${s.paidBy})`,
        amount: Math.round(Number(s.shares?.You || 0) * 100) / 100,
        timestamp: s.timestamp,
      };
    });

  return [...personalRows, ...splitRows].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export function getAvailableMonths(ledgerItems) {
  const currentMonth = toMonthKey(new Date());
  const set = new Set([currentMonth]);
  (ledgerItems || []).forEach((item) => {
    if (item.monthKey) set.add(item.monthKey);
  });
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

/**
 * Aggregate End-of-Month Expense Summary and identify the Highest Spend Category.
 */
export function calculateMonthlySummary(ledgerItems, monthKey, dailyLimit) {
  const monthItems = (ledgerItems || []).filter(
    (item) => item.monthKey === monthKey
  );

  const daysInMonth = getDaysInMonth(monthKey);
  const currentMonthKey = toMonthKey(new Date());
  const elapsedDays =
    monthKey === currentMonthKey ? new Date().getDate() : daysInMonth;

  const totalSpent =
    Math.round(
      monthItems.reduce((sum, item) => sum + Number(item.amount || 0), 0) * 100
    ) / 100;

  const monthlyBudget = Math.round(Number(dailyLimit || 0) * daysInMonth * 100) / 100;
  const netBalance = Math.round((monthlyBudget - totalSpent) * 100) / 100;
  const isOverspent = totalSpent > monthlyBudget;
  const avgDailySpend =
    elapsedDays > 0 ? Math.round((totalSpent / elapsedDays) * 100) / 100 : 0;

  const byCategory = {};
  ALL_LEDGER_CATEGORIES.forEach((c) => {
    byCategory[c.id] = { amount: 0, count: 0 };
  });

  monthItems.forEach((item) => {
    const key = byCategory[item.category] ? item.category : 'Misc';
    byCategory[key].amount += Number(item.amount || 0);
    byCategory[key].count += 1;
  });

  let maxAmount = 0;
  let highestCategoryId = null;

  Object.entries(byCategory).forEach(([catId, stats]) => {
    if (stats.amount > maxAmount) {
      maxAmount = stats.amount;
      highestCategoryId = catId;
    }
  });

  const categoryRows = ALL_LEDGER_CATEGORIES.map((cat) => {
    const stats = byCategory[cat.id];
    const amount = Math.round(stats.amount * 100) / 100;
    const percentage =
      totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
    return {
      ...cat,
      amount,
      count: stats.count,
      percentage,
      isHighest: Boolean(highestCategoryId && cat.id === highestCategoryId && amount > 0),
    };
  }).sort((a, b) => b.amount - a.amount);

  const highestCategory =
    categoryRows.find((r) => r.isHighest) || null;

  return {
    monthKey,
    monthLabel: formatMonthLabel(monthKey),
    daysInMonth,
    elapsedDays,
    totalSpent,
    monthlyBudget,
    netBalance,
    isOverspent,
    avgDailySpend,
    transactionCount: monthItems.length,
    categoryRows,
    highestCategory,
    chronologicalRecords: [...monthItems].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    ),
  };
}
