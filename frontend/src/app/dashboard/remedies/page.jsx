import { Leaf } from 'lucide-react';
import ModulePlaceholder from '@/components/layout/ModulePlaceholder';

export const metadata = { title: 'Herbal Remedies · SkinVision' };

export default function RemediesPage() {
  return (
    <ModulePlaceholder
      kicker="Module 3"
      title="Herbal Remedies"
      description="Pick the ingredients you have at home and we'll suggest up to 5 personalized remedies — preparation, timing, and benefits included."
      icon={Leaf}
      accentClass="bg-sage-200 text-sage-800"
      phaseTag="Phase 5"
    />
  );
}
