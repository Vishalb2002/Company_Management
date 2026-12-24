import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu, PanelLeft, UserCircle2 } from 'lucide-react';
import { appConfig } from '@/app/config/app.config';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useToast } from '@/app/providers/AppProviders';

interface DashboardHeaderProps {
  pageTitle: string;
  sectionSubtitle?: string;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function DashboardHeader({
  pageTitle,
  sectionSubtitle,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
}: DashboardHeaderProps) {
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();
  const { pushToast } = useToast();

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await logoutMutation.mutateAsync();
      pushToast('info', 'Signed out of workspace.');
    } catch {
      pushToast('error', 'Unable to complete logout.');
    }
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        {/* Desktop sidebar toggle */}
        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          aria-label="Toggle sidebar"
          className="hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:inline-flex"
        >
          <PanelLeft className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <div className="min-w-0 text-left">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Workspace</span>
            <span>/</span>
            <span className="truncate font-medium text-slate-600">{pageTitle}</span>
          </div>
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {sectionSubtitle ?? pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-indigo-700 sm:inline-block">
          {appConfig.apiMode}
        </span>

        {/* Notification icon placeholder */}
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications (Coming soon)"
          onClick={() => pushToast('info', 'No new system notifications.')}
          className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
        >
          <Bell className="h-4.5 w-4.5" aria-hidden="true" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-600" />
        </button>

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left transition hover:bg-slate-50"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="hidden max-w-[160px] md:block">
              <p className="truncate text-xs font-semibold text-slate-900">
                {user?.fullName ?? 'Authenticated User'}
              </p>
              <p className="truncate text-[11px] text-slate-500">{user?.email ?? ''}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            >
              <div className="border-b border-slate-100 px-3 py-2.5 text-left">
                <div className="flex items-center gap-2">
                  <UserCircle2 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user?.fullName ?? 'Authenticated User'}
                  </p>
                </div>
                <p className="mt-0.5 truncate pl-6 text-xs text-slate-500">{user?.email ?? ''}</p>
                {user?.role && (
                  <span className="mt-1.5 ml-6 inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                    {user.role}
                  </span>
                )}
              </div>

              <button
                type="button"
                role="menuitem"
                disabled={logoutMutation.isPending}
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}