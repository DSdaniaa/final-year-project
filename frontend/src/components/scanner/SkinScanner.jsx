'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  ImageIcon,
  ScanFace,
  Loader2,
  RotateCcw,
  AlertCircle,
  Sparkles,
  FlaskConical,
  Leaf,
  Apple,
  ArrowRight,
  Download,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { apiPost } from '@/lib/api';
import { cn } from '@/lib/utils';

// ─── Class → color (used for bbox overlays) ────────────────
const CLASS_COLORS = {
  Acne:                '#d99a82',
  'Dark Circles':      '#42533f',
  Redness:             '#e8b8a3',
  Hyperpigmentation:   '#6f8265',
  Wrinkles:            '#a9b993',
};

const STATES = {
  IDLE: 'idle',
  PREVIEW: 'preview',
  ANALYZING: 'analyzing',
  RESULT: 'result',
};

// ═══════════════════════════════════════════════════════════
//  Top-level component
// ═══════════════════════════════════════════════════════════
export default function SkinScanner() {
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const [state, setState] = useState(STATES.IDLE);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl]
  );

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

        {(state === STATES.PREVIEW || state === STATES.ANALYZING) &&
          previewUrl && (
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
            <ResultView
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

// ═══════════════════════════════════════════════════════════
//  Idle / Preview cards (unchanged)
// ═══════════════════════════════════════════════════════════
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

// ═══════════════════════════════════════════════════════════
//  RESULT VIEW — image with bboxes + per-condition cards
// ═══════════════════════════════════════════════════════════
function ResultView({ previewUrl, result, onReset }) {
  const detections = result.detections || [];
  const summary = result.summary || [];
  const generalRecs = result.general_recommendations;
  const isPending = result.model_pending === true;
  const hasFindings = summary.length > 0;
  const hasGeneral =
    !hasFindings &&
    generalRecs &&
    (generalRecs.chemical_suggestions?.length ||
      generalRecs.herbal_remedy ||
      generalRecs.nutrition_tip);

  return (
    <div className="space-y-5">
      {/* Banner — only if backend reports model is mocked */}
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

      {/* Image with bbox overlays — only surviving classes */}
      <ImageWithBoxes previewUrl={previewUrl} detections={detections} />

      {/* Header row: count + download button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-ink-700">
            {hasFindings
              ? `${summary.length} condition${summary.length === 1 ? '' : 's'} detected`
              : 'Skin looks clear'}
          </h2>
          {hasFindings && (
            <p className="mt-0.5 text-xs text-ink-500">
              {detections.length} total spot{detections.length === 1 ? '' : 's'} found
            </p>
          )}
        </div>
        {hasFindings && (
          <DownloadReportButton summary={summary} detections={detections} />
        )}
      </div>

      {/* When nothing concerning was detected — show general care card */}
      {!hasFindings && !isPending && (
        hasGeneral ? (
          <HealthySkinCard general={generalRecs} />
        ) : (
          <div className="card-hero text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-sage-100 text-sage-700">
              <Sparkles size={28} strokeWidth={1.5} />
            </div>
            <h3 className="mt-4 font-serif text-lg text-ink-700">Looks clear</h3>
            <p className="mt-1 text-sm text-ink-500">
              No specific concerns detected. Try better lighting or a closer
              shot if you have a specific area in mind.
            </p>
          </div>
        )
      )}

      {/* One card per detected condition */}
      {summary.map((cond, i) => (
        <ConditionCard key={cond.class + i} condition={cond} />
      ))}

      {/* New scan */}
      <div className="flex justify-end pt-2">
        <Button variant="outline" onClick={onReset}>
          <RotateCcw size={16} strokeWidth={1.5} /> New Scan
        </Button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
//  Healthy-skin card — same structure as ConditionCard but
//  with an encouraging tone, no severity, sage palette.
// ═══════════════════════════════════════════════════════════
function HealthySkinCard({ general }) {
  const {
    chemical_suggestions = [],
    herbal_remedy,
    nutrition_tip,
  } = general || {};

  return (
    <article className="card-soft space-y-4 animate-fade-up">
      <div className="flex items-start gap-4">
        <div className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-2xl bg-sage-700 text-cream-50 shadow-soft">
          <Sparkles size={22} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-xl text-ink-700">
              Your skin looks healthy
            </h3>
            <span className="rounded-pill bg-sage-200 text-sage-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest">
              maintain
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-500">
            No concerning conditions detected — here's a routine tailored to
            your profile to keep it that way.
          </p>
        </div>
      </div>

      {chemical_suggestions.length > 0 && (
        <div>
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sage-700">
            <FlaskConical size={12} strokeWidth={1.8} />
            Daily skincare routine
          </h4>
          <ul className="mt-2 space-y-2">
            {chemical_suggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm text-ink-700"
              >
                <span className="mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sage-700" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {herbal_remedy && (
        <div className="rounded-2xl bg-sage-100 p-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sage-800">
            <Leaf size={12} strokeWidth={1.8} /> Glow tip
          </h4>
          <p className="mt-2 text-sm text-ink-700">{herbal_remedy}</p>
          <Link
            href="/dashboard/remedies"
            className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-sage-700 px-4 py-2 text-xs font-medium text-cream-50 shadow-soft transition-transform hover:scale-[1.02]"
          >
            View more remedies
            <ArrowRight size={12} strokeWidth={2} />
          </Link>
        </div>
      )}

      {nutrition_tip && (
        <div className="rounded-2xl bg-blush-100 p-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-700">
            <Apple size={12} strokeWidth={1.8} /> Nutrition tip
          </h4>
          <p className="mt-2 text-sm text-ink-700">{nutrition_tip}</p>
          <Link
            href="/dashboard/nutrition"
            className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-ink-900 px-4 py-2 text-xs font-medium text-cream-50 shadow-soft transition-transform hover:scale-[1.02]"
          >
            View more food picks
            <ArrowRight size={12} strokeWidth={2} />
          </Link>
        </div>
      )}
    </article>
  );
}

// ═══════════════════════════════════════════════════════════
//  Image with bounding boxes overlaid
// ═══════════════════════════════════════════════════════════
function ImageWithBoxes({ previewUrl, detections }) {
  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-ink-900 shadow-card">
        <Image
          src={previewUrl}
          alt="Analyzed skin scan"
          fill
          unoptimized
          className="object-contain"
        />

        {/* Bounding box overlays — class-colored, no confidence text */}
        {detections.map((d, i) => {
          const [x1, y1, x2, y2] = d.bbox || [0, 0, 0, 0];
          const color = CLASS_COLORS[d.class] || '#6f8265';
          return (
            <div
              key={i}
              className="absolute rounded-md"
              style={{
                left:   `${x1 * 100}%`,
                top:    `${y1 * 100}%`,
                width:  `${(x2 - x1) * 100}%`,
                height: `${(y2 - y1) * 100}%`,
                border: `2px solid ${color}`,
                boxShadow: `0 0 0 1px ${color}55, inset 0 0 0 1px ${color}44`,
              }}
            />
          );
        })}
      </div>

      {/* Color legend (only show classes that appear) */}
      {detections.length > 0 && (
        <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-ink-500">
          {[...new Set(detections.map((d) => d.class))].map((cls) => (
            <span key={cls} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: CLASS_COLORS[cls] || '#6f8265' }}
              />
              {cls}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
//  Per-condition card — chemical / herbal / nutrition
// ═══════════════════════════════════════════════════════════
function severityChip(severity) {
  switch ((severity || '').toLowerCase()) {
    case 'mild':     return 'bg-sage-200 text-sage-800';
    case 'moderate': return 'bg-blush-200 text-ink-700';
    case 'severe':   return 'bg-blush-400 text-cream-50';
    default:         return 'bg-cream-300 text-ink-700';
  }
}

function ConditionCard({ condition }) {
  const {
    class: name,
    count,
    avg_confidence: avg,
    severity,
    chemical_suggestions = [],
    herbal_remedy,
    nutrition_tip,
  } = condition;
  const color = CLASS_COLORS[name] || '#6f8265';
  const pct = Math.round((avg || 0) * 100);

  return (
    <article className="card-soft space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div
          className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-2xl shadow-soft"
          style={{ backgroundColor: color, color: '#fdfaf3' }}
        >
          <ScanFace size={22} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-xl text-ink-700">{name}</h3>
            <span
              className={cn(
                'rounded-pill px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest',
                severityChip(severity)
              )}
            >
              {severity}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-500">
            {count > 1 ? `Detected at ${count} locations` : 'Detected'} ·{' '}
            {pct}% average confidence
          </p>
        </div>
      </div>

      {/* CHEMICAL / SKINCARE suggestions */}
      {chemical_suggestions.length > 0 && (
        <div>
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sage-700">
            <FlaskConical size={12} strokeWidth={1.8} />
            Skincare recommendations
          </h4>
          <ul className="mt-2 space-y-2">
            {chemical_suggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm text-ink-700"
              >
                <span className="mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sage-700" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* HERBAL REMEDY */}
      {herbal_remedy && (
        <div className="rounded-2xl bg-sage-100 p-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sage-800">
            <Leaf size={12} strokeWidth={1.8} /> Quick herbal tip
          </h4>
          <p className="mt-2 text-sm text-ink-700">{herbal_remedy}</p>
          <Link
            href="/dashboard/remedies"
            className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-sage-700 px-4 py-2 text-xs font-medium text-cream-50 shadow-soft transition-transform hover:scale-[1.02]"
          >
            View more remedies
            <ArrowRight size={12} strokeWidth={2} />
          </Link>
        </div>
      )}

      {/* NUTRITION TIP */}
      {nutrition_tip && (
        <div className="rounded-2xl bg-blush-100 p-4">
          <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-700">
            <Apple size={12} strokeWidth={1.8} /> Nutrition tip
          </h4>
          <p className="mt-2 text-sm text-ink-700">{nutrition_tip}</p>
          <Link
            href="/dashboard/nutrition"
            className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-ink-900 px-4 py-2 text-xs font-medium text-cream-50 shadow-soft transition-transform hover:scale-[1.02]"
          >
            View more food picks
            <ArrowRight size={12} strokeWidth={2} />
          </Link>
        </div>
      )}
    </article>
  );
}

// ═══════════════════════════════════════════════════════════
//  Download confidence report (CSV)
// ═══════════════════════════════════════════════════════════
function DownloadReportButton({ summary, detections }) {
  function download() {
    const lines = [];
    const stamp = new Date().toLocaleString();
    lines.push('SkinVision — Skin Scan Confidence Report');
    lines.push(`Generated: ${stamp}`);
    lines.push('');
    lines.push('=== Summary by Condition ===');
    lines.push(
      'Condition,Count,Avg Confidence (%),Max Confidence (%),Severity'
    );
    summary.forEach((s) => {
      lines.push(
        [
          s.class,
          s.count ?? 0,
          ((s.avg_confidence ?? 0) * 100).toFixed(1),
          ((s.max_confidence ?? 0) * 100).toFixed(1),
          s.severity ?? '',
        ].join(',')
      );
    });
    lines.push('');
    lines.push('=== Individual Detections ===');
    lines.push('Condition,Confidence (%),Severity,X1,Y1,X2,Y2');
    detections.forEach((d) => {
      const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = d.bbox || [];
      lines.push(
        [
          d.class,
          ((d.confidence ?? 0) * 100).toFixed(1),
          d.severity ?? '',
          x1.toFixed(3),
          y1.toFixed(3),
          x2.toFixed(3),
          y2.toFixed(3),
        ].join(',')
      );
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skinvision-scan-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <Button variant="outline" size="sm" onClick={download}>
      <Download size={14} strokeWidth={1.5} />
      Download report
    </Button>
  );
}
