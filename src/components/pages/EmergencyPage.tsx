import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Zap, MapPin, Phone, Shield, CheckCircle, Heart,
  AlertTriangle, Navigation, Send, Activity
} from 'lucide-react';
import { GlassCard, SectionHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { ReliabilityBadge, StatusBadge, BloodTypeBadge, GamificationBadge } from '../ui/Badge';
import { LiveIndicator, PulsingDot } from '../ui/LiveIndicator';
import { MapView } from '../ui/MapView';
import { EmergencyRequest, ChatMessage, Donor } from '../../types';
import { MOCK_DONORS } from '../../data/mockData';
import { Page } from '../../store/appStore';

interface EmergencyPageProps {
  activeEmergency: EmergencyRequest | null;
  chatMessages: ChatMessage[];
  isEmergencyMode: boolean;
  onNavigate: (page: Page) => void;
  onDeclareEmergency: () => void;
  onSendMessage: (msg: string, role: 'DONOR' | 'HOSPITAL' | 'ADMIN') => void;
  searchRadius: number;
  isSearching: boolean;
  onExpandRadius: () => void;
}

const URGENCY_CONFIG = {
  CRITICAL: { color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/50', label: '🚨 CRITICAL', pulse: true },
  HIGH: { color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', label: '⚠️ HIGH', pulse: false },
  MEDIUM: { color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30', label: '🔵 MEDIUM', pulse: false },
};

function DonorCard({ donor, rank, isPrimary, isBackup }: { donor: Donor; rank: number; isPrimary: boolean; isBackup: boolean }) {
  const [committed, setCommitted] = useState(isPrimary && donor.status === 'COMMITTED');

  return (
    <motion.div
      className={`p-4 rounded-2xl border transition-all ${
        isPrimary
          ? 'bg-red-950/30 border-red-600/50 shadow-lg shadow-red-900/20'
          : 'bg-white/4 border-white/10'
      }`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.07 }}
      whileHover={{ y: -1 }}
    >
      <div className="flex items-start gap-3">
        {/* Rank badge */}
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 ${
          isPrimary ? 'bg-red-600 text-white' : 'bg-white/10 text-gray-400'
        }`}>
          {isPrimary ? '★' : rank}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-white font-bold text-sm truncate">{donor.name}</span>
              {donor.isVerified && <Shield className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
            </div>
            {isPrimary && <LiveIndicator label="PRIMARY" color="red" size="sm" />}
            {isBackup && !isPrimary && <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">BACKUP</span>}
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <BloodTypeBadge bloodType={donor.bloodType} size="sm" />
            <StatusBadge status={donor.status} />
            <ReliabilityBadge level={donor.reliability.level} score={donor.reliability.score} />
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="text-center p-1.5 rounded-lg bg-white/5">
              <div className="text-white font-bold text-xs">{donor.distance}km</div>
              <div className="text-gray-500 text-[10px]">Distance</div>
            </div>
            <div className="text-center p-1.5 rounded-lg bg-white/5">
              <div className="text-emerald-400 font-bold text-xs">{donor.eta}min</div>
              <div className="text-gray-500 text-[10px]">ETA</div>
            </div>
            <div className="text-center p-1.5 rounded-lg bg-white/5">
              <div className="text-blue-400 font-bold text-xs">{donor.matchScore}%</div>
              <div className="text-gray-500 text-[10px]">Match</div>
            </div>
          </div>

          {/* Reliability details */}
          <div className="flex gap-3 text-xs text-gray-500 mb-3">
            <span>Response: <span className="text-white">{donor.reliability.responseRate}%</span></span>
            <span>Completion: <span className="text-white">{donor.reliability.completionRate}%</span></span>
            <span>Donations: <span className="text-white">{donor.reliability.totalDonations}</span></span>
          </div>

          {/* Match progress bar */}
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">Best Match Score</span>
              <span className="text-blue-400 font-bold">{donor.matchScore}%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${donor.matchScore}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Badges */}
          {donor.badges.length > 0 && (
            <div className="flex gap-1.5 mb-3">
              {donor.badges.slice(0, 3).map(b => (
                <GamificationBadge key={b.id} name={b.name} icon={b.icon} rarity={b.rarity} size="sm" />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            {isPrimary ? (
              <>
                <Button variant="ghost" size="sm" icon={<Phone className="w-3.5 h-3.5" />} className="flex-1">
                  Call
                </Button>
                <Button variant="ghost" size="sm" icon={<Navigation className="w-3.5 h-3.5" />} className="flex-1">
                  Track
                </Button>
              </>
            ) : (
              <Button variant="ghost" size="sm" fullWidth onClick={() => setCommitted(true)}>
                {committed ? '✓ Assigned' : 'Assign as Primary'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SearchingOverlay({ radius, onExpand }: { radius: number; onExpand: () => void }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-center py-12">
      <div className="relative w-32 h-32 mx-auto mb-6">
        {[1, 2, 3].map(i => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full border-2 border-red-500/30"
            animate={{ scale: [1, 2 * i, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-red-600/20 border-2 border-red-500 flex items-center justify-center">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
              <Activity className="w-7 h-7 text-red-400" />
            </motion.div>
          </div>
        </div>
      </div>
      <div className="text-white font-bold text-lg mb-1">Scanning Radius: {radius}km</div>
      <div className="text-gray-400 text-sm mb-4">Searching for compatible donors... {elapsed}s</div>
      <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mb-6">
        <span>5km</span>
        <div className="flex-1 max-w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div className="h-full bg-red-500 rounded-full" animate={{ width: [`${(radius / 20) * 100}%`, '100%'] }} transition={{ duration: 1 }} />
        </div>
        <span>20km</span>
      </div>
      {radius < 20 && (
        <Button variant="outline" size="sm" onClick={onExpand} icon={<Zap className="w-3.5 h-3.5" />}>
          Expand to {radius + 5}km
        </Button>
      )}
    </div>
  );
}

export function EmergencyPage({
  activeEmergency, chatMessages, onNavigate, onDeclareEmergency,
  onSendMessage, searchRadius, isSearching, onExpand: _onExpand
}: EmergencyPageProps & { 'onExpand'?: () => void }) {
  const [chatInput, setChatInput] = useState('');
  const [activeTab, setActiveTab] = useState<'donors' | 'map' | 'chat'>('donors');

  const handleSend = () => {
    if (!chatInput.trim()) return;
    onSendMessage(chatInput.trim(), 'HOSPITAL');
    setChatInput('');
  };

  if (!activeEmergency && !isSearching) {
    return (
      <div className="min-h-screen bg-[#0B0B0F] flex flex-col items-center justify-center p-8">
        <motion.div
          className="text-center max-w-md"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-red-600/10 border border-red-600/30 flex items-center justify-center">
            <Zap className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-black text-white mb-3">No Active Emergency</h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            When you declare an emergency, this screen becomes the command center for managing donors, tracking, and coordination.
          </p>
          <Button variant="danger" size="lg" fullWidth onClick={onDeclareEmergency} icon={<Zap className="w-5 h-5" />}>
            Declare Emergency Now
          </Button>
          <Button variant="ghost" size="md" fullWidth onClick={() => onNavigate('dashboard')} className="mt-3">
            Back to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  const emergency = activeEmergency;
  const urgencyConfig = emergency ? URGENCY_CONFIG[emergency.urgency] : URGENCY_CONFIG.CRITICAL;

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      {/* Emergency Header */}
      <div className="bg-[#14141A] border-b border-red-800/40 px-4 sm:px-6 py-4">
        <div className="max-w-screen-xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {urgencyConfig.pulse && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <PulsingDot color="bg-red-500" size={5} />
                </motion.div>
              )}
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-sm font-black px-2.5 py-0.5 rounded-lg border ${urgencyConfig.bg} ${urgencyConfig.color}`}>
                    {urgencyConfig.label}
                  </span>
                  <LiveIndicator label="TRACKING" color="red" />
                </div>
                <h1 className="text-xl font-black text-white">
                  {emergency?.hospitalName || 'Searching for Donors...'}
                </h1>
                {emergency && (
                  <div className="flex items-center gap-2 text-gray-400 text-sm mt-0.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{emergency.hospitalLocation.address}</span>
                    <span>·</span>
                    <span>{Math.round((Date.now() - (emergency?.createdAt?.getTime() || 0)) / 60000)}m ago</span>
                  </div>
                )}
              </div>
            </div>

            {emergency && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-center">
                  <BloodTypeBadge bloodType={emergency.bloodType} size="lg" />
                </div>
                <div className="text-center bg-white/5 rounded-xl px-3 py-2">
                  <div className="text-white font-bold">{emergency.unitsNeeded} units</div>
                  <div className="text-gray-500 text-xs">Needed</div>
                </div>
                {emergency.primaryDonor && (
                  <div className="text-center bg-emerald-900/20 border border-emerald-500/30 rounded-xl px-3 py-2">
                    <div className="text-emerald-400 font-bold text-sm">ETA {emergency.primaryDonor.eta}min</div>
                    <div className="text-gray-500 text-xs">{emergency.primaryDonor.name}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-white/8 bg-[#0B0B0F] sticky top-0 z-30">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="flex gap-0">
            {(['donors', 'map', 'chat'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3.5 text-sm font-semibold capitalize transition-colors border-b-2 ${
                  activeTab === tab
                    ? 'text-red-400 border-red-500'
                    : 'text-gray-500 border-transparent hover:text-gray-300'
                }`}
              >
                {tab === 'donors' ? `Donors (${emergency?.matchedDonors?.length || 0})` : tab === 'chat' ? 'Coordination Chat' : 'Live Map'}
                {tab === 'chat' && chatMessages.length > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-red-600 text-white text-[10px] rounded-full">{chatMessages.length}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        {/* Donors Tab */}
        {activeTab === 'donors' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Donor list */}
            <div className="lg:col-span-2 space-y-4">
              {isSearching ? (
                <GlassCard className="p-6">
                  <SearchingOverlay radius={searchRadius} onExpand={() => {}} />
                </GlassCard>
              ) : emergency ? (
                <>
                  {/* Primary Donor */}
                  {emergency.primaryDonor && (
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3">Primary Donor</div>
                      <DonorCard donor={emergency.primaryDonor} rank={1} isPrimary={true} isBackup={false} />
                    </div>
                  )}

                  {/* Other matched donors */}
                  {emergency.matchedDonors.filter(d => d.id !== emergency.primaryDonor?.id).length > 0 && (
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3 mt-4">Backup Donors Queue</div>
                      <div className="space-y-3">
                        {emergency.backupDonors.map((donor, i) => (
                          <DonorCard key={donor.id} donor={donor} rank={i + 2} isPrimary={false} isBackup={true} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expand radius */}
                  <GlassCard className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-white font-semibold text-sm">Search Radius: {searchRadius}km</div>
                        <div className="text-gray-500 text-xs">Expand if no suitable donors found</div>
                      </div>
                      <div className="flex gap-2">
                        {[10, 15, 20].map(r => (
                          <button
                            key={r}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                              searchRadius === r
                                ? 'bg-red-600/30 border-red-500 text-red-400'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                            }`}
                          >
                            {r}km
                          </button>
                        ))}
                      </div>
                    </div>
                  </GlassCard>
                </>
              ) : null}
            </div>

            {/* Right: Emergency details */}
            {emergency && (
              <div className="space-y-4">
                {/* Patient info */}
                <GlassCard className="p-5">
                  <SectionHeader title="Patient Details" />
                  <div className="space-y-2.5">
                    {[
                      { label: 'Blood Type', value: <BloodTypeBadge bloodType={emergency.bloodType} size="sm" /> },
                      { label: 'Units Needed', value: <span className="text-white font-bold">{emergency.unitsNeeded}</span> },
                      { label: 'Condition', value: <span className="text-amber-400 text-sm">{emergency.patientCondition || 'Not specified'}</span> },
                      { label: 'Patient Age', value: <span className="text-white">{emergency.patientAge ? `${emergency.patientAge} years` : 'Not specified'}</span> },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between py-2 border-b border-white/5">
                        <span className="text-gray-400 text-sm">{label}</span>
                        {value}
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Request status timeline */}
                <GlassCard className="p-5">
                  <SectionHeader title="Request Timeline" />
                  <div className="space-y-3">
                    {[
                      { label: 'Request Created', time: 'Just now', done: true, icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> },
                      { label: 'Donors Notified', time: '< 30s', done: true, icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> },
                      { label: 'Match Confirmed', time: '2m ago', done: true, icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> },
                      { label: 'Donor In Transit', time: 'Active', done: emergency.status === 'IN_TRANSIT' || emergency.status === 'COMPLETED', icon: <Navigation className="w-3.5 h-3.5 text-blue-400" /> },
                      { label: 'Donation Complete', time: 'Pending', done: emergency.status === 'COMPLETED', icon: <Heart className="w-3.5 h-3.5 text-red-400" /> },
                    ].map(({ label, time, done, icon }, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${done ? '' : 'bg-white/5 border border-white/10'}`}>
                          {done ? icon : <div className="w-2 h-2 rounded-full bg-gray-600" />}
                        </div>
                        <div className="flex-1">
                          <div className={`text-sm font-medium ${done ? 'text-white' : 'text-gray-600'}`}>{label}</div>
                        </div>
                        <span className={`text-xs ${done ? 'text-emerald-400' : 'text-gray-600'}`}>{time}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Notes */}
                {emergency.notes && (
                  <GlassCard className="p-4">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-amber-400 text-xs font-bold mb-1">NOTES</div>
                        <p className="text-gray-300 text-sm leading-relaxed">{emergency.notes}</p>
                      </div>
                    </div>
                  </GlassCard>
                )}
              </div>
            )}
          </div>
        )}

        {/* Map Tab */}
        {activeTab === 'map' && (
          <MapView
            donors={MOCK_DONORS}
            searchRadius={searchRadius}
            showRoute
            primaryDonorId={emergency?.primaryDonor?.id}
            className="w-full"
          />
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="max-w-2xl mx-auto">
            <GlassCard className="overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-white font-bold">Coordination Channel</h3>
                  <p className="text-gray-500 text-xs">Hospital ↔ Donor real-time communication</p>
                </div>
                <LiveIndicator label="LIVE" color="green" size="sm" />
              </div>

              {/* Messages */}
              <div className="h-80 overflow-y-auto p-4 space-y-3">
                <AnimatePresence>
                  {chatMessages.map(msg => (
                    <motion.div
                      key={msg.id}
                      className={`flex gap-3 ${msg.senderRole === 'HOSPITAL' ? 'flex-row-reverse' : ''} ${msg.type === 'STATUS_UPDATE' ? 'justify-center' : ''}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {msg.type === 'STATUS_UPDATE' ? (
                        <div className="bg-blue-900/30 border border-blue-500/20 rounded-xl px-4 py-2 text-blue-300 text-xs text-center">
                          {msg.message}
                        </div>
                      ) : (
                        <>
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${
                            msg.senderRole === 'HOSPITAL' ? 'bg-red-600/30' : 'bg-blue-600/30'
                          }`}>
                            {msg.senderRole === 'HOSPITAL' ? '🏥' : '🩸'}
                          </div>
                          <div className={`max-w-[75%] ${msg.senderRole === 'HOSPITAL' ? 'items-end' : 'items-start'} flex flex-col`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-gray-500 text-xs">{msg.senderName}</span>
                              <span className="text-gray-700 text-xs">
                                {Math.round((Date.now() - msg.timestamp.getTime()) / 60000)}m ago
                              </span>
                            </div>
                            <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                              msg.senderRole === 'HOSPITAL'
                                ? 'bg-red-600/20 text-white rounded-tr-sm'
                                : 'bg-white/8 text-gray-200 rounded-tl-sm'
                            }`}>
                              {msg.message}
                            </div>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500/50 transition-colors"
                  />
                  <Button variant="primary" size="md" onClick={handleSend} icon={<Send className="w-4 h-4" />}>
                    Send
                  </Button>
                </div>
                <div className="flex gap-2 mt-2">
                  {['On my way', 'Arrived at hospital', 'Need directions'].map(quick => (
                    <button
                      key={quick}
                      onClick={() => { setChatInput(quick); }}
                      className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {quick}
                    </button>
                  ))}
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
}
