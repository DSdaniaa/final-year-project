import TopBar from '@/components/layout/TopBar';
import BottomNav from '@/components/layout/BottomNav';
import SideRail from '@/components/layout/SideRail';

/**
 * Dashboard shell — wraps every /dashboard/* route.
 *   • Mobile  → TopBar at top, floating BottomNav at bottom.
 *   • Desktop → TopBar at top, vertical SideRail on the left.
 *
 * Bottom padding leaves room for the floating nav on phones.
 */
export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-dvh bg-cream-200">
      <TopBar />

      <div className="mx-auto max-w-5xl px-4 pb-28 pt-4 md:grid md:grid-cols-[200px_1fr] md:gap-8 md:px-6 md:pb-12 md:pt-6">
        <SideRail />
        <main className="min-w-0">{children}</main>
      </div>

      <BottomNav />
    </div>
  );
}
