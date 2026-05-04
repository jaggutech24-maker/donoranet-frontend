import { motion } from 'framer-motion';
import { Heart, Zap, Shield, MapPin, Users, Clock, ChevronRight, Activity, Star } from 'lucide-react';
import { PulseButton, Button } from '../ui/Button';
import { ECGAnimation } from '../ui/ECGAnimation';
import { GlassCard } from '../ui/Card';
import { LiveIndicator } from '../ui/LiveIndicator';
import { Page } from '../../store/appStore';

interface LandingPageProps {
  onNavigate: (page: Page) => void;
  onDeclareEmergency: () => void;
  livesSaved: number;
  availableDonors: number;
}

const FEATURES = [
  {
    icon: Zap, title: 'Instant Matching', color: 'from-red-600 to-red-800',
    desc: 'AI-powered donor matching in under 30 seconds based on blood type, distance, and reliability score.',
  },
  {
    icon: Shield, title: 'Reliability Score', color: 'from-blue-600 to-blue-800',
    desc: 'Each donor has a dynamic reliability score ensuring you get the most committed donors first.',
  },
  {
    icon: MapPin, title: 'Live GPS Tracking', color: 'from-emerald-600 to-emerald-800',
    desc: 'Real-time donor location tracking with ETA updates and route visualization on dark map.',
  },
  {
    icon: Users, title: 'Multi-Donor Backup', color: 'from-purple-600 to-purple-800',
    desc: 'Top 5 donors notified simultaneously. Auto-reassignment if primary donor fails.',
  },
  {
    icon: Clock, title: 'Drop-off Detection', color: 'from-amber-600 to-amber-800',
    desc: 'Smart inactivity detection with instant fallback trigger to backup donors.',
  },
  {
    icon: Activity, title: 'Smart Radius Expansion', color: 'from-pink-600 to-pink-800',
    desc: 'Automatically expands search radius 5km → 10km → 20km when no donors found.',
  },
];

const STATS = [
  { value: '94.2%', label: 'Success Rate', color: 'text-emerald-400' },
  { value: '<7min', label: 'Avg Response', color: 'text-blue-400' },
  { value: '8,700+', label: 'Verified Donors', color: 'text-red-400' },
  { value: '1,847', label: 'Lives Saved', color: 'text-amber-400' },
];

const TESTIMONIALS = [
  { name: 'Dr. Sarah Chen', role: 'Emergency Director, NYC General', text: 'DonoraNet reduced our critical blood shortage response time from 40 minutes to under 8 minutes. This platform genuinely saves lives.', rating: 5 },
  { name: 'Marcus Reeves', role: 'Verified Donor · O- · 23 donations', text: 'The commitment system keeps me accountable. I\'ve never felt more connected to the impact I\'m making. My reliability score is at 96%.', rating: 5 },
  { name: 'Dr. Kofi Mensah', role: 'Trauma Surgeon, Metro Hospital', text: 'The backup donor system is brilliant. When our primary donor had car trouble, a backup was auto-assigned within 90 seconds.', rating: 5 },
];

export function LandingPage({ onNavigate, onDeclareEmergency, livesSaved, availableDonors }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#0B0B0F] overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-radial from-red-950/30 via-transparent to-transparent" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(139,0,0,0.25) 0%, transparent 70%)' }} />
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-900/10 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.15, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-red-800/8 rounded-full blur-3xl"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.1, 0.2] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
        </div>

        {/* ECG Line at top */}
        <div className="absolute top-0 left-0 right-0 opacity-30">
          <ECGAnimation width={1200} height={60} color="#E50914" speed={5} className="w-full" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <LiveIndicator label="SYSTEM ONLINE" color="green" size="md" />
            <span className="text-gray-500 text-sm mx-2">•</span>
            <span className="text-gray-400 text-sm">
              <span className="text-emerald-400 font-bold">{availableDonors}</span> donors available now
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black text-white leading-[0.95] tracking-tight mb-4">
              When Every
              <br />
              <motion.span
                className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-400 to-red-600"
                animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                transition={{ duration: 5, repeat: Infinity }}
              >
                Second Matters
              </motion.span>
            </h1>
          </motion.div>

          <motion.p
            className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            DonoraNet instantly connects emergency blood requests to verified, reliable donors.
            Real-time matching. Live tracking. Zero drop-offs. <span className="text-red-400 font-semibold">Lives saved.</span>
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <PulseButton onClick={onDeclareEmergency}>
              <Zap className="w-6 h-6" />
              Declare Emergency
            </PulseButton>
            <Button variant="ghost" size="lg" onClick={() => onNavigate('dashboard')} icon={<Activity className="w-5 h-5" />}>
              View Dashboard
            </Button>
          </motion.div>

          {/* Live stats bar */}
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            {STATS.map(({ value, label, color }) => (
              <GlassCard key={label} className="p-4 text-center">
                <div className={`text-2xl font-black ${color}`}>{value}</div>
                <div className="text-gray-500 text-xs mt-1">{label}</div>
              </GlassCard>
            ))}
          </motion.div>
        </div>

        {/* ECG Line at bottom */}
        <div className="absolute bottom-0 left-0 right-0 opacity-20">
          <ECGAnimation width={1200} height={50} color="#E50914" speed={4} className="w-full" />
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronRight className="w-5 h-5 text-gray-600 rotate-90" />
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-red-400 text-sm font-bold tracking-widest uppercase mb-3">Advanced Problem-Solving</div>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">Built for the Critical Moment</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Every feature exists for one reason: ensuring a verified donor reaches the patient in time.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, color, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <GlassCard className="p-6 h-full" hover>
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-base mb-2">{title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white/2">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-red-400 text-sm font-bold tracking-widest uppercase mb-3">How It Works</div>
            <h2 className="text-4xl font-black text-white">From Crisis to Relief in Minutes</h2>
          </motion.div>

          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-red-600/50 via-red-600/20 to-transparent" />
            {[
              { step: '01', title: 'Hospital Raises Emergency', desc: 'One click to declare a blood emergency with patient details, blood type needed, and urgency level.', time: '< 10 seconds' },
              { step: '02', title: 'AI Matches Top 5 Donors', desc: 'Algorithm scores all nearby donors on blood type compatibility, distance, reliability score, and past behavior.', time: '< 30 seconds' },
              { step: '03', title: 'Simultaneous Notification', desc: 'All top 5 matched donors receive priority push alerts. First to confirm gets primary assignment.', time: '< 2 minutes' },
              { step: '04', title: 'Commitment Lock & Tracking', desc: 'Accepted donor enters Committed Mode. Real-time GPS tracking begins. ETA displayed to hospital.', time: 'Instant' },
              { step: '05', title: 'Smart Backup System', desc: 'If primary donor goes offline or cancels, backup donor is auto-assigned within seconds. Zero gaps.', time: '< 90 seconds' },
              { step: '06', title: 'Donation Complete', desc: 'Hospital confirms receipt. Donor earns points, reliability score updates, badges awarded.', time: 'Life Saved ❤️' },
            ].map(({ step, title, desc, time }, i) => (
              <motion.div
                key={step}
                className="flex gap-6 mb-10 pl-4"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-600/20 border-2 border-red-600/50 flex items-center justify-center text-red-400 font-black text-xs ml-3">
                  {step}
                </div>
                <div className="flex-1 bg-white/4 rounded-2xl border border-white/8 p-5">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-white font-bold">{title}</h3>
                    <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full whitespace-nowrap ml-3">{time}</span>
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-red-400 text-sm font-bold tracking-widest uppercase mb-3">Trusted By</div>
            <h2 className="text-4xl font-black text-white">Real Stories, Real Impact</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, text, rating }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <GlassCard className="p-6 h-full" glow={i === 1}>
                  <div className="flex mb-3">
                    {[...Array(rating)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed mb-4">"{text}"</p>
                  <div className="border-t border-white/10 pt-4">
                    <div className="text-white font-semibold text-sm">{name}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{role}</div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="relative p-12 rounded-3xl bg-gradient-to-br from-red-950/40 to-transparent border border-red-800/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-radial opacity-30" style={{ background: 'radial-gradient(ellipse at center, rgba(139,0,0,0.4) 0%, transparent 70%)' }} />
            <div className="relative z-10">
              <motion.div
                className="text-6xl mb-6"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                🩸
              </motion.div>
              <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
                {livesSaved.toLocaleString()} Lives Saved
              </h2>
              <p className="text-gray-400 mb-8 text-lg">Join the network. Every donor makes the difference between life and death.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <PulseButton onClick={() => onNavigate('donor')}>
                  <Heart className="w-5 h-5" />
                  Become a Donor
                </PulseButton>
                <Button variant="outline" size="lg" onClick={() => onNavigate('hospital')}>
                  Hospital Registration
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 py-8 px-6 text-center text-gray-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Activity className="w-4 h-4 text-red-600" />
          <span className="text-white font-bold">DonoraNet</span>
        </div>
        <p>Real-time emergency blood donor coordination — When Every Second Matters</p>
      </footer>
    </div>
  );
}
