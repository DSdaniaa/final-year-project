import Link from 'next/link';
import { ArrowRight, Sparkles, Leaf, Apple, MessageCircle, ScanFace } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-cream-200">
      {/* ─── Top bar ─────────────────────────────────────────── */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-pill bg-sage-700 text-cream-50">
            <Leaf size={18} strokeWidth={1.5} />
          </div>
          <span className="font-serif text-xl text-ink-700">SkinVision</span>
        </div>
        <nav className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-pill px-5 py-2 font-medium text-ink-700 hover:text-sage-700"
          >
            Login
          </Link>
          <Link href="/signup" className="btn-pill-dark text-sm">
            Get Started
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </nav>
      </header>

      {/* ─── Hero ────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-6xl px-6 pt-8 md:pt-16">
        <div className="grid items-center gap-12 md:grid-cols-2">
          {/* Copy */}
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-pill bg-sage-100 px-4 py-2 text-xs font-medium uppercase tracking-widest text-sage-700">
              <Sparkles size={14} strokeWidth={1.5} />
              AI-Powered Skincare
            </span>

            <h1 className="mt-6 font-display text-5xl italic leading-[1.05] text-sage-800 md:text-7xl">
              Your Skin,
              <br />
              <span className="text-ink-900">Understood.</span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-500">
              Scan, analyze, and personalize your skincare journey with the help of
              computer vision and AI — built around your unique skin profile.
            </p>

            <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link href="/signup" className="btn-pill-dark">
                Get Started
                <ArrowRight size={18} strokeWidth={1.5} />
              </Link>
              <Link href="/login" className="btn-pill-outline">
                I already have an account
              </Link>
            </div>

            <p className="mt-6 text-xs uppercase tracking-widest text-ink-500/70">
              Installable on mobile · Works offline · No app store needed
            </p>
          </div>

          {/* Visual — layered cards mimicking the inspiration mockups */}
          <div className="relative mx-auto h-[500px] w-full max-w-md md:h-[600px]">
            {/* Background blob */}
            <div className="absolute -right-12 top-12 h-72 w-72 rounded-full bg-blush-200/60 blur-3xl animate-pulse-soft" />
            <div
              className="absolute -left-8 bottom-12 h-72 w-72 rounded-full bg-sage-200/60 blur-3xl animate-pulse-soft"
              style={{ animationDelay: '1.5s' }}
            />

            {/* Card 1 — back, gentle float */}
            <div className="absolute left-0 top-8 h-[420px] w-56 -rotate-6 rounded-4xl bg-blush-200 shadow-lift md:h-[520px] md:w-64 animate-float-y-soft">
              <div className="flex h-full flex-col items-center justify-end p-6 text-center">
                <p className="font-display text-3xl italic text-ink-900">Your Skin</p>
                <p className="font-display text-3xl italic text-ink-900">Breathes</p>
                <div className="mt-4 h-32 w-32 rounded-full bg-cream-100/70 backdrop-blur-sm" />
              </div>
            </div>

            {/* Card 2 — middle/front, slightly stronger float, offset timing */}
            <div
              className="absolute right-0 top-0 h-[460px] w-60 rotate-3 rounded-4xl bg-sage-700 shadow-lift md:h-[560px] md:w-72 animate-float-y"
              style={{ animationDelay: '0.8s' }}
            >
              <div className="flex h-full flex-col p-6">
                <p className="font-serif text-sm uppercase tracking-widest text-cream-200/80">
                  Today
                </p>
                <p className="mt-1 font-display text-3xl italic text-cream-50">
                  Scan & Glow
                </p>
                <div className="mt-6 flex-1 rounded-3xl bg-cream-100/10 backdrop-blur-md" />
                <button className="mt-6 inline-flex items-center justify-center gap-2 rounded-pill bg-cream-50 px-6 py-3 text-sm font-medium text-ink-900 tap-shrink transition-transform hover:scale-[1.02]">
                  Open Scanner
                  <ArrowRight size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Feature strip ───────────────────────────────────── */}
      <section className="mx-auto mt-24 max-w-6xl px-6 pb-32">
        <div className="grid gap-4 md:grid-cols-5">
          {[
            { icon: ScanFace, label: 'Skin Scanner' },
            { icon: Sparkles, label: 'Ingredient AI' },
            { icon: Leaf, label: 'Herbal Remedies' },
            { icon: Apple, label: 'Nutrition' },
            { icon: MessageCircle, label: 'Chat Assistant' },
          ].map(({ icon: Icon, label }, i) => (
            <div
              key={label}
              className={`card-soft flex flex-col items-center gap-3 text-center hover-lift animate-fade-up stagger-${i + 1} cursor-default`}
            >
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sage-100 text-sage-700 transition-transform duration-500 group-hover:rotate-6">
                <Icon size={22} strokeWidth={1.5} />
              </div>
              <p className="font-serif text-base text-ink-700">{label}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
