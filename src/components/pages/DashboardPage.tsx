import { motion } from 'framer-motion';
import { Heart, Zap, Clock, Users, TrendingUp, AlertCircle, CheckCircle, Activity, MapPin } from 'lucide-react';
import { GlassCard, StatCard, SectionHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { ReliabilityBadge, StatusBadge, BloodTypeBadge } from '../ui/Badge';
import { LiveIndicator, PulsingDot } from '../ui/LiveIndicator';
import { MapView } from '../ui/MapView';
import { Donor, EmergencyRequest } from '../../types';
import { AnalyticsData } from '../../types';
import { Page } from '../../store/appStore';


interface DashboardProps {
  donors: Donor[];
  analytics: AnalyticsData;
  activeEmergency: EmergencyRequest | null;
  isEmergencyMode: boolean;
  onNavigate: (page: Page) => void;
  onDeclareEmergency: () => void;
}

const RECENT_REQUESTS = [
  { id: 'r1', hospital: 'Manhattan General', bloodType: 'O-', status: 'COMPLETED', time: '12m ago', donor: 'Marcus R.' },
  { id: 'r2', hospital: 'St. Luke\'s Medical', bloodType: 'A+', status: 'IN_TRANSIT', time: '28m ago', donor: 'Priya S.' },
  { id: 'r3', hospital: 'Bellevue Hospital', bloodType: 'B+', status: 'MATCHED', time: '45m ago', donor: 'James O.' },
  { id: 'r4', hospital: 'NYU Langone', bloodType: 'AB-', status: 'PENDING', time: '1h ago', donor: null },
];

const STATUS_STYLE: Record<string, string> = {
  COMPLETED: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  IN_TRANSIT: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  MATCHED: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  PENDING: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
};

export function DashboardPage({ donors, analytics, activeEmergency, isEmergencyMode, onNavigate, onDeclareEmergency }: DashboardProps) {
  const availableDonors = donors.filter(d => d.status === 'AVAILABLE');
  const committedDonors = donors.filter(d => d.status === 'COMMITTED');
  const busyDonors = donors.filter(d => d.status === 'BUSY');

  return (
    <div className="min-h-screen bg-[#0B0B0F] p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black text-white">Command Dashboard</h1>
              <LiveIndicator label="LIVE" color="red" />
            </div>
            <p className="text-gray-500 text-sm">Real-time emergency blood donor coordination</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => onNavigate('map')} icon={<MapPin className="w-4 h-4" />}>
              Live Map
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={onDeclareEmergency}
              icon={<Zap className="w-4 h-4" />}
              pulse={isEmergencyMode}
            >
              Declare Emergency
            </Button>
          </div>
        </div>

        {/* Active Emergency Banner */}
        {activeEmergency && (
          <motion.div
            className="mb-6 p-4 rounded-2xl bg-red-950/40 border border-red-600/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <PulsingDot color="bg-red-500" size={4} />
              </motion.div>
              <div>
                <div className="text-red-400 font-bold text-sm">🚨 ACTIVE EMERGENCY</div>
                <div className="text-white font-semibold">{activeEmergency.hospitalName}</div>
                <div className="text-gray-400 text-sm">
                  Blood Type: <BloodTypeBadge bloodType={activeEmergency.bloodType} size="sm" />
                  {' · '}{activeEmergency.unitsNeeded} units needed
                  {' · '}<span className="text-red-400 uppercase font-bold">{activeEmergency.urgency}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {activeEmergency.primaryDonor && (
                <div className="text-right">
                  <div className="text-gray-400 text-xs">Primary Donor</div>
                  <div className="text-white font-semibold text-sm">{activeEmergency.primaryDonor.name}</div>
                  <div className="text-emerald-400 text-xs">ETA: {activeEmergency.primaryDonor.eta} min</div>
                </div>
              )}
              <Button variant="outline" size="sm" onClick={() => onNavigate('emergency')}>
                View Details
              </Button>
            </div>
          </motion.div>
        )}

        {/* Key Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            label="Lives Saved"
            value={analytics.livesSaved.toLocaleString()}
            icon={<Heart className="w-6 h-6" />}
            color="red"
            subValue="All time"
            delay={0}
          />
          <StatCard
            label="Avg Response Time"
            value={`${analytics.avgResponseTime}m`}
            icon={<Clock className="w-6 h-6" />}
            color="blue"
            subValue="Last 30 days"
            trend="up"
            delay={0.05}
          />
          <StatCard
            label="Success Rate"
            value={`${analytics.successRate}%`}
            icon={<TrendingUp className="w-6 h-6" />}
            color="emerald"
            subValue="This month"
            trend="up"
            delay={0.1}
          />
          <StatCard
            label="Active Requests"
            value={analytics.activeRequests}
            icon={<AlertCircle className="w-6 h-6" />}
            color="amber"
            subValue="Right now"
            delay={0.15}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Map + Donor Status */}
          <div className="lg:col-span-2 space-y-6">
            {/* Map Preview */}
            <GlassCard>
              <div className="p-4 pb-0 flex items-center justify-between">
                <SectionHeader
                  title="Live Donor Map"
                  subtitle={`${availableDonors.length} donors active in your area`}
                />
                <Button variant="ghost" size="sm" onClick={() => onNavigate('map')}>
                  Expand Map
                </Button>
              </div>
              <MapView
                donors={donors}
                searchRadius={10}
                showRoute={!!activeEmergency?.primaryDonor}
                primaryDonorId={activeEmergency?.primaryDonor?.id}
                compact
                className="m-4 mt-2"
              />
            </GlassCard>

            {/* Recent Requests */}
            <GlassCard className="p-5">
              <SectionHeader title="Recent Emergency Requests" subtitle="Last 24 hours" />
              <div className="space-y-3">
                {RECENT_REQUESTS.map((req, i) => (
                  <motion.div
                    key={req.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/4 hover:bg-white/8 border border-white/8 cursor-pointer transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ x: 2 }}
                  >
                    <div className="flex items-center gap-3">
                      <BloodTypeBadge bloodType={req.bloodType} size="sm" />
                      <div>
                        <div className="text-white text-sm font-semibold">{req.hospital}</div>
                        <div className="text-gray-500 text-xs">{req.time} {req.donor ? `· ${req.donor}` : '· No match yet'}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${STATUS_STYLE[req.status]}`}>
                      {req.status.replace('_', ' ')}
                    </span>
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Right: Donor Panel + Quick Actions */}
          <div className="space-y-6">
            {/* Donor Status Overview */}
            <GlassCard className="p-5">
              <SectionHeader title="Donor Status" subtitle={`${analytics.totalDonors.toLocaleString()} registered`} />
              <div className="space-y-3 mb-4">
                {[
                  { label: 'Available', count: availableDonors.length, color: 'bg-emerald-500', icon: <CheckCircle className="w-4 h-4 text-emerald-400" /> },
                  { label: 'Committed', count: committedDonors.length, color: 'bg-blue-500', icon: <Activity className="w-4 h-4 text-blue-400" /> },
                  { label: 'Busy', count: busyDonors.length, color: 'bg-amber-500', icon: <Clock className="w-4 h-4 text-amber-400" /> },
                  { label: 'Offline', count: donors.filter(d => d.status === 'OFFLINE').length, color: 'bg-gray-500', icon: <Users className="w-4 h-4 text-gray-400" /> },
                ].map(({ label, count, color, icon }) => (
                  <div key={label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {icon}
                      <span className="text-gray-300 text-sm">{label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${color}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${(count / donors.length) * 100}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                        />
                      </div>
                      <span className="text-white text-sm font-bold w-5 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Top Available Donors */}
            <GlassCard className="p-5">
              <SectionHeader
                title="Top Matched Donors"
                subtitle="By reliability score"
                action={<Button variant="ghost" size="sm" onClick={() => onNavigate('map')}>See All</Button>}
              />
              <div className="space-y-3">
                {donors
                  .filter(d => d.status === 'AVAILABLE')
                  .sort((a, b) => b.reliability.score - a.reliability.score)
                  .slice(0, 4)
                  .map((donor, i) => (
                    <motion.div
                      key={donor.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/4 hover:bg-white/8 border border-white/8 cursor-pointer transition-colors"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      whileHover={{ x: 2 }}
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600/30 to-red-900/20 border border-red-500/20 flex items-center justify-center text-base flex-shrink-0">
                        🩸
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-semibold truncate">{donor.name}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <BloodTypeBadge bloodType={donor.bloodType} size="sm" />
                          <span className="text-gray-500 text-xs">{donor.distance}km · {donor.eta}min</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <ReliabilityBadge level={donor.reliability.level} score={donor.reliability.score} />
                        <StatusBadge status={donor.status} />
                      </div>
                    </motion.div>
                  ))}
              </div>
            </GlassCard>

            {/* Quick Actions */}
            <GlassCard className="p-5">
              <SectionHeader title="Quick Actions" />
              <div className="space-y-2">
                <Button variant="danger" size="md" fullWidth onClick={onDeclareEmergency} icon={<Zap className="w-4 h-4" />}>
                  Declare Emergency
                </Button>
                <Button variant="ghost" size="md" fullWidth onClick={() => onNavigate('map')} icon={<MapPin className="w-4 h-4" />}>
                  View Live Map
                </Button>
                <Button variant="ghost" size="md" fullWidth onClick={() => onNavigate('hospital')} icon={<Activity className="w-4 h-4" />}>
                  Hospital Portal
                </Button>
                <Button variant="ghost" size="md" fullWidth onClick={() => onNavigate('admin')} icon={<TrendingUp className="w-4 h-4" />}>
                  Analytics Dashboard
                </Button>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
