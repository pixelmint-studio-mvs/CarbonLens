import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/shared/Logo';
import { SIDEBAR_NAV } from '@/config/routes';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSidebar } from '@/App';

function Sidebar() {
  const { collapsed, setCollapsed } = useSidebar();
  const location = useLocation();

  // Group nav items
  const groups = SIDEBAR_NAV.reduce<Record<string, typeof SIDEBAR_NAV>>((acc, item) => {
    const group = item.group || 'OTHER';
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 bottom-0 z-40',
        'flex flex-col bg-cl-surface border-r border-cl-border',
        'transition-all duration-300 ease-out',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b border-cl-border-subtle',
        collapsed ? 'justify-center' : 'gap-3'
      )}>
        <Logo size="sm" showText={!collapsed} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="Main navigation">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="mb-4">
            {!collapsed && (
              <span className="px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-cl-text-muted">
                {group}
              </span>
            )}
            <ul className="mt-1.5 flex flex-col gap-0.5">
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={cn(
                        'relative flex items-center gap-3 rounded-lg transition-all duration-200',
                        collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
                        isActive
                          ? 'bg-cl-accent-soft text-cl-accent'
                          : 'text-cl-text-secondary hover:text-cl-text hover:bg-cl-surface-hover'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-active"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-cl-accent"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                      <item.icon className="size-[18px] shrink-0" />
                      {!collapsed && (
                        <span className="text-sm font-medium truncate">{item.label}</span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          'flex items-center justify-center h-12 border-t border-cl-border-subtle',
          'text-cl-text-muted hover:text-cl-text transition-colors cursor-pointer'
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
      </button>
    </aside>
  );
}

export { Sidebar };
