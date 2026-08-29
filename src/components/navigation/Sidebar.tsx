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
        'sticky top-0 h-screen',
        'flex flex-col bg-cl-surface border-r border-cl-border',
        'transition-all duration-300 ease-out',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Logo Header — height 64px (h-16) perfectly aligned with Topbar */}
      <div className={cn(
        'flex items-center h-16 border-b border-cl-border px-6 shrink-0',
        collapsed ? 'justify-center px-2' : 'gap-3'
      )}>
        <Logo size="sm" showText={!collapsed} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-5 px-3" aria-label="Main navigation">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="mb-5">
            {!collapsed && (
              <span className="px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-cl-text-muted">
                {group}
              </span>
            )}
            <ul className="mt-2 flex flex-col gap-0.5">
              {items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={cn(
                        'relative flex items-center gap-3 transition-colors rounded-[2px]',
                        collapsed ? 'justify-center py-2.5 px-2' : 'px-3 py-2.5',
                        isActive
                          ? 'text-cl-accent font-semibold bg-cl-accent/5'
                          : 'text-cl-text-secondary hover:text-cl-text hover:bg-cl-bg-alt'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-active"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-[2px] bg-cl-accent"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                      <item.icon className="size-[18px] shrink-0" />
                      {!collapsed && (
                        <span className="text-xs font-semibold truncate">{item.label}</span>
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
          'flex items-center justify-center h-14 border-t border-cl-border shrink-0',
          'text-cl-text-muted hover:text-cl-text hover:bg-cl-bg-alt transition-colors cursor-pointer'
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
      </button>
    </aside>
  );
}

export { Sidebar };
