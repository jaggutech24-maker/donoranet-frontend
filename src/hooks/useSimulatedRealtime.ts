import { useState, useEffect, useRef, useCallback } from 'react';
import { Donor, Location } from '../types';

export interface TrackedDonor extends Donor {
  trail: Location[];         // last N positions for route drawing
  heading: number;           // degrees 0-360
  speed: number;             // km/h simulated
  isMoving: boolean;
  lastPingMs: number;        // timestamp of last simulated ping
  etaCountdown: number;      // seconds remaining
}

const HOSPITAL_LAT = 40.7631;
const HOSPITAL_LNG = -73.9553;

function lerpLat(a: number, b: number, t: number) { return a + (b - a) * t; }
function lerpLng(a: number, b: number, t: number) { return a + (b - a) * t; }

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function headingDeg(fromLat: number, fromLng: number, toLat: number, toLng: number) {
  const dLng = toLng - fromLng;
  const y = Math.sin(dLng) * Math.cos(toLat);
  const x = Math.cos(fromLat) * Math.sin(toLat) - Math.sin(fromLat) * Math.cos(toLat) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

export function useSimulatedRealtime(donors: Donor[], tickMs = 2000) {
  const [tracked, setTracked] = useState<TrackedDonor[]>(() =>
    donors.map(d => ({
      ...d,
      trail: [d.location],
      heading: headingDeg(d.location.lat, d.location.lng, HOSPITAL_LAT, HOSPITAL_LNG),
      speed: d.status === 'COMMITTED' ? 30 + Math.random() * 20 : 0,
      isMoving: d.status === 'COMMITTED',
      lastPingMs: Date.now(),
      etaCountdown: (d.eta ?? 0) * 60,
    }))
  );

  const frameRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tick = useCallback(() => {
    setTracked(prev =>
      prev.map(donor => {
        const now = Date.now();

        // Offline donors: random ping dropout
        if (donor.status === 'OFFLINE') {
          return { ...donor, lastPingMs: now - 30000 - Math.random() * 60000 };
        }

        // Committed donors move toward hospital
        if (donor.status === 'COMMITTED') {
          const dist = distanceKm(donor.location.lat, donor.location.lng, HOSPITAL_LAT, HOSPITAL_LNG);
          if (dist < 0.05) {
            // Arrived
            return {
              ...donor,
              status: 'COMMITTED' as const,
              isMoving: false,
              etaCountdown: 0,
              lastPingMs: now,
            };
          }
          const stepKm = (donor.speed / 3600) * (tickMs / 1000);
          const t = Math.min(stepKm / dist, 1);
          const newLat = lerpLat(donor.location.lat, HOSPITAL_LAT, t);
          const newLng = lerpLng(donor.location.lng, HOSPITAL_LNG, t);
          const newLocation: Location = { lat: newLat, lng: newLng, address: donor.location.address, city: donor.location.city };
          const trail = [...donor.trail.slice(-12), newLocation];
          const newDist = distanceKm(newLat, newLng, HOSPITAL_LAT, HOSPITAL_LNG);
          const etaSeconds = Math.max(0, Math.round((newDist / (donor.speed / 3.6))));
          return {
            ...donor,
            location: newLocation,
            trail,
            heading: headingDeg(newLat, newLng, HOSPITAL_LAT, HOSPITAL_LNG),
            distance: parseFloat(newDist.toFixed(2)),
            eta: Math.ceil(etaSeconds / 60),
            etaCountdown: etaSeconds,
            isMoving: true,
            lastPingMs: now,
          };
        }

        // Available donors: gentle idle drift
        if (donor.status === 'AVAILABLE') {
          const drift = 0.0002;
          const newLat = donor.location.lat + (Math.random() - 0.5) * drift;
          const newLng = donor.location.lng + (Math.random() - 0.5) * drift;
          const newLocation: Location = { ...donor.location, lat: newLat, lng: newLng };
          return {
            ...donor,
            location: newLocation,
            trail: [...donor.trail.slice(-6), newLocation],
            lastPingMs: now,
          };
        }

        return { ...donor, lastPingMs: now };
      })
    );
  }, [tickMs]);

  useEffect(() => {
    frameRef.current = setInterval(tick, tickMs);
    return () => { if (frameRef.current) clearInterval(frameRef.current); };
  }, [tick, tickMs]);

  // Expose setter so store can commit a donor
  const commitDonor = useCallback((donorId: string) => {
    setTracked(prev =>
      prev.map(d =>
        d.id === donorId
          ? { ...d, status: 'COMMITTED' as const, isMoving: true, speed: 35 + Math.random() * 15 }
          : d
      )
    );
  }, []);

  const setDonorOffline = useCallback((donorId: string) => {
    setTracked(prev =>
      prev.map(d =>
        d.id === donorId ? { ...d, status: 'OFFLINE' as const, isMoving: false } : d
      )
    );
  }, []);

  return { tracked, commitDonor, setDonorOffline };
}
