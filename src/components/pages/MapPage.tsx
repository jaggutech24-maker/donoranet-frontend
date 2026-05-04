import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Filter, Zap, Radio, Users, Clock, ChevronRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { GlassCard, SectionHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { ReliabilityBadge, StatusBadge, BloodTypeBadge } from '../ui/Badge';
import { RealtimeMapView } from '../ui/RealtimeMapView';
import { TrackedDonor, useSimulatedRealtime } from '../../hooks/useSimulatedRealtime';
import { Donor } from '../../types';
import { Page } from '../../store/appStore';

interface MapPageProps {
  donors: Donor[];
  onNavigate: (page: Page) => void;
  onDeclareEmergency: () => void;
  searchRadius: number;
}

const BLOOD_TYPES = ['ALL', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const STATUSES   = ['ALL', 'AVAILABLE', 'COMMITTED', 'BUSY', 'OFFLINE'];
const RADII      = [5, 10, 15, 20, 30];

function formatEtaSecs(s: number) {
  if (s <= 0) return 'Arrived ✅';
  const m = Math.floor(s / 60); const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

export function MapPage({ donors, onNavigate, onDeclareEmergency, searchRadius: initRadius }: MapPageProps) {
  const { tracked, commitDonor, setDonorOffline } = useSimulatedRealtime(donors);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterBlood,  setFilterBlood]  = useState('ALL');
  const [selectedDonor, setSelectedDonor] = useState<TrackedDonor | null>(null);
  const [primaryId, setPrimaryId] = useState<string>(donors[0]?.id ?? '');
  const [backupIds]  = useState<string[]>(donors.slice(2, 5).map(d => d.id));
  const [radius, setRadius] = useState(initRadius);
  const [droppedDonors, setDroppedDonors] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const filtered = tracked.filter(d => {
    if (filterStatus !== 'ALL' && d.status !== filterStatus) return false;
    if (filterBlood  !== 'ALL' && d.bloodType !== filterBlood)  return false;
    return true;
  });

  const handleCommit = (donor: TrackedDonor) => {
    commitDonor(donor.id);
    setPrimaryId(donor.id);
    showToast(`🩸 ${donor.name} committed — live tracking started`);
  };

  const handleDropOff = (donor: TrackedDonor) => {
    setDonorOffline(donor.id);
    setDroppedDonors(p => new Set([...p, donor.id]));
    // auto-assign next backup
    const next = backupIds.find(id => id !== donor.id && !droppedDonors.has(id));
    if (next) {
      setPrimaryId(next);
      commitDonor(next);
      const nextDonor = tracked.find(d => d.id === next);
      showToast(`⚡ Drop-off detected — ${nextDonor?.name ?? 'backup'} auto-assigned`);
    } else {
      showToast('⚠️ No backup donors left — expand radius');
    }
  };

  const primaryDonor = tracked.find(d => d.id === primaryId);
  const available = tracked.filter(d => d.status === 'AVAILABLE').length;

  return (
    <div className="min-h-screen bg-[#0B0B0F] p-4 sm:p-6">
      <div className="max-w-screen-xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black text-white">Live Donor Map</h1>
              <span className="flex items-center gap-1.5 bg-red-950/50 border border-red-500/40 rounded-full px-2.5 py-0.5 text-[11px] text-red-400 font-bold">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-400" />
                </span>
                LIVE
              </span>
            </div>
            <p className="text-gray-500 text-sm">
              <span className="text-green-400 font-semibold">{available}</span> donors available · {radius}km radius
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" icon={<Filter className="w-4 h-4" />}>Filters</Button>
            <Button variant="danger" size="sm" onClick={onDeclareEmergency} icon={<Zap className="w-4 h-4" />}>
              Declare Emergency
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="flex gap-1.5 flex-wrap">
            {STATUSES.map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${filterStatus === s ? 'bg-red-600/30 border-red-500 text-red-400' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}>
                {s}
              </button>
            ))}
          </div>
          <div className="w-px bg-white/10" />
          <div className="flex gap-1.5 flex-wrap">
            {BLOOD_TYPES.map(bt => (
              <button key={bt} onClick={() => setFilterBlood(bt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${filterBlood === bt ? 'bg-red-600/30 border-red-500 text-red-400' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}>
                {bt}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Map column */}
          <div className="lg:col-span-2 space-y-4">
            <RealtimeMapView
              donors={filtered}
              searchRadius={radius}
              primaryDonorId={primaryId}
              backupDonorIds={backupIds}
              className="w-full"
              onDonorClick={d => setSelectedDonor(s => s?.id === d.id ? null : d)}
              selectedDonorId={selectedDonor?.id}
            />

            {/* Radius + Stats bar */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-semibold text-sm">Search Radius</span>
                  <span className="text-red-400 font-bold">{radius}km</span>
                </div>
                <div className="flex gap-2">
                  {RADII.map(r => (
                    <button key={r} onClick={() => setRadius(r)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${radius === r ? 'bg-red-600/30 border-red-500 text-red-400' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}>
                      {r}km
                    </button>
                  ))}
                </div>
              </div>

              {/* Live stats */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Available', value: available, color: 'text-green-400', icon: <Users className="w-3.5 h-3.5 mx-auto mb-0.5" /> },
                  { label: 'Committed', value: tracked.filter(d => d.status === 'COMMITTED').length, color: 'text-blue-400', icon: <Radio className="w-3.5 h-3.5 mx-auto mb-0.5" /> },
                  { label: 'Avg ETA', value: `${Math.round(tracked.filter(d => d.eta).reduce((s, d) => s + (d.eta ?? 0), 0) / Math.max(1, tracked.filter(d => d.eta).length))}m`, color: 'text-amber-400', icon: <Clock className="w-3.5 h-3.5 mx-auto mb-0.5" /> },
                ].map(({ label, value, color, icon }) => (
                  <div key={label} className="bg-white/5 rounded-xl p-2">
                    <div className={`${color} text-xs`}>{icon}</div>
                    <div className={`font-black text-sm ${color}`}>{value}</div>
                    <div className="text-gray-600 text-[10px]">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Primary donor ETA card */}
            {primaryDonor && (
              <motion.div
                className="p-4 rounded-2xl bg-blue-950/40 border border-blue-500/30 flex items-center justify-between gap-4"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              >
                <div>
                  <div className="text-blue-400 text-xs font-bold mb-1 flex items-center gap-1.5">
                    <Radio className="w-3 h-3 animate-pulse" /> PRIMARY DONOR · LIVE TRACKING
                  </div>
                  <div className="text-white font-black text-lg">{primaryDonor.name}</div>
                  <div className="text-gray-400 text-xs">{primaryDonor.bloodType} · {primaryDonor.distance}km away</div>
                </div>
                <div className="text-right">
                  <div className="text-blue-300 font-black text-2xl">{formatEtaSecs(primaryDonor.etaCountdown)}</div>
                  <div className="text-gray-500 text-xs">ETA remaining</div>
                </div>
                <button
                  onClick={() => handleDropOff(primaryDonor)}
                  className="text-xs text-red-400 border border-red-500/30 rounded-lg px-3 py-1.5 hover:bg-red-950/40 transition-all"
                >
                  Simulate Drop-off
                </button>
              </motion.div>
            )}
          </div>

          {/* Donor list column */}
          <div>
            <GlassCard className="p-4">
              <SectionHeader title="Nearby Donors" subtitle={`${filtered.length} found`} />
              <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
                {filtered.map((donor, i) => {
                  const isPrimary = donor.id === primaryId;
                  const isBackup  = backupIds.includes(donor.id);
                  const isDropped = droppedDonors.has(donor.id);
                  return (
                    <motion.div
                      key={donor.id}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedDonor?.id === donor.id ? 'bg-red-950/30 border-red-600/50'
                        : isPrimary ? 'bg-blue-950/30 border-blue-500/40'
                        : isBackup  ? 'bg-amber-950/20 border-amber-500/30'
                        : 'bg-white/4 border-white/8 hover:bg-white/8'
                      } ${isDropped ? 'opacity-40' : ''}`}
                      onClick={() => setSelectedDonor(s => s?.id === donor.id ? null : donor)}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      {/* Donor header */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">🩸</span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-white font-semibold text-sm">{donor.name}</span>
                              {isPrimary && <span className="text-[9px] text-blue-400 font-bold bg-blue-950/60 border border-blue-500/40 px-1.5 rounded-full">PRIMARY</span>}
                              {isBackup && !isPrimary && <span className="text-[9px] text-amber-400 font-bold bg-amber-950/40 border border-amber-500/30 px-1.5 rounded-full">BACKUP</span>}
                            </div>
                            <div className="text-gray-500 text-xs">
                              {donor.distance}km · {donor.isMoving ? `ETA ${formatEtaSecs(donor.etaCountdown)}` : `${donor.eta ?? '?'}m est.`}
                            </div>
                          </div>
                        </div>
                        <BloodTypeBadge bloodType={donor.bloodType} size="sm" />
                      </div>

                      <div className="flex flex-wrap gap-1.5 mb-2">
                        <StatusBadge status={donor.status} />
                        <ReliabilityBadge level={donor.reliability.level} score={donor.reliability.score} />
                        {donor.matchScore && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/30 text-purple-400 font-bold">
                            {donor.matchScore}% match
                          </span>
                        )}
                      </div>

                      {/* Expanded panel */}
                      <AnimatePresence>
                        {selectedDonor?.id === donor.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 pt-3 border-t border-white/10 space-y-3"
                          >
                            <div className="grid grid-cols-3 gap-2 text-center">
                              {[
                                { label: 'ETA', value: `${donor.eta}m`, color: 'text-white' },
                                { label: 'Match', value: `${donor.matchScore}%`, color: 'text-blue-400' },
                                { label: 'Donations', value: donor.reliability.totalDonations, color: 'text-amber-400' },
                              ].map(({ label, value, color }) => (
                                <div key={label} className="bg-white/5 rounded-lg p-2">
                                  <div className={`font-bold text-xs ${color}`}>{value}</div>
                                  <div className="text-gray-600 text-[10px]">{label}</div>
                                </div>
                              ))}
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs text-center">
                              {[
                                { label: 'Response Rate', value: `${donor.reliability.responseRate}%` },
                                { label: 'Completion', value: `${donor.reliability.completionRate}%` },
                                { label: 'Avg Response', value: `${donor.reliability.avgResponseTime}m` },
                                { label: 'Reliability', value: `${donor.reliability.score}/100` },
                              ].map(({ label, value }) => (
                                <div key={label} className="bg-white/5 rounded-lg p-1.5">
                                  <div className="text-white font-semibold">{value}</div>
                                  <div className="text-gray-600 text-[10px]">{label}</div>
                                </div>
                              ))}
                            </div>

                            <div className="flex gap-2">
                              {!isPrimary && donor.status === 'AVAILABLE' && !isDropped && (
                                <button
                                  onClick={e => { e.stopPropagation(); handleCommit(donor); }}
                                  className="flex-1 text-xs bg-blue-600/30 border border-blue-500/50 text-blue-400 rounded-lg py-2 hover:bg-blue-600/50 transition-all flex items-center justify-center gap-1"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Assign as Primary
                                </button>
                              )}
                              <button
                                onClick={e => { e.stopPropagation(); onNavigate('emergency'); }}
                                className="flex-1 text-xs bg-white/5 border border-white/10 text-gray-300 rounded-lg py-2 hover:bg-white/10 transition-all flex items-center justify-center gap-1"
                              >
                                <ChevronRight className="w-3 h-3" /> Emergency View
                              </button>
                            </div>

                            {isPrimary && !isDropped && (
                              <button
                                onClick={e => { e.stopPropagation(); handleDropOff(donor); }}
                                className="w-full text-xs bg-red-950/40 border border-red-500/30 text-red-400 rounded-lg py-1.5 hover:bg-red-950/60 transition-all flex items-center justify-center gap-1"
                              >
                                <AlertTriangle className="w-3 h-3" /> Simulate Drop-off / Inactivity
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 border border-white/20 text-white text-sm px-5 py-3 rounded-2xl shadow-2xl z-50"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
