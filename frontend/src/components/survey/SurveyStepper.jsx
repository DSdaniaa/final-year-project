'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import SkinToneSelector from './SkinToneSelector';
import ChipSelect from './ChipSelect';
import SurveyProgress from './SurveyProgress';
import { createClient } from '@/lib/supabase';

// ─── Field options ─────────────────────────────────────────
const GENDER_OPTIONS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
];

const SKIN_TYPE_OPTIONS = [
  { value: 'dry', label: 'Dry' },
  { value: 'oily', label: 'Oily' },
  { value: 'combination', label: 'Combination' },
  { value: 'normal', label: 'Normal' },
  { value: 'sensitive', label: 'Sensitive' },
];

const SENSITIVITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const CONCERN_OPTIONS = [
  { value: 'acne', label: 'Acne', icon: '🌋' },
  { value: 'pigmentation', label: 'Pigmentation', icon: '🟤' },
  { value: 'aging', label: 'Aging', icon: '⏳' },
  { value: 'dryness', label: 'Dryness', icon: '🏜️' },
  { value: 'oiliness', label: 'Oiliness', icon: '💧' },
  { value: 'redness', label: 'Redness', icon: '🌹' },
  { value: 'dark_circles', label: 'Dark circles', icon: '🌙' },
  { value: 'pores', label: 'Large pores', icon: '🕳️' },
  { value: 'dullness', label: 'Dullness', icon: '☁️' },
];

// ─── Initial form state ────────────────────────────────────
const INITIAL = {
  age: '',
  gender: '',
  skin_tone: '',
  skin_type: '',
  sensitivity: '',
  concerns: [],
  custom_concerns: '',
  water_intake_liters: '',
  allergies: '',
  medications: '',
  skin_diseases: '',
  current_treatments: '',
};

const TOTAL_STEPS = 5;

export default function SurveyStepper() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (patch) => setData((d) => ({ ...d, ...patch }));

  // Validate just the fields shown in the current step.
  function canProceed() {
    if (step === 0) return data.age && data.gender;
    if (step === 1) return data.skin_tone && data.skin_type && data.sensitivity;
    if (step === 2) return data.concerns.length > 0 || data.custom_concerns.trim();
    return true; // steps 3 & 4 are all optional
  }

  function next() {
    setError('');
    if (!canProceed()) {
      setError('Please fill in the required fields to continue.');
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
  }

  function back() {
    setError('');
    setStep((s) => Math.max(0, s - 1));
  }

  async function submit() {
    setError('');
    setSubmitting(true);
    try {
      const supabase = createClient();

      // Confirm we still have a valid session
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('Your session expired. Please sign in again.');
      }

      const record = {
        user_id: user.id,
        age: Number(data.age),
        gender: data.gender,
        skin_tone: data.skin_tone,
        skin_type: data.skin_type,
        sensitivity: data.sensitivity,
        concerns: data.concerns,
        custom_concerns: data.custom_concerns || null,
        water_intake_liters: data.water_intake_liters
          ? Number(data.water_intake_liters)
          : null,
        allergies: data.allergies || null,
        medications: data.medications || null,
        skin_diseases: data.skin_diseases || null,
        current_treatments: data.current_treatments || null,
      };

      // Direct Supabase write — RLS allows users to write their own row.
      // No backend dependency, so this works even if FastAPI is offline.
      // The DB trigger `mark_profile_onboarded` then flips
      // profiles.onboarded = true automatically.
      const { error: dbError } = await supabase
        .from('survey_responses')
        .upsert(record, { onConflict: 'user_id' });

      if (dbError) {
        throw new Error(dbError.message || 'Failed to save survey.');
      }

      router.refresh();
      router.push('/dashboard');
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  const stepProps = { data, update };

  return (
    <div className="space-y-8">
      <SurveyProgress current={step} total={TOTAL_STEPS} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === 0 && <StepBasics {...stepProps} />}
          {step === 1 && <StepSkinProfile {...stepProps} />}
          {step === 2 && <StepConcerns {...stepProps} />}
          {step === 3 && <StepLifestyle {...stepProps} />}
          {step === 4 && <StepHealth {...stepProps} />}
        </motion.div>
      </AnimatePresence>

      {error && (
        <p className="rounded-2xl bg-blush-100 px-4 py-3 text-sm text-ink-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={back}
          disabled={step === 0 || submitting}
          className={step === 0 ? 'invisible' : ''}
        >
          <ArrowLeft size={18} strokeWidth={1.5} />
          Back
        </Button>

        <div className="flex-1" />

        {step < TOTAL_STEPS - 1 ? (
          <Button type="button" onClick={next} disabled={submitting}>
            Continue
            <ArrowRight size={18} strokeWidth={1.5} />
          </Button>
        ) : (
          <Button type="button" onClick={submit} disabled={submitting}>
            {submitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                Finish <Sparkles size={18} strokeWidth={1.5} />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Step components ───────────────────────────────────────
function StepHeader({ kicker, title, subtitle }) {
  return (
    <div className="mb-6 text-center">
      <p className="text-xs uppercase tracking-widest text-sage-700">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl italic text-sage-800 md:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
      )}
    </div>
  );
}

function StepBasics({ data, update }) {
  return (
    <div className="space-y-6">
      <StepHeader
        kicker="Step 1 of 5"
        title="Tell us about you"
        subtitle="Just the basics — this helps us tailor everything to you."
      />

      <div className="space-y-2">
        <Label htmlFor="age">Age</Label>
        <Input
          id="age"
          type="number"
          min={10}
          max={120}
          inputMode="numeric"
          placeholder="e.g. 24"
          value={data.age}
          onChange={(e) => update({ age: e.target.value })}
        />
      </div>

      <div className="space-y-3">
        <Label>Gender</Label>
        <ChipSelect
          options={GENDER_OPTIONS}
          mode="single"
          value={data.gender}
          onChange={(v) => update({ gender: v })}
        />
      </div>
    </div>
  );
}

function StepSkinProfile({ data, update }) {
  return (
    <div className="space-y-6">
      <StepHeader
        kicker="Step 2 of 5"
        title="Your skin profile"
        subtitle="Pick the option that fits best — you can update this later."
      />

      <div className="space-y-3">
        <Label>Skin tone</Label>
        <SkinToneSelector
          value={data.skin_tone}
          onChange={(v) => update({ skin_tone: v })}
        />
      </div>

      <div className="space-y-3">
        <Label>Skin type</Label>
        <ChipSelect
          options={SKIN_TYPE_OPTIONS}
          mode="single"
          value={data.skin_type}
          onChange={(v) => update({ skin_type: v })}
        />
      </div>

      <div className="space-y-3">
        <Label>Sensitivity</Label>
        <ChipSelect
          options={SENSITIVITY_OPTIONS}
          mode="single"
          value={data.sensitivity}
          onChange={(v) => update({ sensitivity: v })}
        />
      </div>
    </div>
  );
}

function StepConcerns({ data, update }) {
  return (
    <div className="space-y-6">
      <StepHeader
        kicker="Step 3 of 5"
        title="What concerns you most?"
        subtitle="Pick all that apply, or add your own."
      />

      <ChipSelect
        options={CONCERN_OPTIONS}
        mode="multi"
        value={data.concerns}
        onChange={(v) => update({ concerns: v })}
      />

      <div className="space-y-2 pt-2">
        <Label htmlFor="custom_concerns">Anything else?</Label>
        <Textarea
          id="custom_concerns"
          rows={3}
          placeholder="e.g. eczema flare-ups around my elbows"
          value={data.custom_concerns}
          onChange={(e) => update({ custom_concerns: e.target.value })}
        />
      </div>
    </div>
  );
}

function StepLifestyle({ data, update }) {
  return (
    <div className="space-y-6">
      <StepHeader
        kicker="Step 4 of 5"
        title="A bit about your day"
        subtitle="Lifestyle plays a big role in your skin's health."
      />

      <div className="space-y-2">
        <Label htmlFor="water">Average water intake (liters / day)</Label>
        <Input
          id="water"
          type="number"
          step="0.1"
          min={0}
          max={10}
          inputMode="decimal"
          placeholder="e.g. 2.0"
          value={data.water_intake_liters}
          onChange={(e) => update({ water_intake_liters: e.target.value })}
        />
        <p className="text-xs text-ink-500">Optional. Most adults aim for 2–3 L.</p>
      </div>
    </div>
  );
}

function StepHealth({ data, update }) {
  return (
    <div className="space-y-6">
      <StepHeader
        kicker="Step 5 of 5"
        title="Health context"
        subtitle="All optional, but the more you share, the more tailored your guidance."
      />

      <div className="space-y-2">
        <Label htmlFor="allergies">Allergies</Label>
        <Textarea
          id="allergies"
          rows={2}
          placeholder="e.g. fragrance, nuts, latex"
          value={data.allergies}
          onChange={(e) => update({ allergies: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="medications">Current medications</Label>
        <Textarea
          id="medications"
          rows={2}
          placeholder="Any prescribed medication you take regularly"
          value={data.medications}
          onChange={(e) => update({ medications: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skin_diseases">Diagnosed skin conditions</Label>
        <Textarea
          id="skin_diseases"
          rows={2}
          placeholder="e.g. psoriasis, rosacea, eczema"
          value={data.skin_diseases}
          onChange={(e) => update({ skin_diseases: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="treatments">Current treatments</Label>
        <Textarea
          id="treatments"
          rows={2}
          placeholder="e.g. retinol nightly, weekly chemical peels"
          value={data.current_treatments}
          onChange={(e) => update({ current_treatments: e.target.value })}
        />
      </div>
    </div>
  );
}
