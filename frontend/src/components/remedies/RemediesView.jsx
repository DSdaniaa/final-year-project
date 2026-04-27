'use client';

import { useState } from 'react';
import { Sparkles, Loader2, RotateCcw, AlertCircle, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { apiPost } from '@/lib/api';
import IngredientPicker from './IngredientPicker';
import RemedyCard from './RemedyCard';

export default function RemediesView() {
  const [picked, setPicked] = useState([]);
  const [customs, setCustoms] = useState([]);
  const [remedies, setRemedies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  async function generate(more = false) {
    setError('');
    if (!picked.length) {
      setError('Pick at least one ingredient first.');
      return;
    }

    if (more) setLoadingMore(true);
    else setLoading(true);

    try {
      const res = await apiPost('/remedies/generate', {
        ingredients: picked,
        exclude_titles: more ? remedies.map((r) => r.title) : [],
        target_count: 5,
      });
      const next = res.data.remedies || [];
      setRemedies((prev) => (more ? [...prev, ...next] : next));
    } catch (e) {
      setError(e.message || 'Could not generate remedies.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  function startOver() {
    setRemedies([]);
    setError('');
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-widest text-sage-700">Module 3</p>
        <h1 className="mt-2 font-display text-4xl italic leading-tight text-sage-800 md:text-5xl">
          Herbal Remedies
        </h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">
          Pick the ingredients you have at home — we'll create up to 5
          personalized remedies tailored to your skin profile.
        </p>
      </header>

      {/* Picker is always visible — but compacted once we have results */}
      <section className={remedies.length ? 'card-soft' : 'card-hero'}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-lg text-ink-700">
            {remedies.length ? 'Your ingredients' : "What's in your kitchen?"}
          </h2>
          <span className="text-xs text-ink-500">
            {picked.length} selected
          </span>
        </div>

        <div className={remedies.length ? 'mt-3' : 'mt-4'}>
          <IngredientPicker
            value={picked}
            onChange={setPicked}
            customs={customs}
            setCustoms={setCustoms}
          />
        </div>

        {!remedies.length && (
          <div className="mt-6 flex justify-end">
            <Button
              onClick={() => generate(false)}
              disabled={!picked.length || loading}
              size="lg"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  Generate Remedies <ArrowRight size={18} strokeWidth={1.5} />
                </>
              )}
            </Button>
          </div>
        )}
      </section>

      {error && (
        <p className="rounded-2xl bg-blush-100 px-4 py-3 text-sm text-ink-700">
          <AlertCircle size={14} className="mr-1 inline" /> {error}
        </p>
      )}

      {/* Results */}
      {remedies.length > 0 && (
        <section className="space-y-4">
          {remedies.map((r, i) => (
            <RemedyCard key={`${r.title}-${i}`} remedy={r} index={i} />
          ))}

          <div className="flex flex-col items-center gap-3 pt-4 sm:flex-row sm:justify-between">
            <Button variant="outline" onClick={startOver}>
              <RotateCcw size={16} strokeWidth={1.5} /> Start over
            </Button>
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
    </div>
  );
}
