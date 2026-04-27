import Link from 'next/link';
import {
  Leaf,
  ScanFace,
  Sparkles,
  Apple,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';

import { createClient } from '@/lib/supabase-server';

const TILES = [
  {
    href: '/dashboard/scanner',
    title: 'Skin Scanner',
    desc: 'Capture a photo and get an AI-driven analysis.',
    icon: ScanFace,
    bg: 'bg-sage-700 text-cream-50',
  },
  {
    href: '/dashboard/ingredients',
    title: 'Ingredient Scanner',
    desc: 'Snap a product label — find out if it suits you.',
    icon: Sparkles,
    bg: 'bg-blush-200 text-ink-700',
  },
  {
    href: '/dashboard/remedies',
    title: 'Herbal Remedies',
    desc: 'Recipes from what you have at home.',
    icon: Leaf,
    bg: 'bg-cream-300 text-ink-700',
  },
  {
    href: '/dashboard/nutrition',
    title: 'Nutrition',
    desc: 'Foods picked for your skin profile.',
    icon: Apple,
    bg: 'bg-sage-200 text-sage-900',
  },
  {
    href: '/dashboard/chat',
    title: 'Skincare Assistant',
    desc: 'Ask anything skincare. Strict topic.',
    icon: MessageCircle,
    bg: 'bg-ink-900 text-cream-50',
  },
];

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const firstName = profile?.full_name?.split(' ')[0] || 'there';

  return (
    <>
      <section>
        <p className="text-xs uppercase tracking-widest text-sage-700">
          Welcome back
        </p>
        <h1 className="mt-2 font-display text-4xl italic leading-tight text-sage-800 md:text-6xl">
          Hello, {firstName}.
        </h1>
        <p className="mt-3 max-w-md text-base text-ink-500">
          Pick a module to begin. Everything is tailored to the answers you
          gave during onboarding.
        </p>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        {TILES.map(({ href, title, desc, icon: Icon, bg }) => (
          <Link
            key={href}
            href={href}
            className="group relative flex flex-col gap-3 rounded-3xl bg-cream-100 p-5 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
          >
            <div className={`grid h-12 w-12 place-items-center rounded-2xl ${bg}`}>
              <Icon size={22} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-serif text-lg text-ink-700">{title}</h3>
              <p className="mt-1 text-sm text-ink-500">{desc}</p>
            </div>
            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
              className="absolute right-5 top-5 text-ink-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        ))}
      </section>

      <p className="mt-10 text-center text-[11px] uppercase tracking-widest text-ink-500/60">
        Module functionality lands in Phases 3–6
      </p>
    </>
  );
}
