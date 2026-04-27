import { Clock, Sparkles, Leaf, ListChecks } from 'lucide-react';

export default function RemedyCard({ remedy, index }) {
  return (
    <article className="card-soft animate-fade-up">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-2xl bg-sage-700 text-cream-50 shadow-soft">
          <Leaf size={20} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-sage-700">
            Remedy {index + 1}
          </p>
          <h3 className="mt-1 font-serif text-xl text-ink-700">
            {remedy.title}
          </h3>
        </div>
      </div>

      {/* Ingredients chips */}
      {remedy.ingredients_used?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {remedy.ingredients_used.map((ing, i) => (
            <span
              key={i}
              className="rounded-pill bg-cream-300 px-3 py-1 text-xs font-medium text-ink-700"
            >
              {ing}
            </span>
          ))}
        </div>
      )}

      {/* Preparation steps */}
      {remedy.preparation?.length > 0 && (
        <div className="mt-5">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-sage-700">
            <ListChecks size={14} strokeWidth={1.5} /> Preparation
          </h4>
          <ol className="mt-2 space-y-2">
            {remedy.preparation.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-ink-700"
              >
                <span className="mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-sage-700 text-[10px] font-bold text-cream-50">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Usage */}
      {remedy.usage && (
        <div className="mt-5">
          <h4 className="text-sm font-semibold uppercase tracking-widest text-sage-700">
            How to use
          </h4>
          <p className="mt-1 text-sm text-ink-700">{remedy.usage}</p>
        </div>
      )}

      {/* Timing + Benefits in a 2-col on wide */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {remedy.timing && (
          <div className="rounded-2xl bg-blush-100 p-3.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-700">
              <Clock size={12} strokeWidth={1.5} /> Timing
            </h4>
            <p className="mt-1 text-sm text-ink-700">{remedy.timing}</p>
          </div>
        )}
        {remedy.benefits && (
          <div className="rounded-2xl bg-sage-100 p-3.5">
            <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sage-800">
              <Sparkles size={12} strokeWidth={1.5} /> Benefits for you
            </h4>
            <p className="mt-1 text-sm text-ink-700">{remedy.benefits}</p>
          </div>
        )}
      </div>
    </article>
  );
}
