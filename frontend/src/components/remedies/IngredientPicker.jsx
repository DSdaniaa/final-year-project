'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const DEFAULT_INGREDIENTS = [
  { value: 'cucumber',     label: 'Cucumber',     icon: '🥒' },
  { value: 'honey',        label: 'Honey',        icon: '🍯' },
  { value: 'aloe vera',    label: 'Aloe Vera',    icon: '🌿' },
  { value: 'yogurt',       label: 'Yogurt',       icon: '🥛' },
  { value: 'oatmeal',      label: 'Oatmeal',      icon: '🌾' },
  { value: 'turmeric',     label: 'Turmeric',     icon: '💛' },
  { value: 'olive oil',    label: 'Olive Oil',    icon: '🫒' },
  { value: 'green tea',    label: 'Green Tea',    icon: '🍵' },
  { value: 'lemon',        label: 'Lemon',        icon: '🍋' },
  { value: 'tomato',       label: 'Tomato',       icon: '🍅' },
  { value: 'coconut oil',  label: 'Coconut Oil',  icon: '🥥' },
  { value: 'banana',       label: 'Banana',       icon: '🍌' },
  { value: 'egg white',    label: 'Egg White',    icon: '🥚' },
  { value: 'milk',         label: 'Milk',         icon: '🥛' },
  { value: 'rose water',   label: 'Rose Water',   icon: '🌹' },
  { value: 'almond oil',   label: 'Almond Oil',   icon: '🌰' },
  { value: 'brown sugar',  label: 'Brown Sugar',  icon: '🟫' },
  { value: 'strawberry',   label: 'Strawberry',   icon: '🍓' },
  { value: 'apple cider',  label: 'Apple Cider Vinegar', icon: '🍎' },
  { value: 'baking soda',  label: 'Baking Soda',  icon: '🧂' },
];

export default function IngredientPicker({ value, onChange, customs, setCustoms }) {
  const [inputCustom, setInputCustom] = useState('');

  const allOptions = [
    ...DEFAULT_INGREDIENTS,
    ...customs.map((c) => ({ value: c, label: c, icon: '✨', custom: true })),
  ];

  function toggle(v) {
    const set = new Set(value);
    if (set.has(v)) set.delete(v);
    else set.add(v);
    onChange(Array.from(set));
  }

  function addCustom(e) {
    e.preventDefault();
    const v = inputCustom.trim().toLowerCase();
    if (!v) return;
    if (!customs.includes(v)) {
      setCustoms([...customs, v]);
      onChange([...value, v]);
    }
    setInputCustom('');
  }

  function removeCustom(v) {
    setCustoms(customs.filter((c) => c !== v));
    onChange(value.filter((x) => x !== v));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {allOptions.map((opt) => {
          const selected = value.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => toggle(opt.value)}
              className={cn(
                'group inline-flex items-center gap-2 rounded-pill px-3.5 py-2 text-sm font-medium transition-all',
                'border min-h-[40px]',
                selected
                  ? 'bg-sage-700 text-cream-50 border-sage-700 shadow-soft'
                  : 'bg-transparent text-ink-700 border-sage-200 hover:bg-cream-100'
              )}
            >
              <span className="text-base leading-none">{opt.icon}</span>
              {opt.label}
              {opt.custom && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeCustom(opt.value);
                  }}
                  className="ml-1 grid h-4 w-4 place-items-center rounded-full bg-cream-50/30 text-cream-50 opacity-70 hover:opacity-100"
                >
                  <X size={10} strokeWidth={2.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <form onSubmit={addCustom} className="flex items-center gap-2">
        <Input
          placeholder="Add your own ingredient..."
          value={inputCustom}
          onChange={(e) => setInputCustom(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" variant="sage" size="sm" disabled={!inputCustom.trim()}>
          <Plus size={14} strokeWidth={2} /> Add
        </Button>
      </form>
    </div>
  );
}
