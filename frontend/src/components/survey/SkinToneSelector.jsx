'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

// Fitzpatrick skin types 1–6 with approximate swatch colors.
const TONES = [
  { value: '1', label: 'Type I',   description: 'Very fair',    color: '#f5e1cf' },
  { value: '2', label: 'Type II',  description: 'Fair',         color: '#ecc8a4' },
  { value: '3', label: 'Type III', description: 'Light brown',  color: '#d3a173' },
  { value: '4', label: 'Type IV',  description: 'Olive',        color: '#a47148' },
  { value: '5', label: 'Type V',   description: 'Brown',        color: '#6b4226' },
  { value: '6', label: 'Type VI',  description: 'Dark brown',   color: '#3a2418' },
];

export default function SkinToneSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {TONES.map((tone) => {
        const selected = value === tone.value;
        return (
          <button
            key={tone.value}
            type="button"
            onClick={() => onChange(tone.value)}
            className={cn(
              'group relative flex flex-col items-center gap-2 rounded-3xl p-4 transition-all',
              'bg-cream-100 hover:bg-cream-50',
              selected && 'ring-2 ring-sage-700 bg-cream-50'
            )}
          >
            <div
              className="relative h-16 w-16 rounded-full shadow-soft"
              style={{ backgroundColor: tone.color }}
            >
              {selected && (
                <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-sage-700 text-cream-50 shadow-pill">
                  <Check size={14} strokeWidth={2.5} />
                </span>
              )}
            </div>
            <div className="text-center">
              <p className="font-serif text-sm text-ink-700">{tone.label}</p>
              <p className="text-[11px] text-ink-500">{tone.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
