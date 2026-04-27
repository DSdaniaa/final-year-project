import Link from 'next/link';
import { Leaf } from 'lucide-react';

/**
 * Shared layout for /login and /signup. Provides the sage-cream
 * editorial framing and a back link to the landing page.
 */
export default function AuthLayout({ children }) {
  return (
    <main className="relative min-h-dvh bg-cream-200">
      {/* Decorative background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blush-200/50 blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-sage-200/60 blur-3xl" />
      </div>

      {/* Top brand bar */}
      <header className="relative z-10 mx-auto flex max-w-2xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-pill bg-sage-700 text-cream-50">
            <Leaf size={18} strokeWidth={1.5} />
          </div>
          <span className="font-serif text-xl text-ink-700">SkinVision</span>
        </Link>
      </header>

      {/* Auth card slot */}
      <section className="relative z-10 mx-auto flex max-w-md flex-col items-center px-6 pb-16 pt-4">
        {children}
      </section>
    </main>
  );
}
