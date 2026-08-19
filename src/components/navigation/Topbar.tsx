import { Bell, Search } from 'lucide-react';
import { mockUser } from '@/data/mock-user';

function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-cl-bg/80 backdrop-blur-xl border-b border-cl-border-subtle">
      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-cl-text-muted" />
        <input
          type="search"
          placeholder="Search activities, insights..."
          className="w-full pl-11 pr-4 py-2 text-sm bg-cl-surface border border-cl-border rounded-lg text-cl-text placeholder:text-cl-text-muted focus:outline-none focus:border-cl-accent transition-colors"
          aria-label="Search"
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4 ml-4">
        {/* Notifications */}
        <button
          className="relative flex items-center justify-center size-10 rounded-lg hover:bg-cl-surface-hover transition-colors text-cl-text-secondary hover:text-cl-text cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="size-[18px]" />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-cl-accent" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-full bg-cl-accent-soft flex items-center justify-center">
            <span className="text-sm font-semibold text-cl-accent">
              {mockUser.fullName.charAt(0)}
            </span>
          </div>
          <div className="hidden lg:flex flex-col">
            <span className="text-sm font-medium text-cl-text">{mockUser.fullName}</span>
            <span className="text-xs text-cl-text-muted">{mockUser.location}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export { Topbar };
