import React from 'react';
import { Gauge, PlusCircle, Users, FileSpreadsheet, BarChart3 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'section-overview', label: 'Meter', icon: Gauge },
  { id: 'section-add', label: 'Add', icon: PlusCircle },
  { id: 'section-splits', label: 'Splits', icon: Users },
  { id: 'section-monthly', label: 'Monthly', icon: FileSpreadsheet },
  { id: 'section-analytics', label: 'Charts', icon: BarChart3 },
];

export function MobileBottomNav({ activeSection, onNavigate }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E6E4DD] dark:border-[#2E2D2A] bg-[#FFFFFF]/95 dark:bg-[#1C1B19]/95 backdrop-blur-sm px-2 py-1.5"
      aria-label="Mobile quick navigation"
    >
      <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                active
                  ? 'text-[#1B4332] dark:text-[#A7F3D0] bg-[#ECFDF5] dark:bg-[#1B4332]/30'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#18181B]'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
