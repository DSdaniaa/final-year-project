import { MessageCircle } from 'lucide-react';
import ModulePlaceholder from '@/components/layout/ModulePlaceholder';

export const metadata = { title: 'Skincare Assistant · SkinVision' };

export default function ChatPage() {
  return (
    <ModulePlaceholder
      kicker="Module 5"
      title="Skincare Assistant"
      description="A focused chatbot for skincare questions only — anything off-topic or already covered by another tab is politely redirected."
      icon={MessageCircle}
      accentClass="bg-ink-900 text-cream-50"
      phaseTag="Phase 6"
    />
  );
}
