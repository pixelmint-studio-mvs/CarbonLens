import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  FileText,
  Globe,
  Ruler,
  Moon,
  Shield,
  Trash2,
  LogOut,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import { mockUser } from '@/data/mock-user';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
}

function Toggle({ checked, onChange }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-10 items-center rounded-[2px] border transition-colors cursor-pointer ${
        checked ? 'bg-cl-text border-cl-text' : 'bg-cl-bg-alt border-cl-border'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-[1px] transition-transform ${
          checked ? 'translate-x-5 bg-cl-surface' : 'translate-x-0.5 bg-cl-text-muted'
        }`}
      />
    </button>
  );
}

function SettingsPage() {
  const [prefs, setPrefs] = useState({
    notifications: mockUser.preferences.notifications,
    weeklyReport: mockUser.preferences.weeklyReport,
    publicProfile: mockUser.preferences.publicProfile,
    measurementUnit: mockUser.preferences.measurementUnit,
    darkMode: true,
  });

  const updatePref = (key: keyof typeof prefs, value: boolean | string) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <PageContainer>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6 md:gap-8"
      >
        {/* Header */}
        <PageHeader
          title="System Settings"
          description="Customize your CarbonLens experience, notification parameters, and privacy preferences"
        />

        {/* Notifications */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold text-cl-text-muted uppercase tracking-wider mb-3">
                Notifications
              </h3>
              <div className="flex flex-col gap-0">
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <Bell className="size-4 text-cl-text-muted" />
                    <div>
                      <span className="text-sm font-semibold text-cl-text">Push Notifications</span>
                      <p className="text-xs text-cl-text-muted">Get notified about insights and goals</p>
                    </div>
                  </div>
                  <Toggle
                    checked={prefs.notifications}
                    onChange={(v) => updatePref('notifications', v)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <FileText className="size-4 text-cl-text-muted" />
                    <div>
                      <span className="text-sm font-semibold text-cl-text">Weekly Report</span>
                      <p className="text-xs text-cl-text-muted">Receive a weekly carbon summary email</p>
                    </div>
                  </div>
                  <Toggle
                    checked={prefs.weeklyReport}
                    onChange={(v) => updatePref('weeklyReport', v)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Display */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold text-cl-text-muted uppercase tracking-wider mb-3">
                Display
              </h3>
              <div className="flex flex-col gap-0">
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <Moon className="size-4 text-cl-text-muted" />
                    <div>
                      <span className="text-sm font-semibold text-cl-text">Dark Mode</span>
                      <p className="text-xs text-cl-text-muted">Use dark theme throughout the app</p>
                    </div>
                  </div>
                  <Toggle
                    checked={prefs.darkMode}
                    onChange={(v) => updatePref('darkMode', v)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <Ruler className="size-4 text-cl-text-muted" />
                    <div>
                      <span className="text-sm font-semibold text-cl-text">Measurement Unit</span>
                      <p className="text-xs text-cl-text-muted">Choose metric or imperial units</p>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {(['metric', 'imperial'] as const).map((unit) => (
                      <button
                        key={unit}
                        onClick={() => updatePref('measurementUnit', unit)}
                        className={`shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                          prefs.measurementUnit === unit
                            ? 'bg-cl-text text-cl-surface shadow-xs'
                            : 'bg-cl-surface border border-cl-border text-cl-text-secondary hover:bg-cl-bg-alt'
                        }`}
                      >
                        {unit.charAt(0).toUpperCase() + unit.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Privacy */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold text-cl-text-muted uppercase tracking-wider mb-3">
                Privacy
              </h3>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Globe className="size-4 text-cl-text-muted" />
                  <div>
                    <span className="text-sm font-semibold text-cl-text">Public Profile</span>
                    <p className="text-xs text-cl-text-muted">Allow others to see your profile on the leaderboard</p>
                  </div>
                </div>
                <Toggle
                  checked={prefs.publicProfile}
                  onChange={(v) => updatePref('publicProfile', v)}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Danger Zone */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-danger/30 shadow-xs">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold text-cl-danger uppercase tracking-wider mb-3">
                Danger Zone
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Shield className="size-4 text-cl-danger" />
                  <div>
                    <span className="text-sm font-semibold text-cl-text">Account Actions</span>
                    <p className="text-xs text-cl-text-muted">These actions are irreversible</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" icon={<LogOut className="size-3.5" />}>
                    Log Out
                  </Button>
                  <Button variant="danger" size="sm" icon={<Trash2 className="size-3.5" />}>
                    Delete Account
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </PageContainer>
  );
}

export { SettingsPage };
