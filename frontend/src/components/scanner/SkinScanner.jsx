'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  ImageIcon,
  ScanFace,
  Loader2,
  RotateCcw,
  AlertCircle,
  Sparkles,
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

export default function SkinScanner() {
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const [state, setState] = useState(STATES.IDLE);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Clean up the temporary object URL when the component unmounts or
  // we move to a new file — prevents memory leaks.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setError('');
    setState(STATES.PREVIEW);
    // Reset the input so re-selecting the same file still triggers change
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
      fd.append('image', file, file.name || 'scan.jpg');
      const json = await apiPost('/scan/skin', fd, true);
      setResult(json.data);
      setState(STATES.RESULT);
    } catch (e) {
      setError(
        e.message ||
          'Could not reach the analyzer. Make sure the backend is running on port 8000.'
      );
      setState(STATES.PREVIEW);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-widest text-sage-700">Module 1</p>
        <h1 className="mt-2 font-display text-4xl italic leading-tight text-sage-800 md:text-5xl">
          Skin Scanner
        </h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">
          Capture or upload a photo of your skin. Our AI will detect concerns
          and share suggestions tailored to your profile.
        </p>
      </header>

      {/* Hidden inputs — opened by the buttons below */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
      <input
        ref={fileInputRef}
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
              onCamera={() => cameraInputRef.current?.click()}
              onUpload={() => fileInputRef.current?.click()}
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
        <div className="grid h-24 w-24 place-items-center rounded-3xl bg-sage-700 text-cream-50 shadow-card">
          <ScanFace size={44} strokeWidth={1.4} />
        </div>

        <div>
          <h2 className="font-display text-3xl italic text-sage-800">
            Let's see your skin
          </h2>
          <p className="mt-2 max-w-sm text-sm text-ink-500">
            For best results, find good natural light and frame your face or
            the area you'd like analyzed.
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
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-cream-300 shadow-card">
        <Image
          src={previewUrl}
          alt="Skin scan preview"
          fill
          unoptimized
          className="object-cover"
        />
        {analyzing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink-900/40 backdrop-blur-sm">
            <Loader2 size={32} className="animate-spin text-cream-50" />
            <p className="font-serif text-lg italic text-cream-50">
              Analyzing your skin...
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={analyzing}
        >
          <RotateCcw size={16} strokeWidth={1.5} /> Retake
        </Button>
        <div className="flex-1" />
        <Button type="button" onClick={onAnalyze} disabled={analyzing}>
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

function severityColor(severity) {
  switch (severity?.toLowerCase()) {
    case 'mild':
      return 'bg-sage-200 text-sage-800';
    case 'moderate':
      return 'bg-blush-200 text-ink-700';
    case 'severe':
      return 'bg-blush-400 text-cream-50';
    default:
      return 'bg-cream-300 text-ink-700';
  }
}

function ResultCard({ previewUrl, result, onReset }) {
  const detections = result.detections || [];
  const suggestions = result.suggestions || [];
  const isPending = result.model_pending === true;
  const noDetections = detections.length === 0;

  return (
    <div className="space-y-5">
      {/* Pending banner — only when backend reports the model is mocked */}
      {isPending && (
        <div className="flex items-start gap-3 rounded-2xl border border-blush-300 bg-blush-100 px-4 py-3">
          <AlertCircle
            size={18}
            strokeWidth={1.5}
            className="mt-0.5 flex-shrink-0 text-ink-700"
          />
          <div className="text-sm text-ink-700">
            <strong>Model integration pending.</strong> These results are
            illustrative only.
          </div>
        </div>
      )}

      {/* Friendly note when nothing was detected with high confidence */}
      {!isPending && noDetections && (
        <div className="flex items-start gap-3 rounded-2xl border border-sage-300 bg-sage-50 px-4 py-3">
          <Sparkles
            size={18}
            strokeWidth={1.5}
            className="mt-0.5 flex-shrink-0 text-sage-700"
          />
          <div className="text-sm text-ink-700">
            <strong>Looks clear.</strong> No specific concerns were detected with
            high confidence.
          </div>
        </div>
      )}

      {/* Image + detections list */}
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-cream-300 shadow-card">
          <Image
            src={previewUrl}
            alt="Analyzed skin scan"
            fill
            unoptimized
            className="object-cover"
          />
        </div>

        <div className="space-y-3">
          <h2 className="font-serif text-xl text-ink-700">What we found</h2>

          {detections.length === 0 && (
            <p className="text-sm text-ink-500">
              No specific concerns detected.
            </p>
          )}

          {detections.map((d, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-2xl bg-cream-100 p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-base text-ink-700">
                    {d.class}
                  </h3>
                  <span
                    className={cn(
                      'rounded-pill px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest',
                      severityColor(d.severity)
                    )}
                  >
                    {d.severity}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-500">
                  Confidence {(d.confidence * 100).toFixed(0)}%
                </p>
                {/* Confidence bar */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-sage-100">
                  <div
                    className="h-full rounded-pill bg-sage-700"
                    style={{ width: `${(d.confidence * 100).toFixed(0)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="card-soft">
          <div className="flex items-center gap-2">
            <Sparkles size={18} strokeWidth={1.5} className="text-sage-700" />
            <h2 className="font-serif text-xl text-ink-700">Suggestions</h2>
          </div>
          <ul className="mt-3 space-y-2">
            {suggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-ink-700"
              >
                <span className="mt-1 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-sage-700 text-[10px] font-bold text-cream-50">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Reset */}
      <div className="flex items-center justify-end pt-2">
        <Button variant="outline" onClick={onReset}>
          <RotateCcw size={16} strokeWidth={1.5} /> New Scan
        </Button>
      </div>
    </div>
  );
}
