'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  ImageIcon,
  Sparkles,
  Loader2,
  RotateCcw,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Info,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { apiPost } from '@/lib/api';
import { cn } from '@/lib/utils';

const STATES = {
  IDLE: 'idle',
  PREVIEW: 'preview',
  ANALYZING: 'analyzing',
  RESULT: 'result',
};

export default function IngredientScanner() {
  const cameraRef = useRef(null);
  const fileRef = useRef(null);

  const [state, setState] = useState(STATES.IDLE);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  function handleFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setError('');
    setState(STATES.PREVIEW);
    e.target.value = '';
  }

  function reset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError('');
    setState(STATES.IDLE);
  }

  async function analyze() {
    if (!file) return;
    setError('');
    setState(STATES.ANALYZING);

    try {
      const fd = new FormData();
      fd.append('image', file, file.name || 'label.jpg');
      const json = await apiPost('/scan/ingredients', fd, true);
      setResult(json.data);
      setState(STATES.RESULT);
    } catch (e) {
      setError(
        e.message ||
          'Could not analyze. Make sure the backend is running on port 8000.'
      );
      setState(STATES.PREVIEW);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-widest text-sage-700">Module 2</p>
        <h1 className="mt-2 font-display text-4xl italic leading-tight text-sage-800 md:text-5xl">
          Ingredient Scanner
        </h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">
          Snap a clear photo of a product's ingredient list. We'll read it and
          tell you whether it suits <em>your</em> skin profile.
        </p>
      </header>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {state === STATES.IDLE && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <IdleCard
              onCamera={() => cameraRef.current?.click()}
              onUpload={() => fileRef.current?.click()}
            />
          </motion.div>
        )}

        {(state === STATES.PREVIEW || state === STATES.ANALYZING) && previewUrl && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <PreviewCard
              previewUrl={previewUrl}
              analyzing={state === STATES.ANALYZING}
              onAnalyze={analyze}
              onReset={reset}
            />
          </motion.div>
        )}

        {state === STATES.RESULT && result && previewUrl && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <ResultCard
              previewUrl={previewUrl}
              result={result}
              onReset={reset}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="rounded-2xl bg-blush-100 px-4 py-3 text-sm text-ink-700">
          <AlertCircle size={14} className="mr-1 inline" /> {error}
        </p>
      )}
    </div>
  );
}

// ───────────────────────────────────────────────────────────
function IdleCard({ onCamera, onUpload }) {
  return (
    <div className="card-hero relative overflow-hidden">
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blush-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -left-12 bottom-0 h-44 w-44 rounded-full bg-sage-200/60 blur-3xl" />

      <div className="relative flex flex-col items-center gap-6 py-8 text-center">
        <div className="grid h-24 w-24 place-items-center rounded-3xl bg-blush-300 text-ink-700 shadow-card">
          <Sparkles size={44} strokeWidth={1.4} />
        </div>

        <div>
          <h2 className="font-display text-3xl italic text-sage-800">
            Scan a product label
          </h2>
          <p className="mt-2 max-w-sm text-sm text-ink-500">
            Aim for the back of the bottle where the ingredient list lives.
            Bright light + steady hands = best results.
          </p>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={onCamera} className="flex-1">
            <Camera size={18} strokeWidth={1.5} /> Take Photo
          </Button>
          <Button variant="outline" onClick={onUpload} className="flex-1">
            <ImageIcon size={18} strokeWidth={1.5} /> Upload
          </Button>
        </div>
      </div>
    </div>
  );
}

function PreviewCard({ previewUrl, analyzing, onAnalyze, onReset }) {
  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-cream-300 shadow-card">
        <Image
          src={previewUrl}
          alt="Product label preview"
          fill
          unoptimized
          className="object-contain bg-ink-900"
        />
        {analyzing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink-900/60 backdrop-blur-sm">
            <Loader2 size={32} className="animate-spin text-cream-50" />
            <p className="font-serif text-lg italic text-cream-50">
              Reading the label...
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={onReset} disabled={analyzing}>
          <RotateCcw size={16} strokeWidth={1.5} /> Retake
        </Button>
        <div className="flex-1" />
        <Button onClick={onAnalyze} disabled={analyzing}>
          {analyzing ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              Analyze <Sparkles size={18} strokeWidth={1.5} />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

const VERDICTS = {
  safe: {
    label: 'Safe for you',
    icon: ShieldCheck,
    chip: 'bg-sage-700 text-cream-50',
    bar: 'bg-sage-700',
  },
  caution: {
    label: 'Use with caution',
    icon: ShieldAlert,
    chip: 'bg-blush-300 text-ink-900',
    bar: 'bg-blush-400',
  },
  avoid: {
    label: 'Better to avoid',
    icon: ShieldX,
    chip: 'bg-ink-900 text-cream-50',
    bar: 'bg-ink-900',
  },
};

function ResultCard({ previewUrl, result, onReset }) {
  const v = VERDICTS[result.verdict] || VERDICTS.caution;
  const score = result.suitability_score ?? 0;

  return (
    <div className="space-y-5">
      {/* Verdict header */}
      <div className="card-hero relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blush-200/50 blur-3xl" />
        <div className="relative grid gap-4 sm:grid-cols-[180px_1fr] sm:items-center">
          <div className="relative aspect-square w-full max-w-[180px] overflow-hidden rounded-2xl bg-ink-900">
            <Image
              src={previewUrl}
              alt="Analyzed product"
              fill
              unoptimized
              className="object-contain"
            />
          </div>

          <div>
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-pill px-4 py-2 text-xs font-semibold uppercase tracking-widest',
                v.chip
              )}
            >
              <v.icon size={14} strokeWidth={2} />
              {v.label}
            </span>

            <h2 className="mt-3 font-serif text-2xl text-ink-700">
              Suitability for you
            </h2>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-5xl italic text-sage-800">
                {score}
              </span>
              <span className="text-sm text-ink-500">/ 100</span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-pill bg-cream-300">
              <div
                className={cn('h-full rounded-pill transition-all', v.bar)}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Personalized reasoning */}
      <div className="card-soft">
        <div className="flex items-center gap-2">
          <Info size={18} strokeWidth={1.5} className="text-sage-700" />
          <h3 className="font-serif text-lg text-ink-700">Why for you</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          {result.reasoning}
        </p>
        {!result.personalized && (
          <p className="mt-2 text-[11px] uppercase tracking-widest text-ink-500/60">
            Generic advice — complete your survey for personalization
          </p>
        )}
      </div>

      {/* Ingredients list */}
      {result.ingredients?.length > 0 && (
        <div className="card-soft">
          <h3 className="font-serif text-lg text-ink-700">
            Ingredients ({result.ingredients.length})
          </h3>
          <p className="mt-1 text-xs text-ink-500">
            Items flagged in blush are concerns based on your profile.
          </p>

          <ul className="mt-3 flex flex-wrap gap-1.5">
            {result.ingredients.map((ing, i) => (
              <li
                key={i}
                title={ing.note || ''}
                className={cn(
                  'rounded-pill px-3 py-1 text-xs font-medium',
                  ing.concern_for_user
                    ? 'bg-blush-300 text-ink-900'
                    : 'bg-cream-300 text-ink-700'
                )}
              >
                {ing.concern_for_user && (
                  <AlertCircle
                    size={10}
                    className="mr-1 inline"
                    strokeWidth={2.5}
                  />
                )}
                {ing.name}
              </li>
            ))}
          </ul>

          {/* Detailed concern notes */}
          {result.ingredients.some((i) => i.concern_for_user && i.note) && (
            <div className="mt-4 space-y-2 border-t border-cream-300 pt-3">
              {result.ingredients
                .filter((i) => i.concern_for_user && i.note)
                .map((i, idx) => (
                  <p key={idx} className="text-xs text-ink-700">
                    <strong>{i.name}:</strong> {i.note}
                  </p>
                ))}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button variant="outline" onClick={onReset}>
          <RotateCcw size={16} strokeWidth={1.5} /> Scan Another
        </Button>
      </div>
    </div>
  );
}
