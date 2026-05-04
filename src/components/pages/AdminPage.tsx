import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  TrendingUp, Users, Heart, Clock, Activity, Shield,
  Zap, CheckCircle, AlertCircle, BarChart3,
} from 'lucide-react';
import { GlassCard, SectionHeader } from '../ui/Card';
import { LiveIndicator, PulsingDot } from '../ui/LiveIndicator';
import { ReliabilityBadge, BloodTypeBadge } from '../ui/Badge';
import { AnalyticsData, Donor } from '../../types';
import { Page } from '../../store/appStore';
import {
  WEEKLY_RESPONSE_TREND,
  BLOOD_TYPE_DEMAND,
  HOURLY_ACTIVITY,
  MONTHLY_LIVES_SAVED,
  TOP_HOSPITALS,
  RELIABILITY_DISTRIBUTION,
  MOCK_LEADERBOARD,
} from '../../data/mockData';

interface AdminPageProps {
  analytics: AnalyticsData;
  donors: Donor[];
  onNavigate: (page: Page) => void;
}

// ─── Custom Tooltip ────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label, unit = '' }: {
  active?: boolean; payload?: Array<{ value: number; name: string; color: string }>;
  label?: string; unit?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#14141A]/95 border border-white/10 rounded-xl px-3 py-2 backdrop-blur-sm shadow-xl">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-bold" style={{ color: p.color }}>
          {p.value}{unit} <span className="text-gray-400 font-normal text-xs">{p.name}</span>
        </p>
      ))}
    </div>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({
  icon: Icon, label, value, sub, color, delay = 0,
}: {
  icon: React.ElementType; label: string; value: string | number;
  sub?: string; color: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -3, transition: { duration: 0.15 } }}
      className="relative overflow-hidden rounded-2xl border border-white/8 bg-white/4 backdrop-blur-sm p-5"
    >
      {/* Subtle gradient glow */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-20"
        style={{ background: color }}
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}22`, border: `1px solid ${color}40` }}
          >
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
          <span className="text-xs text-gray-500 font-medium">{label}</span>
        </div>
        <p className="text-3xl font-black text-white tracking-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Section Fade Wrapper ──────────────────────────────────────────────────────
function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function AdminPage({ analytics, donors, onNavigate }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'donors' | 'hospitals' | 'blood'>('overview');

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
    { id: 'donors' as const, label: 'Donors', icon: Users },
    { id: 'hospitals' as const, label: 'Hospitals', icon: Shield },
    { id: 'blood' as const, label: 'Blood Types', icon: Heart },
  ];

  const todaySuccessRate = Math.round((analytics.todaySuccess / analytics.todayRequests) * 100);
  const availablePct = Math.round((analytics.availableDonors / analytics.totalDonors) * 100);

  return (
    <div className="min-h-screen bg-[#0B0B0F] p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-xl mx-auto">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black text-white">Admin Analytics</h1>
              <LiveIndicator label="LIVE" color="red" />
            </div>
            <p className="text-gray-400 text-sm">Real-time platform intelligence · DonoraNet Operations Center</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-white/4 border border-white/8 rounded-xl px-4 py-2">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>System healthy · 99.97% uptime</span>
          </div>
        </div>

        {/* ── KPI Row ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <KpiCard
            icon={Heart} label="Lives Saved (All Time)" color="#E50914"
            value={analytics.livesSaved.toLocaleString()} sub="+221 this month" delay={0}
          />
          <KpiCard
            icon={Clock} label="Avg Response Time" color="#3b82f6"
            value={`${analytics.avgResponseTime}m`} sub="↓ 0.8m vs last week" delay={0.07}
          />
          <KpiCard
            icon={TrendingUp} label="Success Rate" color="#10b981"
            value={`${analytics.successRate}%`} sub={`Today: ${todaySuccessRate}%`} delay={0.14}
          />
          <KpiCard
            icon={Users} label="Active Donors" color="#f59e0b"
            value={analytics.totalDonors.toLocaleString()}
            sub={`${availablePct}% available now`} delay={0.21}
          />
        </div>

        {/* ── Today's Pulse Row ── */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Requests Today', value: analytics.todayRequests, icon: Zap, color: '#ff2e63' },
            { label: 'Fulfilled Today', value: analytics.todaySuccess, icon: CheckCircle, color: '#10b981' },
            { label: 'Active Now', value: analytics.activeRequests, icon: AlertCircle, color: '#f59e0b' },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.06 }}
              className="rounded-2xl border border-white/8 bg-white/4 p-4 flex items-center gap-4"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${item.color}18`, border: `1px solid ${item.color}30` }}
              >
                <item.icon className="w-6 h-6" style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-2xl font-black text-white">{item.value}</p>
                <p className="text-xs text-gray-400">{item.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Tab Navigation ── */}
        <div className="flex gap-1 p-1 rounded-2xl bg-white/4 border border-white/8 mb-8 w-fit">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB: OVERVIEW
        ══════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'overview' && (
          <div className="space-y-6">

            {/* Row 1: Lives Saved + Hourly Activity */}
            <div className="grid lg:grid-cols-2 gap-6">

              <FadeIn delay={0}>
                <GlassCard>
                  <SectionHeader
                    title="Lives Saved (Last 7 Months)"
                    subtitle="Monthly impact trajectory"
                  />
                  <div className="h-48 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MONTHLY_LIVES_SAVED}>
                        <defs>
                          <linearGradient id="livesGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#E50914" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#E50914" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTooltip unit=" lives" />} />
                        <Area
                          type="monotone" dataKey="lives" name="Lives Saved"
                          stroke="#E50914" strokeWidth={2.5}
                          fill="url(#livesGrad)"
                          dot={{ fill: '#E50914', r: 3, strokeWidth: 0 }}
                          activeDot={{ fill: '#FF2E63', r: 5, strokeWidth: 0 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>
              </FadeIn>

              <FadeIn delay={0.08}>
                <GlassCard>
                  <SectionHeader
                    title="Hourly Request Volume"
                    subtitle="Average requests by hour of day"
                  />
                  <div className="h-48 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={HOURLY_ACTIVITY} barSize={18}>
                        <XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTooltip unit=" req" />} />
                        <Bar dataKey="requests" name="Requests" radius={[4, 4, 0, 0]}>
                          {HOURLY_ACTIVITY.map((_, i) => (
                            <Cell key={i} fill={_ .requests >= 10 ? '#E50914' : '#E50914' + Math.round((_.requests / 14) * 0xff).toString(16).padStart(2, '0')} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>
              </FadeIn>
            </div>

            {/* Row 2: Weekly Response Time Trend */}
            <FadeIn delay={0.14}>
              <GlassCard>
                <SectionHeader
                  title="Weekly Performance — Response Time vs. Request Volume"
                  subtitle="7-day operational overview"
                />
                <div className="h-56 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={WEEKLY_RESPONSE_TREND}>
                      <defs>
                        <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="time" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="count" orientation="right" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Line
                        yAxisId="time" type="monotone" dataKey="avgMinutes" name="Avg Response (min)"
                        stroke="#E50914" strokeWidth={2.5} dot={{ fill: '#E50914', r: 4, strokeWidth: 0 }}
                        activeDot={{ fill: '#FF2E63', r: 6, strokeWidth: 0 }}
                      />
                      <Line
                        yAxisId="count" type="monotone" dataKey="requests" name="Requests"
                        stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 3"
                        dot={{ fill: '#3b82f6', r: 3, strokeWidth: 0 }}
                      />
                      <Line
                        yAxisId="count" type="monotone" dataKey="success" name="Fulfilled"
                        stroke="#10b981" strokeWidth={2}
                        dot={{ fill: '#10b981', r: 3, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-6 mt-3">
                  {[
                    { color: '#E50914', label: 'Avg Response Time (min)' },
                    { color: '#3b82f6', label: 'Total Requests', dash: true },
                    { color: '#10b981', label: 'Fulfilled' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-2">
                      <div
                        className="w-5 h-0.5 flex-shrink-0"
                        style={{
                          background: item.color,
                          borderTop: item.dash ? `2px dashed ${item.color}` : undefined,
                          height: item.dash ? 0 : 2,
                        }}
                      />
                      <span className="text-xs text-gray-400">{item.label}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </FadeIn>

            {/* Row 3: Reliability Distribution + Impact Summary */}
            <div className="grid lg:grid-cols-2 gap-6">

              <FadeIn delay={0.2}>
                <GlassCard>
                  <SectionHeader
                    title="Donor Reliability Distribution"
                    subtitle={`${analytics.totalDonors.toLocaleString()} total verified donors`}
                  />
                  <div className="mt-4 space-y-4">
                    {RELIABILITY_DISTRIBUTION.map((item) => (
                      <div key={item.level}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm text-gray-300">{item.level}</span>
                          <span className="text-sm font-bold text-white">{item.count.toLocaleString()}</span>
                        </div>
                        <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: item.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.pct}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{item.pct}% of all donors</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </FadeIn>

              <FadeIn delay={0.25}>
                <GlassCard>
                  <SectionHeader
                    title="Platform Impact Summary"
                    subtitle="Cumulative all-time metrics"
                  />
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    {[
                      { label: 'Total Lives Saved', value: '1,847', color: '#E50914', icon: Heart },
                      { label: 'Avg Match Time', value: '6.4 min', color: '#3b82f6', icon: Clock },
                      { label: 'Platform Success Rate', value: '94.2%', color: '#10b981', icon: CheckCircle },
                      { label: 'Verified Donors', value: '8,741', color: '#f59e0b', icon: Users },
                      { label: 'Total Requests', value: '19,240', color: '#8b5cf6', icon: Activity },
                      { label: 'Hospitals Onboarded', value: '247', color: '#06b6d4', icon: Shield },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-white/8 bg-white/3 p-3 flex items-start gap-3"
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ background: `${item.color}18` }}
                        >
                          <item.icon className="w-4 h-4" style={{ color: item.color }} />
                        </div>
                        <div>
                          <p className="text-base font-black text-white">{item.value}</p>
                          <p className="text-xs text-gray-400 leading-tight">{item.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </FadeIn>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            TAB: DONORS
        ══════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'donors' && (
          <div className="space-y-6">

            {/* Leaderboard */}
            <FadeIn delay={0}>
              <GlassCard>
                <SectionHeader
                  title="Top Donor Leaderboard"
                  subtitle="Ranked by impact score this month"
                />
                <div className="mt-4 space-y-3">
                  {MOCK_LEADERBOARD.map((entry, i) => (
                    <motion.div
                      key={entry.rank}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                        i === 0
                          ? 'bg-amber-500/8 border-amber-500/30'
                          : i === 1
                          ? 'bg-gray-400/6 border-gray-400/20'
                          : i === 2
                          ? 'bg-amber-700/6 border-amber-700/20'
                          : 'bg-white/3 border-white/8'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${
                        i === 0 ? 'bg-amber-500 text-black'
                        : i === 1 ? 'bg-gray-400 text-black'
                        : i === 2 ? 'bg-amber-700 text-white'
                        : 'bg-white/10 text-gray-400'
                      }`}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : entry.rank}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white font-bold text-sm">{entry.donor.name}</span>
                          {entry.donor.isVerified && (
                            <span className="text-emerald-400 text-xs">✓ Verified</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <BloodTypeBadge bloodType={entry.donor.bloodType} />
                          <ReliabilityBadge level={entry.donor.reliability.level} score={entry.donor.reliability.score} />
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <p className="text-white font-black">{entry.impactScore.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">impact pts</p>
                        <p className="text-xs text-emerald-400 mt-0.5">{entry.monthlyDonations} donations</p>
                      </div>

                      <div className="text-right flex-shrink-0 hidden sm:block">
                        <p className="text-white font-bold">{entry.donor.points.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">total pts</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            </FadeIn>

            {/* Live donor roster */}
            <FadeIn delay={0.1}>
              <GlassCard>
                <SectionHeader
                  title="Live Donor Roster"
                  subtitle={`${analytics.availableDonors} available right now`}
                />
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/8">
                        {['Donor', 'Blood', 'Status', 'Reliability', 'Donations', 'Response'].map(h => (
                          <th key={h} className="text-left text-xs text-gray-400 font-medium pb-3 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {donors.map((donor, i) => (
                        <motion.tr
                          key={donor.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.05 * i }}
                          className="border-b border-white/4 hover:bg-white/3 transition-colors"
                        >
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center text-xs font-black text-white flex-shrink-0">
                                {donor.name[0]}
                              </div>
                              <div>
                                <p className="text-white font-semibold text-xs">{donor.name}</p>
                                {donor.isVerified && <p className="text-emerald-400 text-[10px]">✓ Verified</p>}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4"><BloodTypeBadge bloodType={donor.bloodType} /></td>
                          <td className="py-3 pr-4">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                              donor.status === 'AVAILABLE' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                              : donor.status === 'COMMITTED' ? 'text-blue-400 bg-blue-500/10 border-blue-500/30'
                              : donor.status === 'BUSY' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
                              : 'text-gray-400 bg-gray-500/10 border-gray-500/30'
                            }`}>
                              {donor.status === 'AVAILABLE' && <PulsingDot color="bg-emerald-500" />}
                              {donor.status}
                            </span>
                          </td>
                          <td className="py-3 pr-4"><ReliabilityBadge level={donor.reliability.level} score={donor.reliability.score} /></td>
                          <td className="py-3 pr-4 text-white font-semibold">{donor.reliability.totalDonations}</td>
                          <td className="py-3 pr-4 text-gray-300">{donor.reliability.avgResponseTime}m</td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            </FadeIn>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            TAB: HOSPITALS
        ══════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'hospitals' && (
          <div className="space-y-6">
            <FadeIn delay={0}>
              <GlassCard>
                <SectionHeader
                  title="Top Hospitals by Request Volume"
                  subtitle="Last 30 days"
                />
                <div className="mt-6 space-y-4">
                  {TOP_HOSPITALS.map((hosp, i) => (
                    <motion.div
                      key={hosp.name}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="flex items-center gap-4 p-4 rounded-2xl border border-white/8 bg-white/3 hover:bg-white/5 transition-all"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#E50914]/15 border border-[#E50914]/30 flex items-center justify-center font-black text-[#E50914] text-sm flex-shrink-0">
                        #{i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-bold text-sm">{hosp.name}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs text-gray-400">{hosp.requests} requests</span>
                          <span className="text-xs text-gray-400">Avg ETA: {hosp.avgEta}m</span>
                        </div>
                        <div className="mt-2 h-1.5 bg-white/8 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-[#E50914] to-[#FF2E63]"
                            initial={{ width: 0 }}
                            animate={{ width: `${(hosp.requests / 48) * 100}%` }}
                            transition={{ duration: 0.7, delay: 0.2 + i * 0.05 }}
                          />
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={`text-lg font-black ${hosp.successRate >= 95 ? 'text-emerald-400' : hosp.successRate >= 90 ? 'text-amber-400' : 'text-red-400'}`}>
                          {hosp.successRate}%
                        </p>
                        <p className="text-xs text-gray-400">success rate</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            </FadeIn>

            <FadeIn delay={0.1}>
              <GlassCard>
                <SectionHeader
                  title="Hospital Success Rate Comparison"
                  subtitle="Fulfilled vs total requests"
                />
                <div className="h-56 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={TOP_HOSPITALS} barGap={4} barSize={28}>
                      <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false}
                        tickFormatter={(v: string) => v.split(' ')[0]} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip unit="" />} />
                      <Bar dataKey="requests" name="Requests" fill="#E50914" opacity={0.5} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="successRate" name="Success %" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </FadeIn>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            TAB: BLOOD TYPES
        ══════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'blood' && (
          <div className="space-y-6">
            <FadeIn delay={0}>
              <GlassCard>
                <SectionHeader
                  title="Blood Type Demand vs Fulfillment"
                  subtitle="Last 30 days · All hospitals"
                />
                <div className="h-64 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={BLOOD_TYPE_DEMAND} barGap={3} barSize={24}>
                      <XAxis dataKey="type" tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="requests" name="Requested" radius={[4, 4, 0, 0]}>
                        {BLOOD_TYPE_DEMAND.map((_, i) => (
                          <Cell key={i} fill="#E50914" opacity={0.6} />
                        ))}
                      </Bar>
                      <Bar dataKey="fulfilled" name="Fulfilled" radius={[4, 4, 0, 0]}>
                        {BLOOD_TYPE_DEMAND.map((_, i) => (
                          <Cell key={i} fill="#10b981" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </FadeIn>

            <FadeIn delay={0.08}>
              <GlassCard>
                <SectionHeader
                  title="Fulfillment Rate by Blood Type"
                  subtitle="Shortage risk assessment"
                />
                <div className="mt-4 space-y-4">
                  {BLOOD_TYPE_DEMAND.map((item, i) => {
                    const rate = Math.round((item.fulfilled / item.requests) * 100);
                    const isCritical = rate < 90;
                    return (
                      <motion.div
                        key={item.type}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className={`p-4 rounded-2xl border ${isCritical ? 'border-red-500/30 bg-red-500/5' : 'border-white/8 bg-white/3'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`px-3 py-1.5 rounded-xl font-black text-sm border ${
                            item.type.includes('-') ? 'text-red-300 bg-red-900/30 border-red-700/50' : 'text-white bg-white/10 border-white/20'
                          }`}>
                            {item.type}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between mb-1.5">
                              <span className="text-xs text-gray-400">{item.fulfilled}/{item.requests} fulfilled</span>
                              <span className={`text-xs font-bold ${isCritical ? 'text-red-400' : 'text-emerald-400'}`}>
                                {rate}% {isCritical && '⚠ Shortage Risk'}
                              </span>
                            </div>
                            <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                              <motion.div
                                className={`h-full rounded-full ${isCritical ? 'bg-gradient-to-r from-amber-500 to-red-500' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${rate}%` }}
                                transition={{ duration: 0.7, delay: 0.2 + i * 0.04 }}
                              />
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0 hidden sm:block">
                            <p className="text-white font-bold text-sm">{item.requests}</p>
                            <p className="text-xs text-gray-500">requests</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </GlassCard>
            </FadeIn>
          </div>
        )}

        {/* ── Bottom CTA strip ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-4 rounded-2xl border border-[#E50914]/20 bg-[#E50914]/5 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#E50914]/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#E50914]" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Emergency override available</p>
              <p className="text-xs text-gray-400">Declare a platform-wide emergency to notify all available donors</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('emergency')}
            className="flex-shrink-0 px-5 py-2.5 rounded-xl bg-[#E50914] text-white font-bold text-sm hover:bg-[#FF2E63] transition-colors shadow-lg shadow-red-900/30"
          >
            Go to Emergency Center →
          </button>
        </motion.div>

      </div>
    </div>
  );
}
