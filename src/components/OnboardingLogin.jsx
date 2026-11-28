import React, { useState } from 'react';
import {
  Wallet,
  User,
  Home,
  IndianRupee,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  ShieldCheck,
} from 'lucide-react';

export function OnboardingLogin({
  initialProfile,
  initialLimit,
  theme,
  onToggleTheme,
  onBackHome,
  onComplete,
}) {
  const [studentName, setStudentName] = useState(initialProfile?.name || '');
  const [roomNumber, setRoomNumber] = useState(
    initialProfile?.roomNumber || ''
  );
  const [dailyLimit, setDailyLimit] = useState(
    initialLimit ? String(initialLimit) : '300'
  );
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = studentName.trim();
    const trimmedRoom = roomNumber.trim();
    const parsedLimit = Number(dailyLimit);

    if (!trimmedName) {
      setError('Please enter your Student Name (e.g., Puneet).');
      return;
    }
    if (!trimmedRoom) {
      setError('Please enter your Hostel Room Number (e.g., Room 204).');
      return;
    }
    if (!parsedLimit || parsedLimit <= 0 || Number.isNaN(parsedLimit)) {
      setError('Please enter a Daily Expense Limit greater than ₹0.');
      return;
    }

    setError('');
    onComplete({
      name: trimmedName,
      roomNumber: trimmedRoom,
      dailyLimit: Math.round(parsedLimit),
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between architectural-grid bg-[#FAF9F6] dark:bg-[#141413] px-4 py-6 sm:py-10">
      {/* Top minimal bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs font-semibold text-[#57534E] dark:text-[#D6D3CB] hover:text-[#18181B] hover:border-[#D6D3CB] transition-colors shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1B4332] flex items-center justify-center text-white">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="font-editorial font-bold text-lg text-[#18181B] dark:text-[#F5F3EE]">
              Money Mate
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-[#57534E] dark:text-[#D6D3CB] hover:text-[#18181B] transition-colors shadow-[0_1px_2px_rgba(24,24,27,0.04)]"
          aria-label="Toggle light or dark mode"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#D97706]" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Centered Editorial Setup Card */}
      <main className="my-auto py-8 flex items-center justify-center">
        <div className="bento-card w-full max-w-md p-6 sm:p-8">
          <div className="mb-6">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#F5F3EE] dark:bg-[#262522] text-[#57534E] dark:text-[#D6D3CB] border border-[#E6E4DD] dark:border-[#3A3833] mb-3">
              budget_mate • Student Check-In
            </span>
            <h1 className="font-editorial font-bold text-2xl sm:text-3xl text-[#18181B] dark:text-[#F5F3EE]">
              Set up your hostel ledger
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] mt-1.5 leading-relaxed">
              Enter your name, room number, and daily ₹ limit to start tracking
              expenses and splitting shared bills.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Student Name */}
            <div>
              <label
                htmlFor="onboarding-name"
                className="block text-xs font-semibold text-[#18181B] dark:text-[#E7E5E4] mb-1.5"
              >
                Student Name
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#57534E]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="onboarding-name"
                  type="text"
                  placeholder="e.g., Puneet"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] text-sm font-medium text-[#18181B] dark:text-[#F5F3EE] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332] transition-all"
                  autoFocus
                />
              </div>
            </div>

            {/* Hostel Room Number */}
            <div>
              <label
                htmlFor="onboarding-room"
                className="block text-xs font-semibold text-[#18181B] dark:text-[#E7E5E4] mb-1.5"
              >
                Hostel Room Number
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#57534E]">
                  <Home className="w-4 h-4" />
                </div>
                <input
                  id="onboarding-room"
                  type="text"
                  placeholder="e.g., Room 204"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] text-sm font-medium text-[#18181B] dark:text-[#F5F3EE] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332] transition-all"
                />
              </div>
            </div>

            {/* Daily Expense Limit */}
            <div>
              <label
                htmlFor="onboarding-limit"
                className="block text-xs font-semibold text-[#18181B] dark:text-[#E7E5E4] mb-1.5"
              >
                Daily Expense Limit (₹)
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#57534E]">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <input
                  id="onboarding-limit"
                  type="number"
                  min="1"
                  step="10"
                  placeholder="e.g., 300"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] text-base font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332] transition-all"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[200, 300, 400, 500].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDailyLimit(String(preset))}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums border transition-colors ${
                      Number(dailyLimit) === preset
                        ? 'bg-[#ECFDF5] text-[#1B4332] border-[#A7F3D0] dark:bg-[#1B4332]/40 dark:text-[#A7F3D0]'
                        : 'bg-[#F5F3EE] dark:bg-[#262522] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#3A3833] hover:border-[#1B4332]/40'
                    }`}
                  >
                    ₹{preset}/day
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-semibold text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              Enter Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="receipt-divider mt-5 pt-4 flex items-center justify-center gap-2 text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
            <span>Saved locally in your browser • No password required</span>
          </div>
        </div>
      </main>

      <footer className="text-center text-[11px] text-[#57534E]">
        Smart Hostel Expense Splitter &amp; Daily Pocket-Money Tracker
      </footer>
    </div>
  );
}
