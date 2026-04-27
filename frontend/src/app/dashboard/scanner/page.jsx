import { ScanFace } from 'lucide-react';
import ModulePlaceholder from '@/components/layout/ModulePlaceholder';

export const metadata = { title: 'Skin Scanner · SkinVision' };

export default function ScannerPage() {
  return (
    <ModulePlaceholder
      kicker="Module 1"
      title="Skin Scanner"
      description="Snap or upload a photo of your skin. The AI will detect concerns and share suggestions tailored to your profile."
      icon={ScanFace}
      accentClass="bg-sage-700 text-cream-50"
      phaseTag="Phase 3"
    />
  );
}
