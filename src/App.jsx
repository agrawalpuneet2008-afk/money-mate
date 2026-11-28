import React, { useState, useMemo } from 'react';
import { useMoneyMateStore } from './hooks/useMoneyMateStore';
import { calculateDailySpend, toLocalDateKey } from './utils/finance';
import { LandingHome } from './components/LandingHome';
import { OnboardingLogin } from './components/OnboardingLogin';
import { Header } from './components/Header';
import { PocketMoneyHero } from './components/PocketMoneyHero';
import { DailyExpenseUpdateCard } from './components/DailyExpenseUpdateCard';
import { HostelSplitCard } from './components/HostelSplitCard';
import { ActivityFeedCard } from './components/ActivityFeedCard';
import { RecordsAndMonthlySection } from './components/RecordsAndMonthlySection';
import { AnalyticsSection } from './components/AnalyticsSection';
import { ToastContainer } from './components/ToastContainer';
import { MobileBottomNav } from './components/MobileBottomNav';

export function App() {
  const {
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
  } = useMoneyMateStore();

  // 'home' (Landing Homepage) | 'login' (Student Login / Room Setup Card)
  const [authScreen, setAuthScreen] = useState('home');
  const [activeMobileSection, setActiveMobileSection] =
    useState('section-overview');

  const todayKey = toLocalDateKey(new Date());
  const dailySpend = useMemo(
    () =>
      calculateDailySpend(
        state.expenses,
        state.splits,
        todayKey,
        state.includeSplitsInDailyLimit
      ),
    [state.expenses, state.splits, todayKey, state.includeSplitsInDailyLimit]
  );

  const handleMobileNavigate = (sectionId) => {
    setActiveMobileSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogout = () => {
    setAuthScreen('home');
    logout();
  };

  const handleEditProfile = () => {
    setAuthScreen('login');
    editProfile();
  };

  if (!state.isAuthenticated) {
    return (
      <>
        {authScreen === 'login' ? (
          <OnboardingLogin
            initialProfile={state.userProfile}
            initialLimit={state.dailyLimit}
            theme={theme}
            onToggleTheme={toggleTheme}
            onBackHome={() => {
              if (state.userProfile) {
                logout();
              }
              setAuthScreen('home');
            }}
            onComplete={completeOnboarding}
          />
        ) : (
          <LandingHome onLoginClick={() => setAuthScreen('login')} />
        )}
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#141413] text-[#18181B] dark:text-[#F5F3EE] pb-20 md:pb-10">
      <Header
        userProfile={state.userProfile}
        onEditProfile={handleEditProfile}
        onLogout={handleLogout}
        dailyLimit={state.dailyLimit}
        onUpdateLimit={updateDailyLimit}
        theme={theme}
        onToggleTheme={toggleTheme}
        alerts={state.alerts}
        pushEnabled={state.pushNotificationsEnabled}
        onTogglePush={togglePushNotifications}
        onMarkAllRead={markAllAlertsRead}
        onClearAlerts={clearAlerts}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
        {/* Top Bento Row: Daily Limit Meter + Dedicated Daily Expense Update Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          <div className="lg:col-span-5 flex">
            <div className="w-full">
              <PocketMoneyHero
                dailySpend={dailySpend}
                dailyLimit={state.dailyLimit}
                includeSplitsInDailyLimit={state.includeSplitsInDailyLimit}
                onToggleIncludeSplits={toggleIncludeSplitsInDailyLimit}
              />
            </div>
          </div>
          <div className="lg:col-span-7 flex">
            <div className="w-full">
              <DailyExpenseUpdateCard
                expenses={state.expenses}
                dailyLimit={state.dailyLimit}
                onAddExpense={addExpense}
                onUpdateExpense={updateExpense}
                onDeleteExpense={deleteExpense}
              />
            </div>
          </div>
        </div>

        {/* Middle Bento Row: Hostel Expense Splitter (pre-tagged with Room & Name) + Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          <div className="lg:col-span-6">
            <HostelSplitCard
              userProfile={state.userProfile}
              groups={state.groups}
              activeGroupId={state.activeGroupId}
              splits={state.splits}
              settlements={state.settlements}
              onSelectGroup={setActiveGroupId}
              onCreateGroup={createGroup}
              onAddMember={addMemberToGroup}
              onRemoveMember={removeMemberFromGroup}
              onAddSplit={addSplit}
              onMarkSettled={markAsSettled}
            />
          </div>
          <div className="lg:col-span-6">
            <ActivityFeedCard
              expenses={state.expenses}
              splits={state.splits}
              groups={state.groups}
              onDeleteExpense={deleteExpense}
              onDeleteSplit={deleteSplit}
            />
          </div>
        </div>

        {/* Daily Category Spending Record & End-of-Month Summary + PDF Export */}
        <RecordsAndMonthlySection
          expenses={state.expenses}
          splits={state.splits}
          groups={state.groups}
          dailyLimit={state.dailyLimit}
          userProfile={state.userProfile}
        />

        {/* Bottom Analytics Row: 7-Day Bar Chart, Category Donut Chart, CSV Export & Reset */}
        <AnalyticsSection
          expenses={state.expenses}
          splits={state.splits}
          groups={state.groups}
          dailyLimit={state.dailyLimit}
          includeSplitsInDailyLimit={state.includeSplitsInDailyLimit}
          onClearDemoData={clearDemoData}
          onRestoreDemoData={restoreDemoData}
        />
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <MobileBottomNav
        activeSection={activeMobileSection}
        onNavigate={handleMobileNavigate}
      />
    </div>
  );
}

export default App;
