import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Plus,
  CheckCircle2,
  ArrowRight,
  UserPlus,
  X,
  Split,
  Sparkles,
  Home,
} from 'lucide-react';
import {
  calculateGroupBalances,
  formatINR,
  toDateTimeLocalValue,
} from '../utils/finance';

const BILL_PRESETS = ['Midnight Maggi', 'Pizza Night', 'Wi-Fi Recharge', 'Groceries'];

export function HostelSplitCard({
  userProfile,
  groups,
  activeGroupId,
  splits,
  settlements,
  onSelectGroup,
  onCreateGroup,
  onAddMember,
  onRemoveMember,
  onAddSplit,
  onMarkSettled,
}) {
  const activeGroup =
    groups.find((g) => g.id === activeGroupId) || groups[0] || null;

  const displayMemberName = (member) => {
    if (member === 'You' && userProfile?.name) {
      return `${userProfile.name} (You)`;
    }
    return member;
  };

  const [showBillForm, setShowBillForm] = useState(false);
  const [showNewGroupForm, setShowNewGroupForm] = useState(false);

  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupMemberInput, setNewGroupMemberInput] = useState('');
  const [newGroupMembers, setNewGroupMembers] = useState(['Aarav', 'Rohan']);

  const [addingMember, setAddingMember] = useState(false);
  const [memberInput, setMemberInput] = useState('');

  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [paidBy, setPaidBy] = useState('You');
  const [splitType, setSplitType] = useState('equal');
  const [includedMembers, setIncludedMembers] = useState([]);
  const [customShares, setCustomShares] = useState({});
  const [billTimestamp, setBillTimestamp] = useState(() => toDateTimeLocalValue());
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (activeGroup) {
      setIncludedMembers(activeGroup.members);
      if (!activeGroup.members.includes(paidBy)) {
        setPaidBy('You');
      }
      const equalInit = {};
      activeGroup.members.forEach((m) => {
        equalInit[m] = '';
      });
      setCustomShares(equalInit);
    }
  }, [activeGroup?.id, activeGroup?.members.length]);

  const { transfers, youOwe, youAreOwed } = useMemo(
    () => calculateGroupBalances(activeGroup, splits, settlements),
    [activeGroup, splits, settlements]
  );

  const allGroupsTotals = useMemo(() => {
    return groups.reduce(
      (acc, grp) => {
        const res = calculateGroupBalances(grp, splits, settlements);
        acc.youOwe += res.youOwe;
        acc.youAreOwed += res.youAreOwed;
        return acc;
      },
      { youOwe: 0, youAreOwed: 0 }
    );
  }, [groups, splits, settlements]);

  const handleAddNewGroupMemberChip = () => {
    const clean = newGroupMemberInput.trim();
    if (!clean) return;
    if (
      clean.toLowerCase() !== 'you' &&
      !newGroupMembers.some((m) => m.toLowerCase() === clean.toLowerCase())
    ) {
      setNewGroupMembers((prev) => [...prev, clean]);
    }
    setNewGroupMemberInput('');
  };

  const handleCreateGroupSubmit = (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || newGroupMembers.length === 0) return;
    const created = onCreateGroup(newGroupName, newGroupMembers);
    if (created) {
      setNewGroupName('');
      setNewGroupMembers(['Aarav', 'Rohan']);
      setShowNewGroupForm(false);
    }
  };

  const handleAddMemberSubmit = (e) => {
    e.preventDefault();
    if (!activeGroup || !memberInput.trim()) return;
    onAddMember(activeGroup.id, memberInput);
    setMemberInput('');
    setAddingMember(false);
  };

  const toggleMemberIncluded = (member) => {
    setIncludedMembers((prev) => {
      if (prev.includes(member)) {
        if (prev.length <= 1) return prev;
        return prev.filter((m) => m !== member);
      }
      return [...prev, member];
    });
  };

  const numericTotal = Number(billAmount) || 0;
  const customAssignedSum = Object.values(customShares).reduce(
    (s, v) => s + (Number(v) || 0),
    0
  );
  const customRemaining = Math.round((numericTotal - customAssignedSum) * 100) / 100;

  const handleBillSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!activeGroup) return;
    if (activeGroup.members.length < 2) {
      setFormError('Add at least one roommate above before splitting a bill.');
      return;
    }
    if (!billTitle.trim()) {
      setFormError('Enter a bill title (e.g. Midnight Maggi).');
      return;
    }
    if (numericTotal <= 0) {
      setFormError('Enter a valid total amount.');
      return;
    }

    let finalShares = {};
    if (splitType === 'equal') {
      const participants =
        includedMembers.length > 0 ? includedMembers : activeGroup.members;
      const perHead = Math.round((numericTotal / participants.length) * 100) / 100;
      let running = 0;
      participants.forEach((m, idx) => {
        if (idx === participants.length - 1) {
          finalShares[m] = Math.round((numericTotal - running) * 100) / 100;
        } else {
          finalShares[m] = perHead;
          running += perHead;
        }
      });
    } else {
      if (Math.abs(customRemaining) > 1) {
        setFormError(
          `Custom shares must equal ${formatINR(numericTotal)} (remaining: ${formatINR(customRemaining)}).`
        );
        return;
      }
      activeGroup.members.forEach((m) => {
        const val = Math.round((Number(customShares[m]) || 0) * 100) / 100;
        if (val > 0) finalShares[m] = val;
      });
    }

    const ok = onAddSplit({
      groupId: activeGroup.id,
      title: billTitle,
      totalAmount: numericTotal,
      paidBy,
      splitType,
      shares: finalShares,
      timestamp: billTimestamp,
    });

    if (ok) {
      setBillTitle('');
      setBillAmount('');
      setBillTimestamp(toDateTimeLocalValue());
      setFormError('');
      setShowBillForm(false);
    }
  };

  return (
    <section id="section-splits" className="bento-card p-5 sm:p-6 flex flex-col gap-4">
      {/* Header + Pre-tagged Room Badge + Group Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              Hostel Expense Splitter
            </span>
            {userProfile && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#ECFDF5] dark:bg-[#1B4332]/40 text-[#1B4332] dark:text-[#A7F3D0] border border-[#D1FAE5] dark:border-[#2D6A4F]">
                <Home className="w-2.5 h-2.5" />
                {userProfile.roomNumber} • {userProfile.name}
              </span>
            )}
          </div>
          <h2 className="font-editorial font-bold text-xl text-[#18181B] dark:text-[#F5F3EE] mt-0.5 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1B4332] dark:text-[#A7F3D0]" />
            {activeGroup ? activeGroup.name : 'Roommate Group'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowNewGroupForm((v) => !v);
              setShowBillForm(false);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F5F3EE] dark:bg-[#262522] hover:bg-[#ECE9E1] text-[#18181B] dark:text-[#F5F3EE] border border-[#E6E4DD] dark:border-[#3A3833] transition-colors"
          >
            {showNewGroupForm ? 'Close' : '+ Group'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowBillForm((v) => !v);
              setShowNewGroupForm(false);
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1B4332] hover:bg-[#143326] text-white transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {showBillForm ? 'Close Form' : 'Split a Bill'}
          </button>
        </div>
      </div>

      {/* Group Tabs + Quick Member Chips */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {groups.map((grp) => {
            const active = grp.id === activeGroup?.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => onSelectGroup(grp.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#18181B] dark:bg-[#F5F3EE] text-[#FFFFFF] dark:text-[#18181B] border-[#18181B] dark:border-[#F5F3EE]'
                    : 'bg-[#F5F3EE] dark:bg-[#262522] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#3A3833] hover:border-[#18181B]/30'
                }`}
              >
                {grp.name}
              </button>
            );
          })}
        </div>

        {/* Quick Member Chips */}
        {activeGroup && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E] mr-1">
              Roommates:
            </span>
            {activeGroup.members.map((member) => (
              <span
                key={member}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                  member === 'You'
                    ? 'bg-[#ECFDF5] dark:bg-[#1B4332]/40 text-[#1B4332] dark:text-[#A7F3D0] border-[#D1FAE5] dark:border-[#2D6A4F]'
                    : 'bg-[#FAF9F6] dark:bg-[#141413] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#2E2D2A]'
                }`}
              >
                {displayMemberName(member)}
                {member !== 'You' && activeGroup.members.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemoveMember(activeGroup.id, member)}
                    className="text-[#57534E] hover:text-[#B91C1C] transition-colors"
                    title={`Remove ${member}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}

            {addingMember ? (
              <form onSubmit={handleAddMemberSubmit} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  placeholder="Name..."
                  value={memberInput}
                  onChange={(e) => setMemberInput(e.target.value)}
                  className="w-24 px-2 py-0.5 rounded-full text-[11px] bg-white dark:bg-[#141413] border border-[#1B4332] focus:outline-none text-[#18181B] dark:text-[#F5F3EE]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#1B4332] text-white"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setAddingMember(false)}
                  className="text-[#57534E] hover:text-[#18181B]"
                >
                  <X className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingMember(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border border-dashed border-[#D6D3CB] dark:border-[#3F3D38] text-[#57534E] dark:text-[#A8A29E] hover:border-[#1B4332] hover:text-[#1B4332] transition-colors"
              >
                <UserPlus className="w-3 h-3" />
                {activeGroup.members.length < 2 ? 'Add Roommate' : 'Add'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create New Roommate Group Drawer */}
      {showNewGroupForm && (
        <form
          onSubmit={handleCreateGroupSubmit}
          className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#E6E4DD] dark:border-[#2E2D2A] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B] dark:text-[#F5F3EE]">
              Create Hostel Group
            </h3>
            <button
              type="button"
              onClick={() => setShowNewGroupForm(false)}
              className="text-[#57534E] hover:text-[#18181B]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text"
            placeholder="Group Name (e.g., Room 308, Mess Gang)"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs sm:text-sm text-[#18181B] dark:text-[#F5F3EE] focus:outline-none focus:border-[#1B4332]"
            required
          />
          <div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add roommate name..."
                value={newGroupMemberInput}
                onChange={(e) => setNewGroupMemberInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddNewGroupMemberChip();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddNewGroupMemberChip}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F5F3EE] dark:bg-[#262522] border border-[#E6E4DD] dark:border-[#3A3833] text-[#18181B] dark:text-[#F5F3EE]"
              >
                Add Chip
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#1B4332] border border-[#D1FAE5]">
                {displayMemberName('You')}
              </span>
              {newGroupMembers.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-[#18181B] dark:text-[#F5F3EE]"
                >
                  {m}
                  <button
                    type="button"
                    onClick={() =>
                      setNewGroupMembers((prev) => prev.filter((x) => x !== m))
                    }
                    className="text-[#57534E] hover:text-[#B91C1C]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold transition-colors"
          >
            Save Group
          </button>
        </form>
      )}

      {/* Split Shared Bill Form */}
      {showBillForm && activeGroup && (
        <form
          onSubmit={handleBillSubmit}
          className="rounded-xl bg-[#FAF9F6] dark:bg-[#141413] border border-[#1B4332]/35 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#A7F3D0] flex items-center gap-1.5">
              <Split className="w-3.5 h-3.5" />
              Log Shared Bill • {activeGroup.name}
            </h3>
            <button
              type="button"
              onClick={() => setShowBillForm(false)}
              className="text-[#57534E] hover:text-[#18181B]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BILL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBillTitle(preset)}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-[#57534E] dark:text-[#D6D3CB] hover:border-[#1B4332]"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Bill description (e.g. Midnight Maggi)"
              value={billTitle}
              onChange={(e) => setBillTitle(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs sm:text-sm text-[#18181B] dark:text-[#F5F3EE] focus:outline-none focus:border-[#1B4332]"
              required
            />
            <input
              type="number"
              min="1"
              step="any"
              placeholder="Total Amount (₹)"
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs sm:text-sm font-bold tabular-nums text-[#18181B] dark:text-[#F5F3EE] focus:outline-none focus:border-[#1B4332]"
              required
            />
          </div>

          <div>
            <span className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E] mb-1.5">
              Paid By
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeGroup.members.map((member) => (
                <button
                  key={member}
                  type="button"
                  onClick={() => setPaidBy(member)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                    paidBy === member
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white dark:bg-[#1C1B19] text-[#57534E] dark:text-[#D6D3CB] border-[#E6E4DD] dark:border-[#2E2D2A]'
                  }`}
                >
                  {displayMemberName(member)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
                Split Method
              </span>
              <div className="inline-flex rounded-lg bg-[#F5F3EE] dark:bg-[#262522] p-0.5 border border-[#E6E4DD] dark:border-[#3A3833]">
                <button
                  type="button"
                  onClick={() => setSplitType('equal')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    splitType === 'equal'
                      ? 'bg-white dark:bg-[#1C1B19] text-[#18181B] dark:text-[#F5F3EE] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A8A29E]'
                  }`}
                >
                  Split Equally
                </button>
                <button
                  type="button"
                  onClick={() => setSplitType('custom')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    splitType === 'custom'
                      ? 'bg-white dark:bg-[#1C1B19] text-[#18181B] dark:text-[#F5F3EE] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A8A29E]'
                  }`}
                >
                  Custom Split
                </button>
              </div>
            </div>

            {splitType === 'equal' ? (
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-1.5">
                  {activeGroup.members.map((member) => {
                    const checked = includedMembers.includes(member);
                    return (
                      <button
                        key={member}
                        type="button"
                        onClick={() => toggleMemberIncluded(member)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                          checked
                            ? 'bg-[#ECFDF5] text-[#1B4332] border-[#D1FAE5]'
                            : 'bg-white dark:bg-[#1C1B19] text-[#A8A29E] border-[#E6E4DD] line-through'
                        }`}
                      >
                        {displayMemberName(member)}
                      </button>
                    );
                  })}
                </div>
                {numericTotal > 0 && includedMembers.length > 0 && (
                  <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                    Each person pays{' '}
                    <span className="font-bold text-[#18181B] dark:text-[#F5F3EE]">
                      {formatINR(numericTotal / includedMembers.length)}
                    </span>
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {activeGroup.members.map((member) => (
                    <div
                      key={member}
                      className="flex items-center justify-between gap-2 bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] rounded-lg px-2.5 py-1.5"
                    >
                      <span className="text-xs font-medium text-[#18181B] dark:text-[#F5F3EE] truncate">
                        {displayMemberName(member)}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="₹0"
                        value={customShares[member] ?? ''}
                        onChange={(e) =>
                          setCustomShares((prev) => ({
                            ...prev,
                            [member]: e.target.value,
                          }))
                        }
                        className="w-16 text-right text-xs font-bold tabular-nums bg-transparent text-[#18181B] dark:text-[#F5F3EE] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span
                    className={
                      Math.abs(customRemaining) <= 1
                        ? 'text-[#1B4332] font-semibold'
                        : 'text-[#D97706] font-semibold'
                    }
                  >
                    Remaining to assign: {formatINR(customRemaining)}
                  </span>
                  {numericTotal > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const per =
                          Math.round((numericTotal / activeGroup.members.length) * 100) /
                          100;
                        const filled = {};
                        activeGroup.members.forEach((m) => {
                          filled[m] = String(per);
                        });
                        setCustomShares(filled);
                      }}
                      className="text-[#1B4332] dark:text-[#A7F3D0] font-semibold hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      Auto-fill equal
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <input
              type="datetime-local"
              value={billTimestamp}
              onChange={(e) => setBillTimestamp(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1B19] border border-[#E6E4DD] dark:border-[#2E2D2A] text-xs text-[#18181B] dark:text-[#F5F3EE]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold transition-colors"
            >
              Save Shared Bill
            </button>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#B91C1C]">{formError}</p>
          )}
        </form>
      )}

      {/* "You Owe" vs "You Are Owed" Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#FEF2F2] dark:bg-[#B91C1C]/12 border border-[#FECACA] dark:border-[#B91C1C]/35 p-3.5">
          <span className="text-[11px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
            You Owe ({activeGroup?.name})
          </span>
          <p className="font-bold text-xl sm:text-2xl text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums mt-1">
            {formatINR(youOwe)}
          </p>
          {groups.length > 1 && allGroupsTotals.youOwe !== youOwe && (
            <p className="text-[10px] text-[#991B1B] dark:text-[#FECACA]/75 mt-0.5 tabular-nums">
              All groups: {formatINR(allGroupsTotals.youOwe)}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#1B4332]/25 border border-[#D1FAE5] dark:border-[#2D6A4F]/50 p-3.5">
          <span className="text-[11px] font-semibold text-[#1B4332] dark:text-[#A7F3D0]">
            You Are Owed
          </span>
          <p className="font-bold text-xl sm:text-2xl text-[#1B4332] dark:text-[#A7F3D0] tabular-nums mt-1">
            {formatINR(youAreOwed)}
          </p>
          {groups.length > 1 && allGroupsTotals.youAreOwed !== youAreOwed && (
            <p className="text-[10px] text-[#1B4332]/80 dark:text-[#A7F3D0]/75 mt-0.5 tabular-nums">
              All groups: {formatINR(allGroupsTotals.youAreOwed)}
            </p>
          )}
        </div>
      </div>

      {/* Simplified "Who Owes Whom" Settle-up List with Receipt Dividers */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
            Simplified Balances • Who Owes Whom
          </h3>
          <span className="text-[11px] text-[#57534E] dark:text-[#A8A29E] tabular-nums">
            {transfers.length} {transfers.length === 1 ? 'settlement' : 'settlements'}
          </span>
        </div>

        {transfers.length === 0 ? (
          <div className="rounded-xl bg-[#ECFDF5]/60 dark:bg-[#1B4332]/20 border border-[#D1FAE5] dark:border-[#2D6A4F]/40 py-5 px-4 text-center">
            <CheckCircle2 className="w-6 h-6 text-[#1B4332] dark:text-[#A7F3D0] mx-auto mb-1.5" />
            <p className="text-xs font-semibold text-[#18181B] dark:text-[#F5F3EE]">
              All settled up in {activeGroup?.name}!
            </p>
            <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] mt-0.5">
              No pending roommate balances.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E6E4DD] dark:border-[#2E2D2A] bg-[#FAF9F6] dark:bg-[#141413] max-h-56 overflow-y-auto">
            {transfers.map((tr, idx) => (
              <div
                key={`${tr.from}-${tr.to}-${idx}`}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 ${
                  idx > 0 ? 'receipt-divider' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`text-xs font-bold truncate ${
                      tr.from === 'You'
                        ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                        : 'text-[#18181B] dark:text-[#F5F3EE]'
                    }`}
                  >
                    {displayMemberName(tr.from)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
                  <span
                    className={`text-xs font-bold truncate ${
                      tr.to === 'You'
                        ? 'text-[#1B4332] dark:text-[#A7F3D0]'
                        : 'text-[#18181B] dark:text-[#F5F3EE]'
                    }`}
                  >
                    {displayMemberName(tr.to)}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-bold text-sm tabular-nums text-[#18181B] dark:text-[#F5F3EE]">
                    {formatINR(tr.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onMarkSettled(activeGroup.id, tr.from, tr.to, tr.amount)
                    }
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#ECFDF5] hover:bg-[#1B4332] text-[#1B4332] hover:text-white border border-[#D1FAE5] transition-colors"
                  >
                    Mark as Settled
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
