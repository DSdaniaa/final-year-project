import Link from 'next/link';
import { ArrowUpRight, Leaf, Sparkles, ScanFace, Apple } from 'lucide-react';
import { cn } from '@/lib/utils';

const REDIRECT_META = {
  scanner:     { href: '/dashboard/scanner',     label: 'Open Skin Scanner',     icon: ScanFace },
  ingredients: { href: '/dashboard/ingredients', label: 'Open Ingredient Scanner', icon: Sparkles },
  remedies:    { href: '/dashboard/remedies',    label: 'Open Herbal Remedies',  icon: Leaf },
  nutrition:   { href: '/dashboard/nutrition',   label: 'Open Nutrition',        icon: Apple },
};

export default function ChatBubble({ role, message, redirect_to }) {
  const isUser = role === 'user';
  const meta = redirect_to && REDIRECT_META[redirect_to];

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-3xl px-4 py-3 shadow-soft',
          isUser
            ? 'rounded-br-md bg-sage-700 text-cream-50'
            : meta
            ? 'rounded-bl-md bg-blush-100 text-ink-700'
            : 'rounded-bl-md bg-cream-100 text-ink-700'
        )}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{message}</p>

        {meta && (
          <Link
            href={meta.href}
            className="mt-3 inline-flex items-center gap-2 rounded-pill bg-ink-900 px-4 py-2 text-xs font-medium text-cream-50 shadow-pill transition-transform hover:scale-[1.02]"
          >
            <meta.icon size={14} strokeWidth={1.5} />
            {meta.label}
            <ArrowUpRight size={12} strokeWidth={2} />
          </Link>
        )}
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="flex w-full justify-start">
      <div className="rounded-3xl rounded-bl-md bg-cream-100 px-5 py-4 shadow-soft">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 animate-pulse-soft rounded-full bg-sage-400" style={{ animationDelay: '0ms' }} />
          <span className="h-2 w-2 animate-pulse-soft rounded-full bg-sage-400" style={{ animationDelay: '200ms' }} />
          <span className="h-2 w-2 animate-pulse-soft rounded-full bg-sage-400" style={{ animationDelay: '400ms' }} />
        </span>
      </div>
    </div>
  );
}
