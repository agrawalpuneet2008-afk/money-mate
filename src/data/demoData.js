export const CATEGORIES = [
  {
    id: 'Mess/Canteen',
    label: 'Mess/Canteen',
    shortLabel: 'Mess',
    color: '#1B4332',
    bgLight: 'bg-[#F5F3EE] text-[#18181B] border-[#E6E4DD]',
    bgDark: 'dark:bg-[#262522] dark:text-[#F5F3EE] dark:border-[#3A3833]',
  },
  {
    id: 'Chai/Snacks',
    label: 'Chai/Snacks',
    shortLabel: 'Chai',
    color: '#D97706',
    bgLight: 'bg-[#F5F3EE] text-[#18181B] border-[#E6E4DD]',
    bgDark: 'dark:bg-[#262522] dark:text-[#F5F3EE] dark:border-[#3A3833]',
  },
  {
    id: 'Stationery',
    label: 'Stationery',
    shortLabel: 'Study',
    color: '#3F3F46',
    bgLight: 'bg-[#F5F3EE] text-[#18181B] border-[#E6E4DD]',
    bgDark: 'dark:bg-[#262522] dark:text-[#F5F3EE] dark:border-[#3A3833]',
  },
  {
    id: 'Travel/Auto',
    label: 'Travel/Auto',
    shortLabel: 'Travel',
    color: '#0F766E',
    bgLight: 'bg-[#F5F3EE] text-[#18181B] border-[#E6E4DD]',
    bgDark: 'dark:bg-[#262522] dark:text-[#F5F3EE] dark:border-[#3A3833]',
  },
  {
    id: 'Laundry',
    label: 'Laundry',
    shortLabel: 'Laundry',
    color: '#57534E',
    bgLight: 'bg-[#F5F3EE] text-[#18181B] border-[#E6E4DD]',
    bgDark: 'dark:bg-[#262522] dark:text-[#F5F3EE] dark:border-[#3A3833]',
  },
  {
    id: 'Misc',
    label: 'Misc',
    shortLabel: 'Misc',
    color: '#78716C',
    bgLight: 'bg-[#F5F3EE] text-[#18181B] border-[#E6E4DD]',
    bgDark: 'dark:bg-[#262522] dark:text-[#F5F3EE] dark:border-[#3A3833]',
  },
];

export const HOSTEL_SPLIT_CATEGORY = {
  id: 'Hostel Splits',
  label: 'Hostel Splits',
  shortLabel: 'Splits',
  color: '#2D6A4F',
  bgLight: 'bg-[#ECFDF5] text-[#1B4332] border-[#D1FAE5]',
  bgDark: 'dark:bg-[#1B4332]/30 dark:text-[#A7F3D0] dark:border-[#2D6A4F]/50',
};

export const ALL_LEDGER_CATEGORIES = [
  ...CATEGORIES.slice(0, 5),
  HOSTEL_SPLIT_CATEGORY,
  CATEGORIES[5],
];

export const CATEGORY_MAP = {
  ...Object.fromEntries(CATEGORIES.map((c) => [c.id, c])),
  'Hostel Splits': HOSTEL_SPLIT_CATEGORY,
  'Canteen/Mess': CATEGORIES[0],
  'Travel': CATEGORIES[3],
  'Auto/Travel': CATEGORIES[3],
};

/**
 * Helper to create an ISO timestamp relative to today (daysAgo, hour, minute).
 */
function relativeIso(daysAgo, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  if (daysAgo === 0 && d.getTime() > Date.now()) {
    return new Date(Date.now() - (minute + 5) * 60 * 1000).toISOString();
  }
  return d.toISOString();
}

export function createInitialDemoState(overrides = {}) {
  const roomName = overrides.roomNumber || 'Room 204';
  return {
    schemaVersion: 2,
    isAuthenticated: overrides.isAuthenticated ?? false,
    userProfile: overrides.userProfile ?? null,
    dailyLimit: overrides.dailyLimit ?? 300,
    includeSplitsInDailyLimit: false,
    pushNotificationsEnabled: false,
    activeGroupId: 'grp-room-primary',
    groups: [
      {
        id: 'grp-room-primary',
        name: roomName,
        members: ['You', 'Aarav', 'Rohan', 'Kabir'],
      },
      {
        id: 'grp-mess-gang',
        name: 'Night Canteen Gang',
        members: ['You', 'Aarav', 'Meera', 'Siddharth'],
      },
    ],
    expenses: [
      {
        id: 'exp-1',
        amount: 65,
        category: 'Mess/Canteen',
        note: 'Morning Poha, Egg & Masala Chai',
        timestamp: relativeIso(0, 8, 45),
      },
      {
        id: 'exp-2',
        amount: 40,
        category: 'Travel/Auto',
        note: 'Shared auto to Academic Block',
        timestamp: relativeIso(0, 10, 15),
      },
      {
        id: 'exp-3',
        amount: 55,
        category: 'Stationery',
        note: 'DSA Lab manual printouts & spiral',
        timestamp: relativeIso(0, 12, 30),
      },
      {
        id: 'exp-4',
        amount: 35,
        category: 'Chai/Snacks',
        note: 'Nescafe Cold Coffee & Samosa',
        timestamp: relativeIso(0, 13, 50),
      },
      {
        id: 'exp-5',
        amount: 140,
        category: 'Mess/Canteen',
        note: 'Special Paneer Thali at North Mess',
        timestamp: relativeIso(1, 20, 15),
      },
      {
        id: 'exp-6',
        amount: 120,
        category: 'Laundry',
        note: 'Weekly hostel dhobi & steam press',
        timestamp: relativeIso(1, 17, 40),
      },
      {
        id: 'exp-7',
        amount: 60,
        category: 'Chai/Snacks',
        note: 'Tapri ginger tea & bun maska',
        timestamp: relativeIso(2, 18, 20),
      },
      {
        id: 'exp-8',
        amount: 210,
        category: 'Stationery',
        note: 'Graph sheets & engineering drawing kit',
        timestamp: relativeIso(2, 14, 10),
      },
      {
        id: 'exp-9',
        amount: 180,
        category: 'Travel/Auto',
        note: 'Metro & auto to city book market',
        timestamp: relativeIso(3, 16, 0),
      },
      {
        id: 'exp-10',
        amount: 95,
        category: 'Mess/Canteen',
        note: 'Egg roll & lime soda',
        timestamp: relativeIso(3, 13, 25),
      },
      {
        id: 'exp-11',
        amount: 260,
        category: 'Misc',
        note: 'Haircut & shampoo sachet refill',
        timestamp: relativeIso(4, 19, 10),
      },
      {
        id: 'exp-12',
        amount: 150,
        category: 'Mess/Canteen',
        note: 'South Indian dosa & filter coffee',
        timestamp: relativeIso(4, 9, 30),
      },
      {
        id: 'exp-13',
        amount: 85,
        category: 'Chai/Snacks',
        note: 'Oreo shake & chips packet',
        timestamp: relativeIso(5, 22, 15),
      },
      {
        id: 'exp-14',
        amount: 110,
        category: 'Laundry',
        note: 'Bedsheet & blanket wash',
        timestamp: relativeIso(6, 11, 5),
      },
      {
        id: 'exp-15',
        amount: 175,
        category: 'Mess/Canteen',
        note: 'Sunday biryani bowl',
        timestamp: relativeIso(6, 13, 45),
      },
    ],
    splits: [
      {
        id: 'spl-1',
        groupId: 'grp-room-primary',
        title: 'Midnight Maggi & Cold Drinks',
        totalAmount: 240,
        paidBy: 'Aarav',
        splitType: 'equal',
        shares: { You: 60, Aarav: 60, Rohan: 60, Kabir: 60 },
        timestamp: relativeIso(1, 1, 10),
      },
      {
        id: 'spl-2',
        groupId: 'grp-room-primary',
        title: 'Hostel Room Wi-Fi Top-up (JioFiber)',
        totalAmount: 800,
        paidBy: 'You',
        splitType: 'equal',
        shares: { You: 200, Aarav: 200, Rohan: 200, Kabir: 200 },
        timestamp: relativeIso(2, 19, 30),
      },
      {
        id: 'spl-3',
        groupId: 'grp-room-primary',
        title: 'Domino’s Pizza & Garlic Bread',
        totalAmount: 520,
        paidBy: 'Rohan',
        splitType: 'custom',
        shares: { You: 130, Aarav: 140, Rohan: 130, Kabir: 120 },
        timestamp: relativeIso(4, 21, 45),
      },
      {
        id: 'spl-4',
        groupId: 'grp-mess-gang',
        title: 'Late Night Parathas & Lassi',
        totalAmount: 360,
        paidBy: 'You',
        splitType: 'equal',
        shares: { You: 90, Aarav: 90, Meera: 90, Siddharth: 90 },
        timestamp: relativeIso(1, 23, 15),
      },
    ],
    settlements: [
      {
        id: 'set-1',
        groupId: 'grp-room-primary',
        from: 'Kabir',
        to: 'You',
        amount: 100,
        timestamp: relativeIso(1, 15, 0),
      },
    ],
    alerts: [],
  };
}

export function createEmptyState(userProfile = null, dailyLimit = 300) {
  const roomName = userProfile?.roomNumber || 'Room 204';
  return {
    schemaVersion: 3,
    activeUserKey: null,
    isAuthenticated: Boolean(userProfile),
    userProfile,
    dailyLimit,
    includeSplitsInDailyLimit: false,
    pushNotificationsEnabled: false,
    activeGroupId: 'grp-room-primary',
    groups: [
      {
        id: 'grp-room-primary',
        name: roomName,
        members: ['You'],
      },
    ],
    expenses: [],
    splits: [],
    settlements: [],
    alerts: [],
  };
}
