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

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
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
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 pb-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <div className="flex items-center gap-3 mb-1">
          <User className="size-6 text-cl-accent" />
          <h1 className="text-2xl font-bold text-cl-text">Profile</h1>
        </div>
        <p className="text-sm text-cl-text-secondary">
          Manage your account and personal information
        </p>
      </motion.div>

      {/* Profile Card */}
      <motion.div variants={item}>
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Avatar */}
              <div className="relative group">
                <div className="size-24 rounded-full bg-gradient-to-br from-cl-accent to-cl-accent-hover flex items-center justify-center shadow-glow">
                  <span className="text-3xl font-bold text-cl-text-inverse">
                    {user.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                </div>
                <button className="absolute bottom-0 right-0 size-8 rounded-full bg-cl-surface-elevated border border-cl-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Edit2 className="size-3.5 text-cl-text-secondary" />
                </button>
              </div>

              {/* Name & Info */}
              <div className="flex flex-col items-center sm:items-start gap-2">
                <h2 className="text-xl font-bold text-cl-text">{user.fullName}</h2>
                <div className="flex items-center gap-2">
                  <Badge variant="accent">
                    <Activity className="size-3" />
                    {user.role.replace('_', ' ')}
                  </Badge>
                  {user.onboardingComplete && (
                    <Badge variant="success">Verified</Badge>
                  )}
                </div>
                <span className="text-xs text-cl-text-muted flex items-center gap-1">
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
        <Card>
          <CardContent className="p-6">
            <h3 className="text-sm font-semibold text-cl-text-secondary uppercase tracking-wider mb-4">
              Account Details
            </h3>
            <div className="flex flex-col gap-0">
              {infoPairs.map((info, idx) => {
                const Icon = info.icon;
                return (
                  <div key={info.label}>
                    <div className="flex items-center justify-between py-3.5">
                      <div className="flex items-center gap-3">
                        <Icon className="size-4 text-cl-text-muted" />
                        <span className="text-sm text-cl-text-secondary">{info.label}</span>
                      </div>
                      <span className="text-sm font-medium text-cl-text">{info.value}</span>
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
        <Card>
          <CardContent className="p-6">
            <h3 className="text-sm font-semibold text-cl-text-secondary uppercase tracking-wider mb-4">
              Preferences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Notifications', value: user.preferences.notifications },
                { label: 'Weekly Report', value: user.preferences.weeklyReport },
                { label: 'Public Profile', value: user.preferences.publicProfile },
              ].map((pref) => (
                <div
                  key={pref.label}
                  className="flex items-center justify-between py-2.5 px-4 rounded-lg bg-cl-bg"
                >
                  <span className="text-sm text-cl-text-secondary">{pref.label}</span>
                  <Badge variant={pref.value ? 'success' : 'default'}>
                    {pref.value ? 'On' : 'Off'}
                  </Badge>
                </div>
              ))}
              <div className="flex items-center justify-between py-2.5 px-4 rounded-lg bg-cl-bg">
                <span className="text-sm text-cl-text-secondary">Measurement Unit</span>
                <Badge variant="outline">{user.preferences.measurementUnit}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export { ProfilePage };
