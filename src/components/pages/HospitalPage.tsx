import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  Zap, AlertCircle, CheckCircle,
  Clock, TrendingUp, MapPin, Shield, Plus, Activity
} from 'lucide-react';
import { GlassCard, StatCard, SectionHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { BloodTypeBadge } from '../ui/Badge';
import { LiveIndicator } from '../ui/LiveIndicator';
import { MOCK_HOSPITALS } from '../../data/mockData';
import { Page } from '../../store/appStore';
import { BloodType } from '../../types';

interface HospitalPageProps {
  onNavigate: (page: Page) => void;
  onDeclareEmergency: () => void;
}

const HOSPITAL = MOCK_HOSPITALS[0];

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ACTIVE_REQUESTS = [
  { id: 'r1', bloodType: 'O-' as BloodType, units: 2, urgency: 'CRITICAL', status: 'IN_TRANSIT', donorName: 'Marcus Reeves', eta: 6, createdAt: '8 min ago' },
  { id: 'r2', bloodType: 'A+' as BloodType, units: 1, urgency: 'HIGH', status: 'MATCHED', donorName: 'Priya Sharma', eta: 14, createdAt: '22 min ago' },
];

const RECENT_COMPLETED = [
  { bloodType: 'B+' as BloodType, units: 2, donorName: 'James O\'Brien', completedAt: '45 min ago', duration: '18 min' },
  { bloodType: 'O+' as BloodType, units: 1, donorName: 'Aisha Okonkwo', completedAt: '2h ago', duration: '22 min' },
  { bloodType: 'AB-' as BloodType, units: 3, donorName: 'Multi-donor', completedAt: '5h ago', duration: '35 min' },
];

const URGENCY_STYLE: Record<string, string> = {
  CRITICAL: 'text-red-400 bg-red-500/10 border-red-500/30',
  HIGH: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  MEDIUM: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
};

const STATUS_INFO: Record<string, { label: string; color: string }> = {
  IN_TRANSIT: { label: 'In Transit', color: 'text-blue-400' },
  MATCHED: { label: 'Matched', color: 'text-purple-400' },
  PENDING: { label: 'Pending', color: 'text-amber-400' },
  COMPLETED: { label: 'Completed', color: 'text-emerald-400' },
};

export function HospitalPage({ onNavigate, onDeclareEmergency }: HospitalPageProps) {
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [newRequest, setNewRequest] = useState({ bloodType: 'O-' as BloodType, units: 1, urgency: 'HIGH', notes: '' });

  const handleSubmitRequest = () => {
    setShowNewRequest(false);
    onDeclareEmergency();
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-xl mx-auto">
        {/* Hospital Header */}
        <motion.div
          className="relative p-6 rounded-3xl bg-gradient-to-br from-blue-950/30 via-[#14141A] to-[#14141A] border border-blue-800/30 mb-6 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at top left, rgba(37,99,235,0.15) 0%, transparent 60%)' }} />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-2xl">
                🏥
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-black text-white">{HOSPITAL.name}</h1>
                  {HOSPITAL.isVerified && <Shield className="w-5 h-5 text-emerald-400" />}
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <MapPin className="w-3.5 h-3.5" />
                  {HOSPITAL.location.address}, {HOSPITAL.location.city}
                </div>
                <div className="flex items-center gap-3">
                  <LiveIndicator label="CONNECTED" color="green" size="sm" />
                  <span className="text-gray-400 text-sm">
                    Rating: <span className="text-amber-400 font-bold">⭐ {HOSPITAL.rating}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="ghost" size="sm" onClick={() => setShowNewRequest(true)} icon={<Plus className="w-4 h-4" />}>
                New Request
              </Button>
              <Button variant="danger" size="sm" onClick={onDeclareEmergency} icon={<Zap className="w-4 h-4" />}>
                Emergency
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <StatCard label="Active Requests" value={ACTIVE_REQUESTS.length} icon={<Activity className="w-5 h-5" />} color="red" delay={0} />
          <StatCard label="Today's Success" value="11/12" icon={<CheckCircle className="w-5 h-5" />} color="emerald" delay={0.05} />
          <StatCard label="Avg Response" value="8.2m" icon={<Clock className="w-5 h-5" />} color="blue" delay={0.1} />
          <StatCard label="Success Rate" value="91.7%" icon={<TrendingUp className="w-5 h-5" />} color="amber" delay={0.15} />
        </div>

        {/* New Request Modal */}
        {showNewRequest && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="w-full max-w-md bg-[#14141A] border border-white/15 rounded-3xl p-6"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
            >
              <h2 className="text-white font-black text-xl mb-5">New Blood Request</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Blood Type Required</label>
                  <div className="grid grid-cols-4 gap-2">
                    {BLOOD_TYPES.map(bt => (
                      <button
                        key={bt}
                        onClick={() => setNewRequest(r => ({ ...r, bloodType: bt }))}
                        className={`py-2 rounded-xl text-sm font-bold border transition-all ${
                          newRequest.bloodType === bt
                            ? 'bg-red-600/30 border-red-500 text-red-400'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                        }`}
                      >
                        {bt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Units Needed: {newRequest.units}</label>
                  <input
                    type="range" min={1} max={10} value={newRequest.units}
                    onChange={e => setNewRequest(r => ({ ...r, units: +e.target.value }))}
                    className="w-full accent-red-500"
                  />
                  <div className="flex justify-between text-xs text-gray-600 mt-1"><span>1</span><span>10</span></div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Urgency Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['MEDIUM', 'HIGH', 'CRITICAL'].map(u => (
                      <button
                        key={u}
                        onClick={() => setNewRequest(r => ({ ...r, urgency: u }))}
                        className={`py-2 rounded-xl text-sm font-bold border transition-all ${
                          newRequest.urgency === u
                            ? 'bg-red-600/30 border-red-500 text-red-400'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Additional Notes</label>
                  <textarea
                    value={newRequest.notes}
                    onChange={e => setNewRequest(r => ({ ...r, notes: e.target.value }))}
                    placeholder="Patient condition, special requirements..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500/50 resize-none h-20"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="ghost" size="md" fullWidth onClick={() => setShowNewRequest(false)}>
                  Cancel
                </Button>
                <Button variant="danger" size="md" fullWidth onClick={handleSubmitRequest} icon={<Zap className="w-4 h-4" />}>
                  Submit Emergency
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Active Requests + Recent */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Requests */}
            <GlassCard className="p-5">
              <SectionHeader
                title="Active Blood Requests"
                subtitle={`${ACTIVE_REQUESTS.length} in progress`}
                action={<LiveIndicator label="LIVE" color="red" size="sm" />}
              />
              <div className="space-y-4">
                {ACTIVE_REQUESTS.map((req, i) => (
                  <motion.div
                    key={req.id}
                    className="p-4 rounded-2xl bg-white/4 border border-white/10"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <BloodTypeBadge bloodType={req.bloodType} size="md" />
                        <div>
                          <div className="text-white font-bold">{req.units} unit{req.units > 1 ? 's' : ''}</div>
                          <div className="text-gray-500 text-xs">{req.createdAt}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${URGENCY_STYLE[req.urgency]}`}>
                          {req.urgency}
                        </span>
                        <span className={`text-xs font-semibold ${STATUS_INFO[req.status]?.color}`}>
                          {STATUS_INFO[req.status]?.label}
                        </span>
                      </div>
                    </div>

                    {req.donorName && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-red-600/20 flex items-center justify-center text-sm">🩸</div>
                          <div>
                            <div className="text-white text-sm font-semibold">{req.donorName}</div>
                            <div className="text-gray-500 text-xs">Primary Donor</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-emerald-400 font-bold text-sm">ETA {req.eta}m</div>
                          <div className="text-gray-500 text-xs">In transit</div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 mt-3">
                      <Button variant="ghost" size="sm" className="flex-1" onClick={() => onNavigate('emergency')}>
                        Track Live
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1">
                        Contact Donor
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </GlassCard>

            {/* Recent Completed */}
            <GlassCard className="p-5">
              <SectionHeader title="Recently Completed" />
              <div className="space-y-3">
                {RECENT_COMPLETED.map((r, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/4 border border-white/8">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/20 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-white text-sm font-semibold">{r.donorName}</div>
                        <div className="text-gray-500 text-xs">{r.completedAt} · {r.duration} total</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <BloodTypeBadge bloodType={r.bloodType} size="sm" />
                      <div className="text-gray-500 text-xs mt-1">{r.units} unit{r.units > 1 ? 's' : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Right: Inventory */}
          <div className="space-y-6">
            {/* Blood Inventory */}
            <GlassCard className="p-5">
              <SectionHeader title="Blood Inventory" subtitle="Current stock levels" />
              <div className="space-y-3">
                {BLOOD_TYPES.map((bt, i) => {
                  const inventory = HOSPITAL.inventory.find(inv => inv.bloodType === bt);
                  const units = inventory?.units ?? 0;
                  const threshold = inventory?.criticalThreshold ?? 5;
                  const isCritical = units < threshold;
                  const percentage = Math.min(100, (units / (threshold * 3)) * 100);

                  return (
                    <motion.div
                      key={bt}
                      className={`p-3 rounded-xl border ${isCritical ? 'bg-red-950/20 border-red-800/30' : 'bg-white/4 border-white/8'}`}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <BloodTypeBadge bloodType={bt} size="sm" />
                        <div className="flex items-center gap-2">
                          {isCritical && <AlertCircle className="w-3.5 h-3.5 text-red-400" />}
                          <span className={`font-bold text-sm ${isCritical ? 'text-red-400' : 'text-white'}`}>
                            {units} units
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${isCritical ? 'bg-red-500' : 'bg-emerald-500'}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1, delay: i * 0.05 }}
                        />
                      </div>
                      {isCritical && (
                        <div className="text-red-400 text-xs mt-1">⚠ Below critical threshold</div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                fullWidth
                className="mt-4"
                onClick={onDeclareEmergency}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Request Critical Stock
              </Button>
            </GlassCard>

            {/* Quick Raise Emergency */}
            <GlassCard className="p-5">
              <SectionHeader title="Emergency Controls" />
              <div className="space-y-3">
                <Button variant="danger" size="md" fullWidth onClick={onDeclareEmergency} icon={<Zap className="w-4 h-4" />}>
                  🚨 Declare Emergency
                </Button>
                <Button variant="ghost" size="md" fullWidth onClick={() => onNavigate('map')} icon={<MapPin className="w-4 h-4" />}>
                  View Donor Map
                </Button>
                <Button variant="ghost" size="md" fullWidth onClick={() => setShowNewRequest(true)} icon={<Plus className="w-4 h-4" />}>
                  Create Blood Request
                </Button>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
