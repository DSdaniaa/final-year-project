'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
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
 * Active item gets a smooth-sliding ink-900 pill via layoutId.
 */
export default function SideRail() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:block">
      <nav className="sticky top-24 space-y-1.5">
        {ITEMS.map(({ href, label, icon: Icon }, i) => {
          const active =
            pathname === href ||
            (href !== '/dashboard' && pathname.startsWith(href + '/'));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'group relative flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-300 tap-shrink animate-fade-up',
                active
                  ? 'text-cream-50'
                  : 'text-ink-700 hover:bg-cream-100',
                `stagger-${(i % 6) + 1}`
              )}
            >
              {active && (
                <motion.span
                  layoutId="side-rail-active"
                  className="absolute inset-0 rounded-2xl bg-ink-900 shadow-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <Icon
                size={18}
                strokeWidth={1.5}
                className={cn(
                  'relative z-10 transition-transform duration-500',
                  'group-hover:rotate-6'
                )}
              />
              <span className="relative z-10 font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
