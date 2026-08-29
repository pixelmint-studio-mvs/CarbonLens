import { motion } from 'framer-motion';
import {
  User,
  MapPin,
  Calendar,
  Users as UsersIcon,
  Mail,
  Shield,
  Activity,
  Edit2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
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

function ProfilePage() {
  const user = mockUser;

  const joinedDate = new Date(user.joinedDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const infoPairs = [
    { icon: Mail, label: 'Email', value: user.email },
    { icon: MapPin, label: 'Location', value: user.location },
    { icon: UsersIcon, label: 'Household', value: `${user.householdSize} members` },
    { icon: Calendar, label: 'Joined', value: joinedDate },
    { icon: Shield, label: 'Role', value: user.role.replace('_', ' ') },
  ];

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
          title="Account Profile"
          description="Manage your identity attributes, preferences, and personal information"
        />

        {/* Profile Card */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Avatar */}
                <div className="relative group">
                  <div className="size-20 rounded-[2px] bg-cl-accent text-white flex items-center justify-center font-bold text-2xl shadow-xs">
                    {user.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <button className="absolute bottom-0 right-0 size-6 rounded-[2px] bg-cl-surface border border-cl-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Edit2 className="size-3 text-cl-text-secondary" />
                  </button>
                </div>

                {/* Name & Info */}
                <div className="flex flex-col items-center sm:items-start gap-1.5">
                  <h2 className="text-lg font-bold text-cl-text">{user.fullName}</h2>
                  <div className="flex items-center gap-2">
                    <Badge variant="accent" className="text-[10px]">
                      <Activity className="size-3" />
                      {user.role.replace('_', ' ')}
                    </Badge>
                    {user.onboardingComplete && (
                      <Badge variant="success" className="text-[10px]">Verified</Badge>
                    )}
                  </div>
                  <span className="text-xs text-cl-text-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="size-3" />
                    {user.location}
                  </span>
                </div>

                <div className="sm:ml-auto">
                  <Button variant="secondary" size="sm" icon={<Edit2 className="size-3.5" />}>
                    Edit Profile
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Details */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold text-cl-text-muted uppercase tracking-wider mb-3">
                Account Details
              </h3>
              <div className="flex flex-col gap-0">
                {infoPairs.map((info, idx) => {
                  const Icon = info.icon;
                  return (
                    <div key={info.label}>
                      <div className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-2.5">
                          <Icon className="size-4 text-cl-text-muted" />
                          <span className="text-xs text-cl-text-secondary font-medium">{info.label}</span>
                        </div>
                        <span className="text-xs font-semibold text-cl-text">{info.value}</span>
                      </div>
                      {idx < infoPairs.length - 1 && <Separator />}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Preferences */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-6">
              <h3 className="text-xs font-bold text-cl-text-muted uppercase tracking-wider mb-3">
                Preferences
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: 'Notifications', value: user.preferences.notifications },
                  { label: 'Weekly Report', value: user.preferences.weeklyReport },
                  { label: 'Public Profile', value: user.preferences.publicProfile },
                ].map((pref) => (
                  <div
                    key={pref.label}
                    className="flex items-center justify-between py-2.5 px-4 rounded-[2px] bg-cl-bg-alt border border-cl-border"
                  >
                    <span className="text-xs font-medium text-cl-text-secondary">{pref.label}</span>
                    <Badge variant={pref.value ? 'success' : 'default'} className="text-[10px]">
                      {pref.value ? 'On' : 'Off'}
                    </Badge>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2.5 px-4 rounded-[2px] bg-cl-bg-alt border border-cl-border">
                  <span className="text-xs font-medium text-cl-text-secondary">Measurement Unit</span>
                  <Badge variant="outline" className="text-[10px]">{user.preferences.measurementUnit}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </PageContainer>
  );
}

export { ProfilePage };
