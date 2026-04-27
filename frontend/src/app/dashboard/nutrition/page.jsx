import { Apple } from 'lucide-react';
import ModulePlaceholder from '@/components/layout/ModulePlaceholder';

export const metadata = { title: 'Nutrition · SkinVision' };

export default function NutritionPage() {
  return (
    <ModulePlaceholder
      kicker="Module 4"
      title="Nutrition"
      description="Foods chosen for your skin concerns, allergies, and lifestyle — with ideal timing for each suggestion."
      icon={Apple}
      accentClass="bg-cream-300 text-sage-800"
      phaseTag="Phase 5"
    />
  );
}
