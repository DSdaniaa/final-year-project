import { Sparkles } from 'lucide-react';
import ModulePlaceholder from '@/components/layout/ModulePlaceholder';

export const metadata = { title: 'Ingredient Scanner · SkinVision' };

export default function IngredientsPage() {
  return (
    <ModulePlaceholder
      kicker="Module 2"
      title="Ingredient Scanner"
      description="Photograph any product label. We'll extract the ingredients and tell you if they're safe for your skin profile."
      icon={Sparkles}
      accentClass="bg-blush-300 text-ink-700"
      phaseTag="Phase 4"
    />
  );
}
