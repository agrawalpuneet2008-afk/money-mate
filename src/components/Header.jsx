import React, { useState, useRef, useEffect } from 'react';
import {
  Wallet,
  Bell,
  BellRing,
  Sun,
  Moon,
  Pencil,
  Check,
  X,
  CheckCheck,
  Trash2,
  LogOut,
  Home,
} from 'lucide-react';
import { formatINR, formatFriendlyDate, formatActivityTime } from '../utils/finance';

export function Header({
  userProfile,
  onEditProfile,
  onLogout,
  dailyLimit,
  onUpdateLimit,
  theme,
  onToggleTheme,
  alerts,
  pushEnabled,
  onTogglePush,
  onMarkAllRead,
  onClearAlerts,
}) {
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState(String(dailyLimit));
  const [bellOpen, setBellOpen] = useState(false);
  const limitInputRef = useRef(null);
  const bellContainerRef = useRef(null);

  const unreadCount = alerts.filter((a) => !a.read).length;

  useEffect(() => {
    setLimitInput(String(dailyLimit));
  }, [dailyLimit]);

  useEffect(() => {
    if (editingLimit && limitInputRef.current) {
      limitInputRef.current.focus();
      limitInputRef.current.select();
    }
  }, [editingLimit]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (
        bellContainerRef.current &&
        !bellContainerRef.current.contains(e.target)
      ) {
        setBellOpen(false);
      }
    }
    if (bellOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      return () => document.removeEventListener('mousedown', handleOutsideClick);
    }
  }, [bellOpen]);

  const commitLimit = (e) => {
    e?.preventDefault();
    const val = Number(limitInput);
    if (val >= 10) {
      onUpdateLimit(val);
    } else {
      setLimitInput(String(dailyLimit));
    }
    setEditingLimit(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E4DD] dark:border-[#2E2D2A] bg-[#FFFFFF]/95 dark:bg-[#1C1B19]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Money Mate Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#1B4332] flex items-center justify-center text-white shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="font-editorial font-bold text-lg sm:text-xl text-[#18181B] dark:text-[#F5F3EE] truncate">
              Money Mate
            </h1>
            <p className="text-[11px] sm:text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
              <span className="hidden md:inline">
                Smart Hostel Expense Splitter &amp; Daily Pocket-Money Tracker •{' '}
              </span>
              {formatFriendlyDate()}
            </p>
          </div>
        </div>

        {/* Right: User Name & Room Badge, Log Out, Daily Limit Pill, Bell, Theme Toggle */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
          {userProfile && (
            <button
              type="button"
              onClick={onEditProfile}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#ECFDF5] dark:bg-[#1B4332]/40 hover:bg-[#D1FAE5] text-[#1B4332] dark:text-[#A7F3D0] border border-[#D1FAE5] dark:border-[#2D6A4F]/60 transition-colors"
              title="Click to edit your name, room number, or daily limit"
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[170px] sm:max-w-none">
                Hi, {userProfile.name} • {userProfile.roomNumber}
              </span>
              <Pencil className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100 shrink-0" />
            </button>
          )}

          {/* Prominent Log Out Button */}
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF2F2] dark:bg-[#B91C1C]/15 hover:bg-[#B91C1C] hover:text-white border border-[#FECACA] dark:border-[#B91C1C]/40 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] transition-colors"
            title="Log out and return to Money Mate Homepage"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Log Out</span>
          </button>

          {/* Editable Daily Limit Pill */}
          {editingLimit ? (
            <form
              onSubmit={commitLimit}
              className="flex items-center gap-1 bg-[#FAF9F6] dark:bg-[#141413] border border-[#1B4332] rounded-full pl-3 pr-1.5 py-1"
            >
              <span className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
                Limit ₹
              </span>
              <input
                ref={limitInputRef}
                type="number"
                min="10"
                step="10"
                value={limitInput}
                onChange={(e) => setLimitInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setLimitInput(String(dailyLimit));
                    setEditingLimit(false);
                  }
                }}
                className="w-16 text-sm font-bold tabular-nums bg-transparent text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
                aria-label="Daily expense limit in INR"
              />
              <button
                type="submit"
                className="p-1 rounded-full bg-[#1B4332] text-white hover:bg-[#143326] transition-colors"
                title="Save daily limit"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setLimitInput(String(dailyLimit));
                  setEditingLimit(false);
                }}
                className="p-1 rounded-full text-[#57534E] hover:bg-[#F5F3EE] dark:hover:bg-[#262522] transition-colors"
                title="Cancel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingLimit(true)}
              className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F3EE] dark:bg-[#262522] hover:bg-[#ECFDF5] dark:hover:bg-[#1B4332]/30 border border-[#E6E4DD] dark:border-[#3A3833] hover:border-[#1B4332]/40 transition-colors text-xs sm:text-sm"
              title="Click to edit Daily Expense Limit"
            >
              <span className="text-[#57534E] dark:text-[#A8A29E] hidden sm:inline">
                Daily Limit:
              </span>
              <span className="font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE]">
                {formatINR(dailyLimit)}
              </span>
              <Pencil className="w-3 h-3 text-[#57534E] group-hover:text-[#1B4332] dark:group-hover:text-[#A7F3D0] transition-colors" />
            </button>
          )}

          {/* Notification Bell with Unread Counter & Dropdown */}
          <div className="relative" ref={bellContainerRef}>
            <button
              type="button"
              onClick={() => {
                setBellOpen((o) => !o);
                if (!bellOpen && unreadCount > 0) {
                  onMarkAllRead();
                }
              }}
              className={`relative p-2 rounded-lg border transition-colors ${
                unreadCount > 0
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  : 'bg-[#F5F3EE] dark:bg-[#262522] hover:bg-[#ECE9E1] dark:hover:bg-[#32302C] border-[#E6E4DD] dark:border-[#3A3833] text-[#18181B] dark:text-[#F5F3EE]'
              }`}
              aria-label="Notifications and limit alerts"
            >
              {unreadCount > 0 ? (
                <BellRing className="w-4 h-4 text-[#B91C1C]" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#1C1B19]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#FFFFFF] dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[#E6E4DD] dark:border-[#2E2D2A] flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#18181B] dark:text-[#F5F3EE]">
                      Smart Limit Alerts
                    </h3>
                    <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      Daily pocket-money threshold monitor
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {alerts.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1B4332] hover:bg-[#F5F3EE] dark:hover:bg-[#262522]"
                          title="Mark all read"
                        >
                          <CheckCheck className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={onClearAlerts}
                          className="p-1.5 rounded-lg text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-[#262522]"
                          title="Clear alert history"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Browser Push Notification Toggle */}
                <div className="px-4 py-2.5 bg-[#FAF9F6] dark:bg-[#141413] border-b border-[#E6E4DD] dark:border-[#2E2D2A] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#18181B] dark:text-[#F5F3EE]">
                      Browser Push Alerts
                    </p>
                    <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      Notify even if tab is in background
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onTogglePush}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      pushEnabled
                        ? 'bg-[#1B4332]'
                        : 'bg-[#D6D3CB] dark:bg-[#3F3D38]'
                    }`}
                    role="switch"
                    aria-checked={pushEnabled}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                        pushEnabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-[#E6E4DD] dark:divide-[#2E2D2A]">
                  {alerts.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <p className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
                        No limit alerts triggered yet.
                      </p>
                      <p className="text-[11px] text-[#78716C] mt-1">
                        You’ll be alerted the instant daily spending crosses{' '}
                        {formatINR(dailyLimit)}.
                      </p>
                    </div>
                  ) : (
                    alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="px-4 py-3 hover:bg-[#FAF9F6] dark:hover:bg-[#262522]/60 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                            {alert.title}
                          </p>
                          <span className="text-[10px] text-[#57534E] shrink-0">
                            {formatActivityTime(alert.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#57534E] dark:text-[#D6D3CB] mt-0.5">
                          {alert.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg bg-[#F5F3EE] dark:bg-[#262522] hover:bg-[#ECE9E1] dark:hover:bg-[#32302C] border border-[#E6E4DD] dark:border-[#3A3833] text-[#18181B] dark:text-[#F5F3EE] transition-colors"
            aria-label="Toggle light or dark mode"
            title={theme === 'dark' ? 'Switch to Paper Light Mode' : 'Switch to Charcoal Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#D97706]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
