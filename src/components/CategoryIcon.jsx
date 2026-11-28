import React from 'react';
import {
  Utensils,
  Coffee,
  BookOpen,
  Car,
  Shirt,
  Sparkles,
  Users,
} from 'lucide-react';

export function CategoryIcon({ category, className = 'w-4 h-4' }) {
  switch (category) {
    case 'Mess/Canteen':
    case 'Canteen/Mess':
      return <Utensils className={className} />;
    case 'Chai/Snacks':
      return <Coffee className={className} />;
    case 'Stationery':
      return <BookOpen className={className} />;
    case 'Travel':
    case 'Travel/Auto':
    case 'Auto/Travel':
      return <Car className={className} />;
    case 'Laundry':
      return <Shirt className={className} />;
    case 'Hostel Splits':
      return <Users className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
