'use client';

import { Button } from '@/src/components/ui/button';
import { Menu, Bell, User, LogOut } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { LanguageSwitcher } from '@/src/components/LanguageSwitcher';
import { useAuth } from '@/src/hooks/use-auth';
import { getLocalizedLoginPath } from '@/src/lib/navigation';

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace(getLocalizedLoginPath(pathname));
  };

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6">
      <Button
        variant="ghost"
        size="icon"
        onClick={onMenuClick}
        className="lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <LanguageSwitcher />

        <Button variant="ghost" size="icon">
          <Bell className="h-5 w-5" />
        </Button>

        <Button variant="ghost" size="icon" title={user?.email}>
          <User className="h-5 w-5" />
        </Button>

        <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
