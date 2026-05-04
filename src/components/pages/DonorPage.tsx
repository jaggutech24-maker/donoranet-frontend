import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  Heart, Zap, MapPin, Clock, Shield, Star,
  CheckCircle, AlertCircle, Activity
} from 'lucide-react';
import { GlassCard, StatCard, SectionHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { ReliabilityBadge, StatusBadge, BloodTypeBadge, GamificationBadge } from '../ui/Badge';
import { MOCK_DONORS, MOCK_LEADERBOARD } from '../../data/mockData';
import { Page } from '../../store/appStore';

interface DonorPageProps {
  onNavigate: (page: Page) => void;
}

const DONOR = MOCK_DONORS[0]; // Marcus Reeves as logged-in donor

const DONATION_HISTORY = [
  { id: 1, hospital: 'Manhattan General', date: '2024-11-10', bloodType: 'O-', status: 'COMPLETED', points: 250, note: 'Emergency surgery' },
  { id: 2, hospital: 'St. Luke\'s Medical', date: '2024-09-22', bloodType: 'O-', status: 'COMPLETED', points: 250, note: 'Trauma patient' },
  { id: 3, hospital: 'Bellevue Hospital', date: '2024-07-15', bloodType: 'O-', status: 'COMPLETED', points: 200, note: 'Scheduled donation' },
  { id: 4, hospital: 'NYU Langone', date: '2024-05-03', bloodType: 'O-', status: 'CANCELLED', points: -50, note: 'Personal emergency' },
];

const UPCOMING_SCHEDULE = [
  { date: '2025-01-15', hospital: 'Manhattan General', type: 'Emergency On-Call', status: 'CONFIRMED' },
  { date: '2025-01-20', hospital: 'St. Luke\'s', type: 'Scheduled Donation', status: 'PENDING' },
];

export function DonorPage({ onNavigate }: DonorPageProps) {
  const [isAvailable, setIsAvailable] = useState(DONOR.status === 'AVAILABLE');
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'leaderboard' | 'badges'>('overview');

  const nextDonationEligible = DONOR.lastDonationDate
    ? new Date(DONOR.lastDonationDate.getTime() + 56 * 24 * 60 * 60 * 1000)
    : new Date();
  const isEligible = nextDonationEligible <= new Date();
  const daysUntilEligible = Math.max(0, Math.ceil((nextDonationEligible.getTime() - Date.now()) / (24 * 60 * 60 * 1000)));

  return (
    <div className="min-h-screen bg-[#0B0B0F] p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-xl mx-auto">
        {/* Donor Hero Card */}
        <motion.div
          className="relative p-6 rounded-3xl bg-gradient-to-br from-red-950/40 via-[#14141A] to-[#14141A] border border-red-800/30 mb-6 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="absolute inset-0 bg-gradient-radial opacity-20" style={{ background: 'radial-gradient(ellipse at top left, rgba(139,0,0,0.5) 0%, transparent 60%)' }} />
          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600/50 to-red-900/30 border border-red-500/40 flex items-center justify-center text-2xl">
                    🩸
                  </div>
                  {DONOR.isVerified && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[#14141A] flex items-center justify-center">
                      <Shield className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-2xl font-black text-white">{DONOR.name}</h1>
                    <BloodTypeBadge bloodType={DONOR.bloodType} size="md" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <StatusBadge status={isAvailable ? 'AVAILABLE' : 'OFFLINE'} />
                    <ReliabilityBadge level={DONOR.reliability.level} score={DONOR.reliability.score} />
                    {DONOR.isVerified && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                        <Shield className="w-3 h-3" /> Verified Donor
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span><MapPin className="w-3.5 h-3.5 inline mr-1" />{DONOR.location.city}</span>
                    <span><Heart className="w-3.5 h-3.5 inline mr-1 text-red-500" />{DONOR.reliability.totalDonations} donations</span>
                    <span><Star className="w-3.5 h-3.5 inline mr-1 text-amber-400" />{DONOR.points.toLocaleString()} pts</span>
                  </div>
                </div>
              </div>

              {/* Availability Toggle */}
              <div className="flex flex-col items-end gap-3">
                <div
                  className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                    isAvailable
                      ? 'bg-emerald-900/20 border-emerald-500/40'
                      : 'bg-white/5 border-white/10'
                  }`}
                  onClick={() => setIsAvailable(!isAvailable)}
                >
                  <span className="text-sm font-semibold text-gray-300">Availability</span>
                  <div className={`relative w-12 h-6 rounded-full transition-colors ${isAvailable ? 'bg-emerald-500' : 'bg-gray-700'}`}>
                    <motion.div
                      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                      animate={{ left: isAvailable ? '28px' : '4px' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    />
                  </div>
                </div>
                <Button variant="danger" size="sm" onClick={() => onNavigate('emergency')} icon={<Zap className="w-3.5 h-3.5" />}>
                  Emergency Alert
                </Button>
              </div>
            </div>

            {/* Badges Row */}
            {DONOR.badges.length > 0 && (
              <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                {DONOR.badges.map(b => (
                  <GamificationBadge key={b.id} name={b.name} icon={b.icon} rarity={b.rarity} size="md" />
                ))}
                <div className="ml-2 flex items-center text-gray-500 text-xs">+{Math.max(0, DONOR.badges.length - 3)} more</div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <StatCard label="Reliability Score" value={`${DONOR.reliability.score}%`} icon={<Shield className="w-5 h-5" />} color="emerald" delay={0} />
          <StatCard label="Response Rate" value={`${DONOR.reliability.responseRate}%`} icon={<Clock className="w-5 h-5" />} color="blue" delay={0.05} />
          <StatCard label="Total Donations" value={DONOR.reliability.totalDonations} icon={<Heart className="w-5 h-5" />} color="red" delay={0.1} />
          <StatCard label="Avg Response" value={`${DONOR.reliability.avgResponseTime}m`} icon={<Zap className="w-5 h-5" />} color="amber" delay={0.15} />
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-white/10 mb-6">
          {(['overview', 'history', 'badges', 'leaderboard'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-semibold capitalize transition-colors border-b-2 ${
                activeTab === tab ? 'text-red-400 border-red-500' : 'text-gray-500 border-transparent hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Reliability Breakdown */}
            <GlassCard className="p-5">
              <SectionHeader title="Reliability Score Breakdown" subtitle={`Score: ${DONOR.reliability.score}/100`} />
              <div className="space-y-4">
                {[
                  { label: 'Response Rate', value: DONOR.reliability.responseRate, color: 'bg-emerald-500', desc: 'How often you accept requests' },
                  { label: 'Completion Rate', value: DONOR.reliability.completionRate, color: 'bg-blue-500', desc: 'Acceptance → actual completion' },
                  { label: 'Speed Score', value: 100 - (DONOR.reliability.avgResponseTime * 3), color: 'bg-purple-500', desc: 'Based on average response time' },
                  { label: 'Activity Level', value: 88, color: 'bg-amber-500', desc: 'Regular availability & engagement' },
                ].map(({ label, value, color, desc }) => (
                  <div key={label}>
                    <div className="flex justify-between mb-1.5">
                      <div>
                        <div className="text-white text-sm font-medium">{label}</div>
                        <div className="text-gray-600 text-xs">{desc}</div>
                      </div>
                      <span className="text-white font-bold text-sm">{Math.round(Math.max(0, Math.min(100, value)))}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Eligibility & Next Donation */}
            <GlassCard className="p-5">
              <SectionHeader title="Donation Eligibility" />
              <div className={`p-4 rounded-2xl mb-4 ${isEligible ? 'bg-emerald-900/20 border border-emerald-500/30' : 'bg-amber-900/20 border border-amber-500/30'}`}>
                <div className="flex items-center gap-3">
                  {isEligible
                    ? <CheckCircle className="w-6 h-6 text-emerald-400" />
                    : <AlertCircle className="w-6 h-6 text-amber-400" />
                  }
                  <div>
                    <div className={`font-bold text-sm ${isEligible ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isEligible ? 'Eligible to Donate' : `${daysUntilEligible} days until eligible`}
                    </div>
                    <div className="text-gray-400 text-xs">
                      {isEligible
                        ? 'You can donate blood now'
                        : `Next eligible: ${nextDonationEligible.toLocaleDateString()}`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-white/5 rounded-xl p-3 text-center">
                  <div className="text-white font-black text-xl">{DONOR.reliability.totalDonations}</div>
                  <div className="text-gray-500 text-xs">Total Donations</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 text-center">
                  <div className="text-amber-400 font-black text-xl">{DONOR.points.toLocaleString()}</div>
                  <div className="text-gray-500 text-xs">Total Points</div>
                </div>
              </div>

              <div className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Last donated: {DONOR.lastDonationDate?.toLocaleDateString()}
              </div>
            </GlassCard>

            {/* Upcoming Schedule */}
            <GlassCard className="p-5">
              <SectionHeader title="Upcoming Schedule" />
              <div className="space-y-3">
                {UPCOMING_SCHEDULE.map((s, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/4 border border-white/8"
                    whileHover={{ x: 2 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                        <Activity className="w-4 h-4 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-white text-sm font-semibold">{s.hospital}</div>
                        <div className="text-gray-500 text-xs">{s.type} · {s.date}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      s.status === 'CONFIRMED' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                    }`}>{s.status}</span>
                  </motion.div>
                ))}
              </div>
            </GlassCard>

            {/* Emergency Notifications Settings */}
            <GlassCard className="p-5">
              <SectionHeader title="Notification Settings" />
              <div className="space-y-3">
                {[
                  { label: 'Emergency Alerts', desc: 'Critical blood requests nearby', enabled: true },
                  { label: 'Match Notifications', desc: 'When you\'re matched to a request', enabled: true },
                  { label: 'Radius: 10km', desc: 'Emergency alerts in this range', enabled: true },
                  { label: 'After Hours', desc: '10 PM - 6 AM notifications', enabled: false },
                ].map(({ label, desc, enabled }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-white/5">
                    <div>
                      <div className="text-white text-sm font-medium">{label}</div>
                      <div className="text-gray-500 text-xs">{desc}</div>
                    </div>
                    <div className={`w-10 h-5.5 rounded-full flex items-center cursor-pointer ${enabled ? 'bg-emerald-500' : 'bg-gray-700'} relative`}>
                      <motion.div
                        className="absolute w-3.5 h-3.5 bg-white rounded-full shadow top-1"
                        animate={{ left: enabled ? '22px' : '4px' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <GlassCard className="p-5">
            <SectionHeader title="Donation History" subtitle={`${DONATION_HISTORY.length} total donations`} />
            <div className="space-y-3">
              {DONATION_HISTORY.map((d, i) => (
                <motion.div
                  key={d.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border ${
                    d.status === 'COMPLETED' ? 'bg-white/4 border-white/8' : 'bg-red-950/20 border-red-800/20'
                  }`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      d.status === 'COMPLETED' ? 'bg-emerald-600/20 border border-emerald-500/30' : 'bg-red-600/20 border border-red-500/30'
                    }`}>
                      {d.status === 'COMPLETED' ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-red-400" />}
                    </div>
                    <div>
                      <div className="text-white font-semibold">{d.hospital}</div>
                      <div className="text-gray-500 text-xs">{d.date} · {d.note}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <BloodTypeBadge bloodType={d.bloodType} size="sm" />
                    <div className={`text-sm font-bold mt-1 ${d.points > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {d.points > 0 ? '+' : ''}{d.points} pts
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* Badges Tab */}
        {activeTab === 'badges' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Lifesaver', icon: '🩸', rarity: 'EPIC' as const, earned: true, desc: 'Saved 10+ lives through donations', earnedAt: '2024-01-15' },
              { name: 'Rapid Responder', icon: '⚡', rarity: 'RARE' as const, earned: true, desc: 'Responded to emergency in under 5 minutes', earnedAt: '2024-03-20' },
              { name: 'Legend', icon: '👑', rarity: 'LEGENDARY' as const, earned: false, desc: 'Complete 30+ successful donations', requirement: '7 more donations' },
              { name: 'Night Guardian', icon: '🌙', rarity: 'RARE' as const, earned: false, desc: 'Donate during midnight emergencies', requirement: 'Respond after midnight' },
              { name: 'Iron Will', icon: '🛡️', rarity: 'EPIC' as const, earned: false, desc: 'Never cancel a commitment', requirement: '5 consecutive completions' },
              { name: 'Century Club', icon: '💯', rarity: 'LEGENDARY' as const, earned: false, desc: 'Reach 100% reliability score', requirement: 'Perfect score' },
            ].map((badge, i) => (
              <motion.div
                key={badge.name}
                className={`p-5 rounded-2xl border ${badge.earned ? 'bg-white/5 border-white/10' : 'bg-white/2 border-white/5 opacity-60'}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: badge.earned ? 1 : 0.6, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-start gap-4">
                  <GamificationBadge name={badge.name} icon={badge.icon} rarity={badge.rarity} size="md" />
                  <div>
                    <div className="text-white font-bold text-sm">{badge.name}</div>
                    <div className={`text-xs font-semibold mb-1 ${
                      badge.rarity === 'LEGENDARY' ? 'text-amber-400' :
                      badge.rarity === 'EPIC' ? 'text-purple-400' :
                      badge.rarity === 'RARE' ? 'text-blue-400' : 'text-gray-400'
                    }`}>{badge.rarity}</div>
                    <div className="text-gray-400 text-xs">{badge.desc}</div>
                    {badge.earned && badge.earnedAt && (
                      <div className="text-emerald-400 text-xs mt-1">✓ Earned {badge.earnedAt}</div>
                    )}
                    {!badge.earned && badge.requirement && (
                      <div className="text-gray-600 text-xs mt-1">🔒 {badge.requirement}</div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <GlassCard className="p-5">
            <SectionHeader title="Monthly Leaderboard" subtitle="Top donors by impact score" />
            <div className="space-y-3">
              {MOCK_LEADERBOARD.map(({ rank, donor, monthlyDonations, impactScore }) => (
                <motion.div
                  key={donor.id}
                  className={`flex items-center gap-4 p-4 rounded-2xl border ${
                    rank === 1 ? 'bg-amber-950/20 border-amber-500/30' :
                    rank === 2 ? 'bg-gray-800/30 border-gray-500/20' :
                    rank === 3 ? 'bg-orange-950/20 border-orange-700/20' :
                    'bg-white/4 border-white/8'
                  }`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: rank * 0.07 }}
                  whileHover={{ x: 2 }}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-lg flex-shrink-0 ${
                    rank === 1 ? 'text-amber-400' : rank === 2 ? 'text-gray-300' : rank === 3 ? 'text-orange-400' : 'text-gray-500'
                  }`}>
                    {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold truncate">{donor.name}</span>
                      {donor.isVerified && <Shield className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <BloodTypeBadge bloodType={donor.bloodType} size="sm" />
                      <ReliabilityBadge level={donor.reliability.level} score={donor.reliability.score} />
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-white font-black text-lg">{impactScore.toLocaleString()}</div>
                    <div className="text-gray-500 text-xs">{monthlyDonations} this month</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
