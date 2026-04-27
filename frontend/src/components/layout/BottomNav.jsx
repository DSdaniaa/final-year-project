'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ScanFace, Sparkles, Leaf, Apple, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/dashboard/scanner',     label: 'Scan',      icon: ScanFace },
  { href: '/dashboard/ingredients', label: 'Ingredients', icon: Sparkles },
  { href: '/dashboard/remedies',    label: 'Remedies',  icon: Leaf },
  { href: '/dashboard/nutrition',   label: 'Nutrition', icon: Apple },
  { href: '/dashboard/chat',        label: 'Chat',      icon: MessageCircle },
];

/**
 * Floating pill bottom navigation — visible on mobile/tablet only.
 * Desktop uses the side rail in DashboardLayout.
 */
export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className={cn(
        'fixed bottom-3 left-3 right-3 z-40',
        'rounded-pill bg-ink-900/95 backdrop-blur-xl shadow-lift',
        'flex items-center justify-around px-2 py-1.5',
        'md:hidden',
        'pb-[max(0.375rem,env(safe-area-inset-bottom))]' // iOS home-indicator safe zone
      )}
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5',
              'rounded-pill px-2 py-2 transition-colors',
              'min-h-[52px]', // touch target
              active
                ? 'bg-cream-50 text-ink-900'
                : 'text-cream-50/70 hover:text-cream-50'
            )}
          >
            <Icon size={20} strokeWidth={1.5} />
            <span className="text-[10px] font-medium tracking-wide">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
