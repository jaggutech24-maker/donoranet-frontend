import { motion } from 'framer-motion';
import { ReliabilityLevel, DonorStatus } from '../../types';

interface ReliabilityBadgeProps {
  level: ReliabilityLevel;
  score: number;
  showScore?: boolean;
}

export function ReliabilityBadge({ level, score, showScore = true }: ReliabilityBadgeProps) {
  const config = {
    HIGH: { label: 'High Reliability', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', dot: 'bg-emerald-400' },
    MEDIUM: { label: 'Medium Reliability', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', dot: 'bg-amber-400' },
    LOW: { label: 'Low Reliability', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/30', dot: 'bg-red-400' },
  }[level];

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${config.bg} ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse`} />
      {showScore ? `${score}%` : config.label}
    </div>
  );
}

interface StatusBadgeProps {
  status: DonorStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    AVAILABLE: { label: 'Available', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', dot: 'bg-emerald-400', pulse: true },
    BUSY: { label: 'Busy', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', dot: 'bg-amber-400', pulse: false },
    COMMITTED: { label: 'Committed', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30', dot: 'bg-blue-400', pulse: true },
    OFFLINE: { label: 'Offline', color: 'text-gray-400', bg: 'bg-gray-500/15 border-gray-500/30', dot: 'bg-gray-400', pulse: false },
    CRITICAL: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/30', dot: 'bg-red-400', pulse: true },
  }[status];

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${config.bg} ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${config.pulse ? 'animate-pulse' : ''}`} />
      {config.label}
    </div>
  );
}

interface BloodTypeBadgeProps {
  bloodType: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BloodTypeBadge({ bloodType, size = 'md' }: BloodTypeBadgeProps) {
  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5 font-bold',
  };

  return (
    <motion.span
      className={`inline-flex items-center rounded-lg bg-red-600/20 border border-red-500/40 text-red-400 font-semibold ${sizes[size]}`}
      whileHover={{ scale: 1.05 }}
    >
      {bloodType}
    </motion.span>
  );
}

interface GamificationBadgeProps {
  name: string;
  icon: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  size?: 'sm' | 'md';
}

export function GamificationBadge({ name, icon, rarity, size = 'md' }: GamificationBadgeProps) {
  const rarityStyles = {
    COMMON: 'border-gray-500/40 bg-gray-500/10 text-gray-400',
    RARE: 'border-blue-500/40 bg-blue-500/10 text-blue-400',
    EPIC: 'border-purple-500/40 bg-purple-500/10 text-purple-400',
    LEGENDARY: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  }[rarity];

  const sizeStyles = size === 'sm'
    ? 'w-8 h-8 text-base'
    : 'w-10 h-10 text-xl';

  return (
    <motion.div
      className={`${sizeStyles} rounded-xl border flex items-center justify-center cursor-pointer ${rarityStyles}`}
      whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
      transition={{ duration: 0.3 }}
      title={name}
    >
      {icon}
    </motion.div>
  );
}
