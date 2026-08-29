import { Bell, Search } from 'lucide-react';
import { mockUser } from '@/data/mock-user';

function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-cl-bg/95 backdrop-blur-md border-b border-cl-border shrink-0">
      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-cl-text-muted" />
        <input
          type="search"
          placeholder="Search activities, insights..."
          className="w-full pl-9 pr-4 py-2 text-xs bg-cl-surface border border-cl-border rounded-[2px] text-cl-text placeholder:text-cl-text-muted focus:outline-none focus:border-cl-text transition-colors"
          aria-label="Search"
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 ml-4">
        {/* Notifications */}
        <button
          className="relative flex items-center justify-center size-9 rounded-[2px] border border-cl-border bg-cl-surface hover:bg-cl-bg-alt transition-colors text-cl-text-secondary hover:text-cl-text cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-[1px] bg-cl-accent" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-[2px] border border-cl-accent/20 bg-cl-accent-soft flex items-center justify-center">
            <span className="text-xs font-bold text-cl-accent">
              {mockUser.fullName.charAt(0)}
            </span>
          </div>
          <div className="hidden lg:flex flex-col">
            <span className="text-xs font-bold text-cl-text leading-tight">{mockUser.fullName}</span>
            <span className="text-[10px] font-medium text-cl-text-muted">{mockUser.location}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export { Topbar };
