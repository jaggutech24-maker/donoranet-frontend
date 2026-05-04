import { useState } from 'react';
import Map, { Marker, Source, Layer, NavigationControl } from 'react-map-gl/mapbox';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio } from 'lucide-react';
import { TrackedDonor } from '../../hooks/useSimulatedRealtime';

interface RealtimeMapViewProps {
  donors: TrackedDonor[];
  searchRadius?: number;
  primaryDonorId?: string;
  backupDonorIds?: string[];
  className?: string;
  compact?: boolean;
  onDonorClick?: (donor: TrackedDonor) => void;
  selectedDonorId?: string;
  isEmergencyMode?: boolean;
}

const HOSPITAL = { lat: 40.7631, lng: -73.9553 };

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: '#10b981',
  COMMITTED: '#3b82f6',
  BUSY:      '#f59e0b',
  OFFLINE:   '#4b5563',
  CRITICAL:  '#ef4444',
};

function formatEta(seconds: number) {
  if (seconds <= 0) return 'Arrived ✅';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function RealtimeMapView({
  donors,
  searchRadius = 5,
  primaryDonorId,
  backupDonorIds = [],
  className = '',
  compact = false,
  onDonorClick,
  selectedDonorId,
  isEmergencyMode = false,
}: RealtimeMapViewProps) {
  const token = (import.meta as unknown as { env: Record<string,string> }).env.VITE_MAPBOX_TOKEN;
  const [tooltip, setTooltip] = useState<TrackedDonor | null>(null);

  const primaryDonor = donors.find(d => d.id === primaryDonorId);

  // Build GeoJSON route lines for committed donors → hospital
  const routeFeatures = donors
    .filter(d => d.status === 'COMMITTED' || backupDonorIds.includes(d.id))
    .map(d => ({
      type: 'Feature' as const,
      properties: { isPrimary: d.id === primaryDonorId },
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [d.location.lng, d.location.lat],
          [HOSPITAL.lng, HOSPITAL.lat],
        ],
      },
    }));

  const routeGeoJSON = {
    type: 'FeatureCollection' as const,
    features: routeFeatures,
  };

  // Radius circle as GeoJSON polygon (approximation)
  const circlePoints = 64;
  const kmPerDeg = 111;
  const circleCoords = Array.from({ length: circlePoints + 1 }, (_, i) => {
    const angle = (i / circlePoints) * 2 * Math.PI;
    const lat = HOSPITAL.lat + (searchRadius / kmPerDeg) * Math.sin(angle);
    const lng = HOSPITAL.lng + (searchRadius / (kmPerDeg * Math.cos(HOSPITAL.lat * Math.PI / 180))) * Math.cos(angle);
    return [lng, lat];
  });

  const radiusGeoJSON = {
    type: 'Feature' as const,
    properties: {},
    geometry: { type: 'Polygon' as const, coordinates: [circleCoords] },
  };

  if (!token || token === 'YOUR_MAPBOX_TOKEN_HERE') {
    return (
      <div className={`flex flex-col items-center justify-center rounded-2xl bg-[#080c14] border border-white/10 text-center p-10 ${className}`} style={{ minHeight: compact ? 300 : 520 }}>
        <div className="text-4xl mb-4">🗺️</div>
        <div className="text-white font-bold text-lg mb-2">Mapbox Token Required</div>
        <div className="text-gray-400 text-sm max-w-sm leading-relaxed">
          To see the real live map, add your Mapbox token to the <code className="text-red-400 bg-white/10 px-1 rounded">.env</code> file:
          <br /><br />
          <code className="text-green-400 text-xs bg-white/5 px-3 py-2 rounded-lg block">
            VITE_MAPBOX_TOKEN=pk.eyJ1Ijoixxxxxx...
          </code>
          <br />
          Get your free token at{' '}
          <a href="https://account.mapbox.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">
            account.mapbox.com
          </a>
          {' '}(no credit card needed)
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-white/10 ${className}`} style={{ minHeight: compact ? 300 : 520 }}>
      <Map
        mapboxAccessToken={token}
        initialViewState={{ longitude: HOSPITAL.lng, latitude: HOSPITAL.lat, zoom: 13.5 }}
        style={{ width: '100%', height: compact ? 300 : 520 }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        attributionControl={false}
      >
        <NavigationControl position="bottom-right" showCompass={false} />

        {/* Search radius fill */}
        <Source id="radius" type="geojson" data={radiusGeoJSON}>
          <Layer
            id="radius-fill"
            type="fill"
            paint={{ 'fill-color': '#E50914', 'fill-opacity': 0.06 }}
          />
          <Layer
            id="radius-line"
            type="line"
            paint={{ 'line-color': '#E50914', 'line-width': 1.5, 'line-dasharray': [4, 3], 'line-opacity': 0.5 }}
          />
        </Source>

        {/* Route lines */}
        <Source id="routes" type="geojson" data={routeGeoJSON}>
          <Layer
            id="route-primary"
            type="line"
            filter={['==', ['get', 'isPrimary'], true]}
            paint={{ 'line-color': '#3b82f6', 'line-width': 2.5, 'line-dasharray': [4, 2], 'line-opacity': 0.8 }}
          />
          <Layer
            id="route-backup"
            type="line"
            filter={['==', ['get', 'isPrimary'], false]}
            paint={{ 'line-color': '#f59e0b', 'line-width': 1.5, 'line-dasharray': [3, 3], 'line-opacity': 0.5 }}
          />
        </Source>

        {/* Hospital marker */}
        <Marker longitude={HOSPITAL.lng} latitude={HOSPITAL.lat} anchor="center">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-14 h-14 rounded-full bg-red-600 opacity-20 animate-ping" />
            <div className="relative z-10 w-10 h-10 rounded-full bg-[#1a0a0a] border-2 border-red-500 flex items-center justify-center shadow-lg shadow-red-900/50">
              <span className="text-lg">🏥</span>
            </div>
            <div className="absolute -top-6 whitespace-nowrap bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow">
              MANHATTAN GENERAL
            </div>
          </div>
        </Marker>

        {/* Donor markers */}
        {donors.map(donor => {
          const isPrimary = donor.id === primaryDonorId;
          const isBackup  = backupDonorIds.includes(donor.id);
          const isSelected = donor.id === selectedDonorId;
          const color = STATUS_COLORS[donor.status] || '#6b7280';
          const size = isPrimary ? 36 : isBackup ? 28 : 22;

          return (
            <Marker
              key={donor.id}
              longitude={donor.location.lng}
              latitude={donor.location.lat}
              anchor="center"
              onClick={(e: { originalEvent: MouseEvent }) => { e.originalEvent.stopPropagation(); onDonorClick?.(donor); setTooltip(tooltip?.id === donor.id ? null : donor); }}
            >
              <div
                className="relative flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                style={{ width: size, height: size }}
              >
                {/* Pulse ring */}
                {donor.status !== 'OFFLINE' && (isPrimary || donor.status === 'AVAILABLE') && (
                  <div
                    className="absolute rounded-full animate-ping opacity-30"
                    style={{ width: size + 12, height: size + 12, background: color }}
                  />
                )}
                {/* Disc */}
                <div
                  className="relative rounded-full flex items-center justify-center shadow-lg"
                  style={{
                    width: size, height: size,
                    background: '#080c14',
                    border: `${isPrimary ? 2.5 : 1.5}px solid ${color}`,
                    boxShadow: isPrimary ? `0 0 12px ${color}80` : undefined,
                    opacity: donor.status === 'OFFLINE' ? 0.4 : 1,
                  }}
                >
                  <span style={{ fontSize: isPrimary ? 14 : 10 }}>🩸</span>
                </div>

                {/* Selected ring */}
                {isSelected && (
                  <div className="absolute rounded-full border-2 border-white opacity-70 animate-pulse"
                    style={{ width: size + 8, height: size + 8 }} />
                )}

                {/* PRIMARY badge */}
                {isPrimary && (
                  <div className="absolute -top-5 whitespace-nowrap bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                    PRIMARY
                  </div>
                )}
              </div>
            </Marker>
          );
        })}

        {/* Tooltip popup */}
        {tooltip && (
          <Marker longitude={tooltip.location.lng} latitude={tooltip.location.lat} anchor="bottom" offset={[0, -20]}>
            <div className="bg-gray-900/95 border border-white/20 rounded-xl px-3 py-2 text-xs text-white shadow-xl min-w-[140px]">
              <div className="font-bold mb-0.5">{tooltip.name}</div>
              <div className="text-gray-400">{tooltip.bloodType} · {tooltip.distance}km</div>
              {tooltip.etaCountdown > 0 && (
                <div className="text-blue-400 font-semibold mt-1">ETA {formatEta(tooltip.etaCountdown)}</div>
              )}
              <div className="text-purple-400">{tooltip.matchScore}% match</div>
            </div>
          </Marker>
        )}
      </Map>

      {/* Overlay: Legend */}
      <div className="absolute top-3 left-3 z-10">
        <div className="bg-black/80 backdrop-blur-md rounded-xl px-3 py-2.5 border border-white/10 text-xs">
          <div className="flex items-center gap-2 font-bold text-white mb-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            LIVE TRACKING
          </div>
          {[
            { color: '#10b981', label: 'Available' },
            { color: '#3b82f6', label: 'Committed' },
            { color: '#f59e0b', label: 'Busy / Backup' },
            { color: '#4b5563', label: 'Offline' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
              <span className="text-gray-400">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Overlay: Radius + ETA */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <div className="bg-black/80 backdrop-blur-md rounded-xl px-3 py-2 border border-white/10 text-right">
          <div className="text-red-400 font-bold text-xs">Radius</div>
          <div className="text-white text-lg font-black">{searchRadius} km</div>
        </div>
        {primaryDonor && (
          <div className="bg-blue-950/80 backdrop-blur-md rounded-xl px-3 py-2 border border-blue-500/30">
            <div className="text-blue-400 font-bold text-xs flex items-center gap-1">
              <Radio className="w-3 h-3 animate-pulse" /> PRIMARY ETA
            </div>
            <div className="text-white font-black text-sm">{formatEta(primaryDonor.etaCountdown)}</div>
          </div>
        )}
      </div>

      {/* Bottom donor chips */}
      {!compact && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent pt-8 pb-3 px-3 z-10">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {donors.filter(d => d.status !== 'OFFLINE').slice(0, 6).map(d => (
              <button
                key={d.id}
                onClick={() => { onDonorClick?.(d); setTooltip(d); }}
                className={`flex-shrink-0 rounded-xl px-3 py-2 border transition-all hover:scale-105 text-left ${
                  d.id === primaryDonorId ? 'bg-blue-950/60 border-blue-500/50' : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="text-white text-xs font-bold whitespace-nowrap">
                  🩸 {d.name.split(' ')[0]}
                  {d.id === primaryDonorId && <span className="text-blue-400 text-[9px] ml-1">PRIMARY</span>}
                </div>
                <div className="text-gray-400 text-[10px] mt-0.5">
                  {d.distance}km · {d.isMoving ? formatEta(d.etaCountdown) : d.status}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Emergency pulse overlay */}
      <AnimatePresence>
        {isEmergencyMode && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-20"
            animate={{ opacity: [0, 0.08, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #E50914 0%, transparent 60%)' }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
