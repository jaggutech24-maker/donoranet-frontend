import { motion } from 'framer-motion';

interface LiveIndicatorProps {
  label?: string;
  color?: 'red' | 'green' | 'blue' | 'amber';
  size?: 'sm' | 'md' | 'lg';
}

export function LiveIndicator({ label = 'LIVE', color = 'red', size = 'md' }: LiveIndicatorProps) {
  const colorMap = {
    red: { dot: 'bg-red-500', ring: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/30 bg-red-500/10' },
    green: { dot: 'bg-emerald-500', ring: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/30 bg-emerald-500/10' },
    blue: { dot: 'bg-blue-500', ring: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500/30 bg-blue-500/10' },
    amber: { dot: 'bg-amber-500', ring: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/30 bg-amber-500/10' },
  }[color];

  const sizeMap = {
    sm: { dot: 'w-1.5 h-1.5', ring: 'w-3 h-3', text: 'text-xs px-2 py-0.5' },
    md: { dot: 'w-2 h-2', ring: 'w-4 h-4', text: 'text-xs px-2.5 py-1' },
    lg: { dot: 'w-2.5 h-2.5', ring: 'w-5 h-5', text: 'text-sm px-3 py-1.5' },
  }[size];

  return (
    <div className={`inline-flex items-center gap-2 rounded-full border ${colorMap.border} ${sizeMap.text}`}>
      <div className="relative flex items-center justify-center">
        <motion.span
          className={`absolute ${sizeMap.ring} rounded-full ${colorMap.ring} opacity-30`}
          animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
        />
        <span className={`${sizeMap.dot} rounded-full ${colorMap.dot}`} />
      </div>
      <span className={`font-bold tracking-wider ${colorMap.text}`}>{label}</span>
    </div>
  );
}

interface EmergencyFlashProps {
  message: string;
  show: boolean;
}

export function EmergencyFlash({ message, show }: EmergencyFlashProps) {
  if (!show) return null;
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-50 bg-red-600/95 backdrop-blur-sm py-2 px-6"
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -60, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-center gap-3">
        <motion.span
          className="text-white font-bold text-sm"
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        >
          🚨 EMERGENCY ALERT
        </motion.span>
        <span className="text-red-200 text-sm">{message}</span>
      </div>
    </motion.div>
  );
}

interface PulsingDotProps {
  color?: string;
  size?: number;
}

export function PulsingDot({ color = 'bg-red-500', size = 2 }: PulsingDotProps) {
  return (
    <div className="relative inline-flex items-center justify-center">
      <motion.span
        className={`absolute rounded-full ${color} opacity-40`}
        style={{ width: size * 2.5 * 4, height: size * 2.5 * 4 }}
        animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <span
        className={`rounded-full ${color}`}
        style={{ width: size * 4, height: size * 4 }}
      />
    </div>
  );
}
