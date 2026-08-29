import { Outlet } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full bg-cl-bg flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-[420px] flex flex-col items-center gap-6">
        {/* CarbonLens Logo */}
        <div className="flex items-center gap-2.5">
          <div className="bg-cl-accent/10 p-2 rounded-[2px] border border-cl-accent/20">
            <Leaf className="size-5 text-cl-accent" />
          </div>
          <span className="text-xl font-bold tracking-tight text-cl-text">CarbonLens</span>
        </div>

        {/* Auth Box */}
        <div className="w-full bg-cl-surface border border-cl-border rounded-[2px] p-8 sm:p-10 shadow-xs">
          <Outlet />
        </div>
        
        {/* Consent Disclaimer */}
        <p className="text-center text-xs text-cl-text-muted leading-relaxed max-w-sm px-2">
          By proceeding, you acknowledge that CarbonLens is a consent-driven environmental intelligence platform.
        </p>
      </div>
    </div>
  );
}
