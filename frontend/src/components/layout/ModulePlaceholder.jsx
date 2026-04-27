import { cn } from '@/lib/utils';

/**
 * Reusable placeholder shown for each dashboard module before its phase ships.
 */
export default function ModulePlaceholder({
  kicker,
  title,
  description,
  icon: Icon,
  accentClass = 'bg-sage-700 text-cream-50',
  phaseTag,
}) {
  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-widest text-sage-700">{kicker}</p>
        <h1 className="mt-2 font-display text-4xl italic leading-tight text-sage-800 md:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">{description}</p>
      </header>

      <div className="card-hero relative overflow-hidden">
        {/* Decorative blob */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blush-200/50 blur-3xl" />

        <div className="relative flex flex-col items-center gap-5 py-10 text-center">
          <div
            className={cn(
              'grid h-20 w-20 place-items-center rounded-3xl shadow-card',
              accentClass
            )}
          >
            <Icon size={36} strokeWidth={1.5} />
          </div>

          <div>
            <p className="font-serif text-2xl text-ink-700">Coming soon</p>
            <p className="mt-2 max-w-sm text-sm text-ink-500">
              This module is part of <strong>{phaseTag}</strong>. The route, navigation,
              and design system are in place — feature wiring lands next.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-pill bg-cream-200 px-4 py-2 text-xs font-medium uppercase tracking-widest text-sage-700">
            ⚡ {phaseTag}
          </span>
        </div>
      </div>
    </section>
  );
}
