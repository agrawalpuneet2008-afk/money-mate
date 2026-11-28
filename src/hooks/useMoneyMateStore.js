import { useState, useEffect, useCallback, useRef } from 'react';
import { createInitialDemoState, createEmptyState } from '../data/demoData';
import {
  calculateDailySpend,
  toLocalDateKey,
  formatINR,
} from '../utils/finance';
import {
  loadActiveSessionState,
  loginOrCreateUserState,
  saveUserState,
  clearActiveSession,
} from '../utils/userStorage';

const THEME_KEY = 'money_mate_theme_v1';

/**
 * Build an ISO timestamp from a YYYY-MM-DD date string while keeping current local time
 * (or a provided fallback timestamp's time).
 */
function buildTimestampForDate(dateKey, fallbackIso) {
  const todayKey = toLocalDateKey(new Date());
  if (!dateKey || dateKey === todayKey) {
    return new Date().toISOString();
  }
  const [year, month, day] = dateKey.split('-').map(Number);
  const ref = fallbackIso ? new Date(fallbackIso) : new Date();
  const d = new Date(
    year,
    (month || 1) - 1,
    day || 1,
    ref.getHours(),
    ref.getMinutes(),
    ref.getSeconds()
  );
  return d.toISOString();
}

export function useMoneyMateStore() {
  const [state, setState] = useState(loadActiveSessionState);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return 'light';
    } catch {
      return 'light';
    }
  });
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef({});

  // Sync dark class on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Persist ONLY the currently logged-in user's scoped data to localStorage
  useEffect(() => {
    saveUserState(state);
  }, [state]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimersRef.current[id]) {
      clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (toast) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const duration = toast.duration ?? 5500;
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      toastTimersRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, duration);
      return id;
    },
    [dismissToast]
  );

  const triggerLimitAlert = useCallback(
    (newTotal, limit, overspent) => {
      const title = `Daily Limit Exceeded by ${formatINR(overspent)}!`;
      const message = `Today's spend reached ${formatINR(newTotal)} against your ${formatINR(limit)} pocket-money limit.`;

      pushToast({
        type: 'limit-exceeded',
        title,
        message,
        duration: 7500,
      });

      const alertEntry = {
        id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        message,
        overspent,
        timestamp: new Date().toISOString(),
        read: false,
      };

      setState((prev) => ({
        ...prev,
        alerts: [alertEntry, ...(prev.alerts || [])].slice(0, 20),
      }));

      if (
        state.pushNotificationsEnabled &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('Money Mate • Daily Limit Exceeded', {
            body: `You are ${formatINR(overspent)} over your ${formatINR(limit)} daily limit (${formatINR(newTotal)} spent today).`,
            tag: 'money-mate-daily-limit',
          });
        } catch {
          // Ignore browser notification errors
        }
      }
    },
    [pushToast, state.pushNotificationsEnabled]
  );

  const evaluateLimitCrossing = useCallback(
    (prevState, nextState) => {
      const todayKey = toLocalDateKey(new Date());
      const prevSpend = calculateDailySpend(
        prevState.expenses,
        prevState.splits,
        todayKey,
        prevState.includeSplitsInDailyLimit
      );
      const nextSpend = calculateDailySpend(
        nextState.expenses,
        nextState.splits,
        todayKey,
        nextState.includeSplitsInDailyLimit
      );

      const crossedLimit =
        prevSpend.total <= prevState.dailyLimit &&
        nextSpend.total > nextState.dailyLimit;
      const increasedWhileOver =
        prevSpend.total > prevState.dailyLimit &&
        nextSpend.total > prevSpend.total &&
        nextSpend.total > nextState.dailyLimit;

      if (crossedLimit || increasedWhileOver) {
        const overspent =
          Math.round((nextSpend.total - nextState.dailyLimit) * 100) / 100;
        setTimeout(() => {
          triggerLimitAlert(nextSpend.total, nextState.dailyLimit, overspent);
        }, 0);
      }
    },
    [triggerLimitAlert]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  /**
   * Log in or create a user under their unique scoped key (moneymate_user_<name>_<room>).
   * Returning users restore only their own saved records; new users start with a blank slate.
   */
  const completeOnboarding = useCallback(
    ({ name, roomNumber, dailyLimit }) => {
      const { state: nextState, isReturningUser } = loginOrCreateUserState({
        name,
        roomNumber,
        dailyLimit,
      });

      setState(nextState);

      // Check if today's spend for this user already exceeds their daily limit
      const todayKey = toLocalDateKey(new Date());
      const todaySpend = calculateDailySpend(
        nextState.expenses,
        nextState.splits,
        todayKey,
        nextState.includeSplitsInDailyLimit
      );
      if (todaySpend.total > nextState.dailyLimit) {
        const overspent =
          Math.round((todaySpend.total - nextState.dailyLimit) * 100) / 100;
        setTimeout(() => {
          triggerLimitAlert(todaySpend.total, nextState.dailyLimit, overspent);
        }, 250);
      }

      pushToast({
        type: 'success',
        title: isReturningUser ? `Welcome back, ${name}!` : `Welcome, ${name}!`,
        message: isReturningUser
          ? `Loaded ${roomNumber} records • Limit ${formatINR(nextState.dailyLimit)}/day`
          : `Fresh ledger ready for ${roomNumber} • Limit ${formatINR(nextState.dailyLimit)}/day`,
        duration: 3500,
      });
    },
    [pushToast, triggerLimitAlert]
  );

  const editProfile = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  }, []);

  const logout = useCallback(() => {
    const cleanBlankState = clearActiveSession();
    setState(cleanBlankState);
    pushToast({
      type: 'info',
      title: 'Logged out safely',
      message: 'Active session cleared. All records stay saved to your account.',
      duration: 3200,
    });
  }, [pushToast]);

  const updateDailyLimit = useCallback(
    (newLimit) => {
      const parsed = Math.max(10, Math.round(Number(newLimit) || 0));
      setState((prev) => {
        const next = { ...prev, dailyLimit: parsed };
        evaluateLimitCrossing(prev, next);
        return next;
      });
      pushToast({
        type: 'info',
        title: 'Daily Limit Updated',
        message: `Pocket-money limit set to ${formatINR(parsed)}/day.`,
        duration: 3200,
      });
    },
    [evaluateLimitCrossing, pushToast]
  );

  const toggleIncludeSplitsInDailyLimit = useCallback(() => {
    setState((prev) => {
      const next = {
        ...prev,
        includeSplitsInDailyLimit: !prev.includeSplitsInDailyLimit,
      };
      evaluateLimitCrossing(prev, next);
      return next;
    });
  }, [evaluateLimitCrossing]);

  const togglePushNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      pushToast({
        type: 'info',
        title: 'Browser Notifications Unavailable',
        message: 'Your browser does not support desktop push notifications.',
      });
      return;
    }

    if (!state.pushNotificationsEnabled) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          pushToast({
            type: 'info',
            title: 'Permission Not Granted',
            message: 'In-app toast and banner alerts remain active.',
          });
          return;
        }
      } else if (Notification.permission === 'denied') {
        pushToast({
          type: 'info',
          title: 'Notifications Blocked in Browser',
          message: 'Allow notifications in site settings to enable push alerts.',
        });
        return;
      }

      setState((prev) => ({ ...prev, pushNotificationsEnabled: true }));
      pushToast({
        type: 'success',
        title: 'Push Alerts Enabled',
        message: 'You will get a browser notification if today’s limit is exceeded.',
      });
    } else {
      setState((prev) => ({ ...prev, pushNotificationsEnabled: false }));
    }
  }, [pushToast, state.pushNotificationsEnabled]);

  const addExpense = useCallback(
    ({ amount, category, note, date, timestamp }) => {
      const numericAmount = Math.round(Number(amount) * 100) / 100;
      if (!numericAmount || numericAmount <= 0) return false;

      const resolvedIso = timestamp
        ? new Date(timestamp).toISOString()
        : buildTimestampForDate(date);

      const newExpense = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: numericAmount,
        category,
        note: note?.trim() || category,
        timestamp: resolvedIso,
      };

      setState((prev) => {
        const next = {
          ...prev,
          expenses: [newExpense, ...prev.expenses],
        };
        evaluateLimitCrossing(prev, next);
        return next;
      });

      pushToast({
        type: 'success',
        title: `Added ${formatINR(numericAmount)}`,
        message: `${category}${note?.trim() ? ` • ${note.trim()}` : ''}`,
        duration: 3000,
      });
      return true;
    },
    [evaluateLimitCrossing, pushToast]
  );

  const updateExpense = useCallback(
    (expenseId, { amount, category, note, date }) => {
      const numericAmount = Math.round(Number(amount) * 100) / 100;
      if (!numericAmount || numericAmount <= 0) return false;

      setState((prev) => {
        const existing = prev.expenses.find((e) => e.id === expenseId);
        if (!existing) return prev;

        const existingDateKey = toLocalDateKey(existing.timestamp);
        const nextTimestamp =
          date && date !== existingDateKey
            ? buildTimestampForDate(date, existing.timestamp)
            : existing.timestamp;

        const next = {
          ...prev,
          expenses: prev.expenses.map((e) =>
            e.id === expenseId
              ? {
                  ...e,
                  amount: numericAmount,
                  category: category || e.category,
                  note: note?.trim() || category || e.category,
                  timestamp: nextTimestamp,
                }
              : e
          ),
        };
        evaluateLimitCrossing(prev, next);
        return next;
      });

      pushToast({
        type: 'success',
        title: `Updated Expense • ${formatINR(numericAmount)}`,
        message: `${category}${note?.trim() ? ` • ${note.trim()}` : ''}`,
        duration: 3000,
      });
      return true;
    },
    [evaluateLimitCrossing, pushToast]
  );

  const deleteExpense = useCallback(
    (expenseId) => {
      let deletedItem = null;
      setState((prev) => {
        deletedItem = prev.expenses.find((e) => e.id === expenseId);
        if (!deletedItem) return prev;
        return {
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== expenseId),
        };
      });

      if (deletedItem) {
        const snapshot = deletedItem;
        pushToast({
          type: 'undo',
          title: 'Expense removed',
          message: `${formatINR(snapshot.amount)} (${snapshot.note})`,
          duration: 6000,
          onUndo: () => {
            setState((prev) => {
              const next = {
                ...prev,
                expenses: [snapshot, ...prev.expenses],
              };
              evaluateLimitCrossing(prev, next);
              return next;
            });
          },
        });
      }
    },
    [evaluateLimitCrossing, pushToast]
  );

  const setActiveGroupId = useCallback((groupId) => {
    setState((prev) => ({ ...prev, activeGroupId: groupId }));
  }, []);

  const createGroup = useCallback(
    (name, members) => {
      const cleanName = name.trim();
      if (!cleanName) return null;
      const uniqueMembers = Array.from(
        new Set(['You', ...members.map((m) => m.trim()).filter(Boolean)])
      );
      if (uniqueMembers.length < 2) return null;

      const newGroup = {
        id: `grp-${Date.now()}`,
        name: cleanName,
        members: uniqueMembers,
      };

      setState((prev) => ({
        ...prev,
        groups: [...prev.groups, newGroup],
        activeGroupId: newGroup.id,
      }));

      pushToast({
        type: 'success',
        title: `Created "${cleanName}"`,
        message: `${uniqueMembers.length} roommates ready to split bills.`,
      });
      return newGroup;
    },
    [pushToast]
  );

  const addMemberToGroup = useCallback((groupId, memberName) => {
    const clean = memberName.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId) return g;
        if (g.members.some((m) => m.toLowerCase() === clean.toLowerCase())) {
          return g;
        }
        return { ...g, members: [...g.members, clean] };
      }),
    }));
  }, []);

  const removeMemberFromGroup = useCallback((groupId, memberName) => {
    if (memberName === 'You') return;
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId || g.members.length <= 2) return g;
        return {
          ...g,
          members: g.members.filter((m) => m !== memberName),
        };
      }),
    }));
  }, []);

  const addSplit = useCallback(
    ({ groupId, title, totalAmount, paidBy, splitType, shares, timestamp }) => {
      const total = Math.round(Number(totalAmount) * 100) / 100;
      if (!total || total <= 0 || !title.trim()) return false;

      const newSplit = {
        id: `spl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        groupId,
        title: title.trim(),
        totalAmount: total,
        paidBy,
        splitType,
        shares,
        timestamp: timestamp
          ? new Date(timestamp).toISOString()
          : new Date().toISOString(),
      };

      setState((prev) => {
        const next = {
          ...prev,
          splits: [newSplit, ...prev.splits],
        };
        evaluateLimitCrossing(prev, next);
        return next;
      });

      pushToast({
        type: 'success',
        title: `Split Logged • ${formatINR(total)}`,
        message: `${title.trim()} (Paid by ${paidBy})`,
        duration: 3500,
      });
      return true;
    },
    [evaluateLimitCrossing, pushToast]
  );

  const deleteSplit = useCallback(
    (splitId) => {
      let deletedSplit = null;
      setState((prev) => {
        deletedSplit = prev.splits.find((s) => s.id === splitId);
        if (!deletedSplit) return prev;
        return {
          ...prev,
          splits: prev.splits.filter((s) => s.id !== splitId),
        };
      });

      if (deletedSplit) {
        const snapshot = deletedSplit;
        pushToast({
          type: 'undo',
          title: 'Shared bill removed',
          message: `${snapshot.title} (${formatINR(snapshot.totalAmount)})`,
          duration: 6000,
          onUndo: () => {
            setState((prev) => ({
              ...prev,
              splits: [snapshot, ...prev.splits],
            }));
          },
        });
      }
    },
    [pushToast]
  );

  const markAsSettled = useCallback(
    (groupId, from, to, amount) => {
      const settlement = {
        id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        groupId,
        from,
        to,
        amount,
        timestamp: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        settlements: [settlement, ...(prev.settlements || [])],
      }));

      pushToast({
        type: 'undo',
        title: 'Marked as Settled',
        message: `${from} paid ${to} ${formatINR(amount)}`,
        duration: 5500,
        onUndo: () => {
          setState((prev) => ({
            ...prev,
            settlements: prev.settlements.filter((s) => s.id !== settlement.id),
          }));
        },
      });
    },
    [pushToast]
  );

  const markAllAlertsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      alerts: (prev.alerts || []).map((a) => ({ ...a, read: true })),
    }));
  }, []);

  const clearAlerts = useCallback(() => {
    setState((prev) => ({ ...prev, alerts: [] }));
  }, []);

  const clearDemoData = useCallback(() => {
    setState((prev) => ({
      ...createEmptyState(prev.userProfile, prev.dailyLimit),
      activeUserKey: prev.activeUserKey,
      isAuthenticated: prev.isAuthenticated,
    }));
    pushToast({
      type: 'info',
      title: 'Cleared Your Data',
      message: 'Your ledger has been reset to a clean slate.',
    });
  }, [pushToast]);

  const restoreDemoData = useCallback(() => {
    setState((prev) => ({
      ...createInitialDemoState({
        isAuthenticated: prev.isAuthenticated,
        userProfile: prev.userProfile,
        dailyLimit: prev.dailyLimit,
        roomNumber: prev.userProfile?.roomNumber,
      }),
      activeUserKey: prev.activeUserKey,
    }));
    pushToast({
      type: 'success',
      title: 'Sample Hostel Data Loaded',
      message: 'Loaded sample splits and 7-day expenses into your account.',
    });
  }, [pushToast]);

  return {
    state,
    theme,
    toasts,
    dismissToast,
    toggleTheme,
    completeOnboarding,
    editProfile,
    logout,
    updateDailyLimit,
    toggleIncludeSplitsInDailyLimit,
    togglePushNotifications,
    addExpense,
    updateExpense,
    deleteExpense,
    setActiveGroupId,
    createGroup,
    addMemberToGroup,
    removeMemberFromGroup,
    addSplit,
    deleteSplit,
    markAsSettled,
    markAllAlertsRead,
    clearAlerts,
    clearDemoData,
    restoreDemoData,
  };
}
