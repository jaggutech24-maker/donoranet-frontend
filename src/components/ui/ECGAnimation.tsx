import { motion } from 'framer-motion';

interface ECGAnimationProps {
  color?: string;
  height?: number;
  width?: number;
  className?: string;
  speed?: number;
}

export function ECGAnimation({ color = '#E50914', height = 60, width = 400, className = '', speed = 3 }: ECGAnimationProps) {
  const ecgPath = `M0,${height / 2} L${width * 0.1},${height / 2} L${width * 0.15},${height / 2} L${width * 0.18},${height * 0.1} L${width * 0.22},${height * 0.95} L${width * 0.25},${height / 2} L${width * 0.35},${height / 2} L${width * 0.4},${height / 2} L${width * 0.43},${height * 0.15} L${width * 0.47},${height * 0.9} L${width * 0.5},${height / 2} L${width * 0.6},${height / 2} L${width * 0.65},${height / 2} L${width * 0.68},${height * 0.1} L${width * 0.72},${height * 0.95} L${width * 0.75},${height / 2} L${width},${height / 2}`;

  const totalLength = 900;

  return (
    <div className={`overflow-hidden ${className}`}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
        <defs>
          <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0" />
            <stop offset="50%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <filter id="ecgGlow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background dim line */}
        <path d={ecgPath} stroke={color} strokeWidth="1" opacity="0.15" strokeLinecap="round" strokeLinejoin="round" />

        {/* Animated ECG line */}
        <motion.path
          d={ecgPath}
          stroke="url(#ecgGrad)"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#ecgGlow)"
          strokeDasharray={totalLength}
          animate={{ strokeDashoffset: [-totalLength, totalLength * 2] }}
          transition={{ duration: speed, repeat: Infinity, ease: 'linear' }}
        />
      </svg>
    </div>
  );
}

export function HeartbeatLine({ className = '' }: { className?: string }) {
  return (
    <div className={`w-full ${className}`}>
      <ECGAnimation width={800} height={80} color="#E50914" speed={4} className="w-full" />
    </div>
  );
}

export function MiniECG({ className = '' }: { className?: string }) {
  return <ECGAnimation width={120} height={30} color="#E50914" speed={2} className={className} />;
}
