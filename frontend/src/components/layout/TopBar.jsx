import Link from 'next/link';
import { Leaf } from 'lucide-react';
import LogoutButton from '@/components/auth/LogoutButton';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-cream-300/50 bg-cream-200/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-6 md:py-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-pill bg-sage-700 text-cream-50">
            <Leaf size={18} strokeWidth={1.5} />
          </div>
          <span className="font-serif text-lg text-ink-700 md:text-xl">
            SkinVision
          </span>
        </Link>

        <LogoutButton />
      </div>
    </header>
  );
}
