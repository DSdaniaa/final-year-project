'use client';

import { useEffect, useRef } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ChatInput({ value, onChange, onSubmit, sending, placeholder = 'Ask anything skincare...' }) {
  const ref = useRef(null);

  // Auto-grow textarea
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [value]);

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !sending) onSubmit();
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim() && !sending) onSubmit();
      }}
      className={cn(
        'sticky bottom-3 left-0 right-0 z-10',
        'flex items-end gap-2 rounded-3xl bg-cream-100 p-2 shadow-card',
        'border border-cream-300/70'
      )}
    >
      <textarea
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKey}
        placeholder={placeholder}
        disabled={sending}
        className={cn(
          'flex-1 resize-none bg-transparent px-3 py-2 outline-none',
          'font-sans text-sm text-ink-700 placeholder:text-ink-500/50',
          'disabled:opacity-60'
        )}
      />
      <button
        type="submit"
        disabled={!value.trim() || sending}
        className={cn(
          'grid h-10 w-10 flex-shrink-0 place-items-center rounded-pill',
          'bg-ink-900 text-cream-50 shadow-pill transition-transform',
          'hover:scale-[1.05] active:scale-[0.95]',
          'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100'
        )}
        aria-label="Send"
      >
        {sending ? (
          <Loader2 size={16} className="animate-spin" strokeWidth={2} />
        ) : (
          <ArrowUp size={16} strokeWidth={2} />
        )}
      </button>
    </form>
  );
}
