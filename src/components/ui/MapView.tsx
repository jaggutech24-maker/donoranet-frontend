import { motion } from 'framer-motion';
import { Donor } from '../../types';


interface MapViewProps {
  donors: Donor[];
  searchRadius?: number;
  showRoute?: boolean;
  primaryDonorId?: string;
  className?: string;
  compact?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: '#10b981',
  BUSY: '#f59e0b',
  COMMITTED: '#3b82f6',
  OFFLINE: '#6b7280',
  CRITICAL: '#ef4444',
};

export function MapView({ donors, searchRadius = 10, showRoute = false, primaryDonorId, className = '', compact = false }: MapViewProps) {
  // Simulated map using SVG with city grid pattern
  const mapWidth = 700;
  const mapHeight = compact ? 300 : 480;
  const centerX = mapWidth / 2;
  const centerY = mapHeight / 2;
  const kmToPixel = compact ? 18 : 28;

  const hospitalX = centerX;
  const hospitalY = centerY;

  const donorPositions = donors.map(d => ({
    ...d,
    x: centerX + (d.location.lng - (-73.9553)) * kmToPixel * 25,
    y: centerY - (d.location.lat - 40.7631) * kmToPixel * 40,
  }));

  const primaryDonor = donorPositions.find(d => d.id === primaryDonorId);

  return (
    <div className={`relative rounded-2xl overflow-hidden bg-[#0d1117] border border-white/10 ${className}`}>
      {/* Dark map grid */}
      <svg width="100%" height={mapHeight} viewBox={`0 0 ${mapWidth} ${mapHeight}`} className="absolute inset-0">
        <defs>
          <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1a2030" strokeWidth="0.5" />
          </pattern>
          <pattern id="mapGridLarge" width="200" height="200" patternUnits="userSpaceOnUse">
            <path d="M 200 0 L 0 0 0 200" fill="none" stroke="#1e2a40" strokeWidth="1" />
          </pattern>
          <radialGradient id="mapVignette" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="100%" stopColor="#0a0a10" stopOpacity="0.6" />
          </radialGradient>
          <filter id="markerGlow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" opacity="0.8" />
          </marker>
        </defs>

        {/* Map background */}
        <rect width={mapWidth} height={mapHeight} fill="#0d1117" />
        <rect width={mapWidth} height={mapHeight} fill="url(#mapGrid)" />
        <rect width={mapWidth} height={mapHeight} fill="url(#mapGridLarge)" />

        {/* City blocks simulation */}
        {[...Array(6)].map((_, i) => (
          <g key={i}>
            <rect x={100 + i * 90} y={50} width={60} height={30} fill="#131924" rx="3" />
            <rect x={120 + i * 80} y={120} width={70} height={20} fill="#131924" rx="3" />
            <rect x={80 + i * 100} y={200} width={50} height={40} fill="#131924" rx="3" />
            <rect x={110 + i * 85} y={280} width={65} height={25} fill="#131924" rx="3" />
            <rect x={95 + i * 90} y={380} width={55} height={35} fill="#131924" rx="3" />
          </g>
        ))}

        {/* Road lines */}
        {[100, 200, 300, 400].map(y => (
          <line key={y} x1={0} y1={y} x2={mapWidth} y2={y} stroke="#1c2540" strokeWidth="8" opacity="0.6" />
        ))}
        {[100, 200, 300, 400, 500, 600].map(x => (
          <line key={x} x1={x} y1={0} x2={x} y2={mapHeight} stroke="#1c2540" strokeWidth="6" opacity="0.6" />
        ))}

        {/* Search radius rings */}
        <motion.circle
          cx={hospitalX} cy={hospitalY}
          r={(searchRadius / 2) * kmToPixel * 2.5}
          fill="none" stroke="#E50914" strokeWidth="1.5" strokeDasharray="6 4"
          opacity="0.4"
          animate={{ scale: [1, 1.02, 1], opacity: [0.4, 0.25, 0.4] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <circle cx={hospitalX} cy={hospitalY} r={(searchRadius / 2) * kmToPixel * 2.5}
          fill="#E50914" fillOpacity="0.04" />

        {/* Route line to primary donor */}
        {showRoute && primaryDonor && (
          <motion.line
            x1={primaryDonor.x} y1={primaryDonor.y}
            x2={hospitalX} y2={hospitalY}
            stroke="#3b82f6" strokeWidth="2.5" strokeDasharray="8 4"
            opacity="0.7"
            markerEnd="url(#arrowhead)"
            animate={{ strokeDashoffset: [0, -24] }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Donor markers */}
        {donorPositions.map((donor) => {
          const isPrimary = donor.id === primaryDonorId;
          const color = STATUS_COLORS[donor.status] || '#6b7280';
          return (
            <g key={donor.id} filter={isPrimary ? 'url(#markerGlow)' : ''}>
              {/* Pulse ring for available donors */}
              {(donor.status === 'AVAILABLE' || isPrimary) && (
                <motion.circle
                  cx={donor.x} cy={donor.y}
                  r={isPrimary ? 22 : 16}
                  fill={color} fillOpacity="0.15"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: isPrimary ? 1.5 : 2.5, repeat: Infinity, delay: Math.random() * 2 }}
                />
              )}

              {/* Marker background */}
              <circle cx={donor.x} cy={donor.y} r={isPrimary ? 14 : 10} fill="#0d1117" stroke={color} strokeWidth={isPrimary ? 2.5 : 1.5} />

              {/* Blood drop icon */}
              <text x={donor.x} y={donor.y + 4} textAnchor="middle" fontSize={isPrimary ? 12 : 9} fill={color}>🩸</text>

              {/* Name label for primary */}
              {isPrimary && (
                <g>
                  <rect x={donor.x - 35} y={donor.y - 32} width={70} height={16} rx="4" fill="#0d1117" stroke={color} strokeWidth="1" opacity="0.95" />
                  <text x={donor.x} y={donor.y - 20} textAnchor="middle" fontSize="8" fill={color} fontWeight="bold">{donor.name.split(' ')[0]}</text>
                </g>
              )}
            </g>
          );
        })}

        {/* Hospital marker */}
        <g filter="url(#markerGlow)">
          <motion.circle
            cx={hospitalX} cy={hospitalY} r={28}
            fill="#E50914" fillOpacity="0.15"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <circle cx={hospitalX} cy={hospitalY} r={18} fill="#1a0a0a" stroke="#E50914" strokeWidth="2.5" />
          <text x={hospitalX} y={hospitalY + 6} textAnchor="middle" fontSize="18" fill="white">🏥</text>
          <rect x={hospitalX - 40} y={hospitalY - 42} width={80} height={20} rx="5" fill="#E50914" opacity="0.9" />
          <text x={hospitalX} y={hospitalY - 27} textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">HOSPITAL</text>
        </g>

        {/* Vignette overlay */}
        <rect width={mapWidth} height={mapHeight} fill="url(#mapVignette)" />
      </svg>

      {/* Map overlay UI */}
      <div className="absolute top-3 left-3 flex flex-col gap-2">
        <div className="bg-black/70 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10 text-xs text-gray-300">
          <div className="font-bold text-white mb-1">Map Legend</div>
          {[
            { color: STATUS_COLORS.AVAILABLE, label: 'Available' },
            { color: STATUS_COLORS.COMMITTED, label: 'Committed' },
            { color: STATUS_COLORS.BUSY, label: 'Busy' },
            { color: STATUS_COLORS.OFFLINE, label: 'Offline' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute top-3 right-3">
        <div className="bg-black/70 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10 text-xs">
          <div className="text-red-400 font-bold">Search Radius</div>
          <div className="text-white text-sm font-bold">{searchRadius} km</div>
        </div>
      </div>

      {/* Bottom donor list compact */}
      {!compact && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {donors.filter(d => d.status !== 'OFFLINE').slice(0, 5).map(donor => (
              <div key={donor.id} className="flex-shrink-0 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10">
                <div className="text-white text-xs font-bold whitespace-nowrap">{donor.name.split(' ')[0]}</div>
                <div className="text-gray-400 text-xs">{donor.distance}km · {donor.eta}min</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
