'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
    router.push('/');
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleLogout}>
      <LogOut size={16} strokeWidth={1.5} />
      Sign out
    </Button>
  );
}
