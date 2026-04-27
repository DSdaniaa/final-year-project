'use client';

import { cn } from '@/lib/utils';

/**
 * Pill-shaped chip selector. Supports `single` or `multi` mode.
 *
 * @param {Object}   props
 * @param {Array}    props.options   - [{ value, label, icon? }]
 * @param {Array|*}  props.value     - selected value(s)
 * @param {Function} props.onChange  - (newValue) => void
 * @param {'single'|'multi'} props.mode
 */
export default function ChipSelect({ options, value, onChange, mode = 'single' }) {
  function toggle(v) {
    if (mode === 'single') {
      onChange(v);
      return;
    }
    const set = new Set(value || []);
    if (set.has(v)) set.delete(v);
    else set.add(v);
    onChange(Array.from(set));
  }

  function isSelected(v) {
    if (mode === 'single') return value === v;
    return Array.isArray(value) && value.includes(v);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = isSelected(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            className={cn(
              'inline-flex items-center gap-2 rounded-pill px-4 py-2.5 text-sm font-medium transition-all',
              'border min-h-[44px]',
              selected
                ? 'bg-sage-700 text-cream-50 border-sage-700 shadow-soft'
                : 'bg-transparent text-ink-700 border-sage-200 hover:bg-cream-100'
            )}
          >
            {opt.icon && <span className="text-base leading-none">{opt.icon}</span>}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
