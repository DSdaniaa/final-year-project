'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Loader2, RotateCcw, AlertCircle, Apple } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { apiPost } from '@/lib/api';
import NutritionCard from './NutritionCard';

export default function NutritionView() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [initialFetched, setInitialFetched] = useState(false);

  // Auto-load 5 suggestions on first mount.
  useEffect(() => {
    if (!initialFetched) {
      setInitialFetched(true);
      generate(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFetched]);

  async function generate(more = false) {
    setError('');
    if (more) setLoadingMore(true);
    else setLoading(true);

    try {
      const res = await apiPost('/nutrition/generate', {
        exclude_foods: more ? items.map((i) => i.food) : [],
        target_count: 5,
      });
      const next = res.data.items || [];
      setItems((prev) => (more ? [...prev, ...next] : next));
    } catch (e) {
      setError(e.message || 'Could not load nutrition suggestions.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-widest text-sage-700">Module 4</p>
        <h1 className="mt-2 font-display text-4xl italic leading-tight text-sage-800 md:text-5xl">
          Nutrition
        </h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">
          Foods chosen for your skin profile — picked to support your
          concerns, respect your allergies, and fit your routine.
        </p>
      </header>

      {/* Loading skeleton on first load */}
      {loading && items.length === 0 && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="card-soft animate-pulse-soft"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-cream-300" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-20 rounded-pill bg-cream-300" />
                  <div className="h-5 w-44 rounded-pill bg-cream-300" />
                </div>
              </div>
              <div className="mt-4 h-16 rounded-2xl bg-cream-300/60" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-blush-100 px-4 py-3 text-sm text-ink-700">
          <AlertCircle size={14} className="mr-1 inline" /> {error}
          <Button
            size="sm"
            variant="outline"
            className="ml-3 h-8 px-4 py-1 text-xs"
            onClick={() => generate(false)}
          >
            <RotateCcw size={12} strokeWidth={1.5} /> Retry
          </Button>
        </div>
      )}

      {/* Results */}
      {items.length > 0 && (
        <section className="space-y-4">
          {items.map((item, i) => (
            <NutritionCard key={`${item.food}-${i}`} item={item} index={i} />
          ))}

          <div className="flex justify-end pt-4">
            <Button onClick={() => generate(true)} disabled={loadingMore}>
              {loadingMore ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  Load More <Sparkles size={18} strokeWidth={1.5} />
                </>
              )}
            </Button>
          </div>
        </section>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="card-hero text-center">
          <Apple size={28} className="mx-auto text-sage-700" strokeWidth={1.5} />
          <p className="mt-3 text-sm text-ink-500">
            No suggestions yet. Try generating again.
          </p>
          <Button onClick={() => generate(false)} className="mt-4">
            Generate <Sparkles size={18} strokeWidth={1.5} />
          </Button>
        </div>
      )}
    </div>
  );
}
