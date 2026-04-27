'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  ScanFace,
  Sparkles,
  Leaf,
  Apple,
  MessageCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ITEMS = [
  { href: '/dashboard',             label: 'Home',        icon: Home },
  { href: '/dashboard/scanner',     label: 'Skin Scan',   icon: ScanFace },
  { href: '/dashboard/ingredients', label: 'Ingredients', icon: Sparkles },
  { href: '/dashboard/remedies',    label: 'Remedies',    icon: Leaf },
  { href: '/dashboard/nutrition',   label: 'Nutrition',   icon: Apple },
  { href: '/dashboard/chat',        label: 'Chat',        icon: MessageCircle },
];

/**
 * Vertical side navigation for desktop (md and up).
 * Mobile uses BottomNav instead.
 */
export default function SideRail() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:block">
      <nav className="sticky top-24 space-y-1.5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== '/dashboard' && pathname.startsWith(href + '/'));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 transition-all',
                active
                  ? 'bg-ink-900 text-cream-50 shadow-pill'
                  : 'text-ink-700 hover:bg-cream-100'
              )}
            >
              <Icon size={18} strokeWidth={1.5} />
              <span className="font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
