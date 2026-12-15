import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, Navigation, Volume2, Play } from 'lucide-react';
import { speechService } from '../../services/speechService';
import {
  fetchWalkingRoute,
  formatDistanceId,
  geocodePlace,
  haversineMeters,
  type GeoPoint,
  type PlaceCandidate,
  type WalkingRoute,
} from '../../services/navigationService';

interface RouteNavigationPanelProps {
  soundEnabled: boolean;
  voiceDestination?: string | null;
  onVoiceDestinationHandled?: () => void;
}

const DEFAULT_DEMO_POS: GeoPoint = { lat: -7.2654, lng: 112.7521, accuracy: 15 };

export function RouteNavigationPanel({
  soundEnabled,
  voiceDestination,
  onVoiceDestinationHandled,
}: RouteNavigationPanelProps) {
  const [userPos, setUserPos] = useState<GeoPoint | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'watching' | 'error' | 'demo'>('watching');
  const [gpsMessage, setGpsMessage] = useState('Mencari sinyal GPS real-time…');
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<PlaceCandidate[]>([]);
  const [destination, setDestination] = useState<PlaceCandidate | null>(null);
  const [route, setRoute] = useState<WalkingRoute | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState('');

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const destMarkerRef = useRef<L.CircleMarker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastSpokenStepRef = useRef<number>(-1);
  const simIndexRef = useRef<number>(0);

  const speakIfEnabled = useCallback(
    (text: string) => {
      if (soundEnabled) {
        speechService.speak(text);
      }
    },
    [soundEnabled]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [DEFAULT_DEMO_POS.lat, DEFAULT_DEMO_POS.lng],
      zoom: 15,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      userMarkerRef.current = null;
      accuracyCircleRef.current = null;
      destMarkerRef.current = null;
      routeLineRef.current = null;
    };
  }, []);

  const routeRef = useRef<WalkingRoute | null>(null);
  const stepIndexRef = useRef<number>(0);
  useEffect(() => { routeRef.current = route; }, [route]);
  useEffect(() => { stepIndexRef.current = stepIndex; }, [stepIndex]);

  const checkStepAdvance = useCallback(
    (pos: GeoPoint) => {
      const activeRoute = routeRef.current;
      const idx = stepIndexRef.current;
      if (!activeRoute || activeRoute.steps.length === 0) return;
      const current = activeRoute.steps[idx];
      if (!current) return;
      const dist = haversineMeters(pos.lat, pos.lng, current.lat, current.lng);
      if (dist <= 18 && idx < activeRoute.steps.length - 1) {
        const nextIdx = idx + 1;
        setStepIndex(nextIdx);
        if (lastSpokenStepRef.current !== nextIdx) {
          lastSpokenStepRef.current = nextIdx;
          speakIfEnabled(activeRoute.steps[nextIdx].instruction);
        }
      }
    },
    [speakIfEnabled]
  );

  // Start real-time GPS watchPosition
  const attachGpsWatcher = useCallback(() => {
    if (!('geolocation' in navigator)) {
      return null;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const next: GeoPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setUserPos(next);
        setGpsStatus('watching');
        setGpsMessage(`GPS aktif (akurasi ±${Math.round(pos.coords.accuracy)} m)`);
        checkStepAdvance(next);
      },
      (err) => {
        setGpsStatus('error');
        setUserPos((prev) => prev ?? DEFAULT_DEMO_POS);
        setGpsMessage(
          err.code === 1
            ? 'Izin lokasi ditolak; memakai posisi simulasi.'
            : 'Sinyal GPS belum tersedia; memakai posisi simulasi.'
        );
      },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }
    );
    return watchIdRef.current;
  }, [checkStepAdvance]);

  const startRealGps = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('demo');
      setUserPos(DEFAULT_DEMO_POS);
      setGpsMessage('Browser tidak mendukung GPS; memakai posisi simulasi.');
      return;
    }
    setGpsStatus('watching');
    setGpsMessage('Mencari sinyal GPS real-time…');
    attachGpsWatcher();
  }, [attachGpsWatcher]);

  useEffect(() => {
    attachGpsWatcher();
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [attachGpsWatcher]);

  // Update user marker on Leaflet map
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userPos) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.circleMarker([userPos.lat, userPos.lng], {
        radius: 8,
        color: '#ffffff',
        weight: 2.5,
        fillColor: '#4d2c00',
        fillOpacity: 1,
      }).addTo(map);
      map.setView([userPos.lat, userPos.lng], 16);
    } else {
      userMarkerRef.current.setLatLng([userPos.lat, userPos.lng]);
    }

    if (userPos.accuracy) {
      if (!accuracyCircleRef.current) {
        accuracyCircleRef.current = L.circle([userPos.lat, userPos.lng], {
          radius: Math.min(userPos.accuracy, 120),
          color: '#c08a42',
          weight: 1,
          fillColor: '#c08a42',
          fillOpacity: 0.14,
        }).addTo(map);
      } else {
        accuracyCircleRef.current.setLatLng([userPos.lat, userPos.lng]);
        accuracyCircleRef.current.setRadius(Math.min(userPos.accuracy, 120));
      }
    }
  }, [userPos]);

  // Draw route & destination on Leaflet map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }
    if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }

    if (destination) {
      destMarkerRef.current = L.circleMarker([destination.lat, destination.lng], {
        radius: 8,
        color: '#ffffff',
        weight: 2.5,
        fillColor: '#b91c1c',
        fillOpacity: 1,
      })
        .bindPopup(destination.name)
        .addTo(map);
    }

    if (route && route.coordinates.length > 0) {
      routeLineRef.current = L.polyline(route.coordinates, {
        color: '#4d2c00',
        weight: 5,
        opacity: 0.85,
      }).addTo(map);
      map.fitBounds(routeLineRef.current.getBounds(), { padding: [36, 36] });
    }
  }, [destination, route]);

  const startRouteTo = useCallback(
    async (place: PlaceCandidate) => {
      const origin = userPos ?? DEFAULT_DEMO_POS;
      setDestination(place);
      setCandidates([]);
      setLoadingRoute(true);
      setRouteError('');
      try {
        const walking = await fetchWalkingRoute(origin, { lat: place.lat, lng: place.lng });
        setRoute(walking);
        setStepIndex(0);
        simIndexRef.current = 0;
        lastSpokenStepRef.current = 0;

        const mins = Math.max(1, Math.round(walking.totalDurationSeconds / 60));
        const firstStep = walking.steps[0]?.instruction ?? '';
        const summary = `Rute ke ${place.name} ditemukan, jarak ${formatDistanceId(
          walking.totalDistanceMeters
        )}, perkiraan ${mins} menit jalan kaki. ${firstStep}`;
        speakIfEnabled(summary);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal membuat rute.';
        setRouteError(msg);
        speakIfEnabled(msg);
      } finally {
        setLoadingRoute(false);
      }
    },
    [userPos, speakIfEnabled]
  );

  const handleSearch = useCallback(
    async (searchQuery: string) => {
      const clean = searchQuery.trim();
      if (!clean) return;
      setLoadingRoute(true);
      setRouteError('');
      try {
        const results = await geocodePlace(clean, userPos ?? DEFAULT_DEMO_POS);
        if (results.length === 0) {
          const msg = `Lokasi "${clean}" tidak ditemukan. Coba nama tempat yang lebih spesifik.`;
          setRouteError(msg);
          speakIfEnabled(msg);
          setCandidates([]);
        } else if (results.length === 1) {
          await startRouteTo(results[0]);
        } else {
          setCandidates(results);
          await startRouteTo(results[0]);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Pencarian lokasi gagal.';
        setRouteError(msg);
        speakIfEnabled(msg);
      } finally {
        setLoadingRoute(false);
      }
    },
    [userPos, startRouteTo, speakIfEnabled]
  );

  // Handle voice destination passed from CameraVisionSimulator
  useEffect(() => {
    if (!voiceDestination) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setQuery(voiceDestination);
      handleSearch(voiceDestination);
      onVoiceDestinationHandled?.();
    });
    return () => {
      active = false;
    };
  }, [voiceDestination, handleSearch, onVoiceDestinationHandled]);

  const simulateNextStep = () => {
    if (!route || route.coordinates.length === 0) return;
    const nextCoordIdx = Math.min(
      simIndexRef.current + Math.max(1, Math.floor(route.coordinates.length / Math.max(3, route.steps.length))),
      route.coordinates.length - 1
    );
    simIndexRef.current = nextCoordIdx;
    const [lat, lng] = route.coordinates[nextCoordIdx];
    const nextPos: GeoPoint = { lat, lng, accuracy: 8 };
    setGpsStatus('demo');
    setGpsMessage('Simulasi pergerakan GPS aktif');
    setUserPos(nextPos);
    checkStepAdvance(nextPos);
  };

  const activeStep = route?.steps[stepIndex];
  const distToNext =
    activeStep && userPos
      ? haversineMeters(userPos.lat, userPos.lng, activeStep.lat, activeStep.lng)
      : null;

  return (
    <div className="mt-5 pt-5 border-t border-[#ece2d4] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#4d2c00]">
          <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="text-[14px] font-bold">Navigasi Rute GPS &amp; Leaflet</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-[12px] font-medium px-2.5 py-1 rounded-full border ${
              gpsStatus === 'watching'
                ? 'bg-[#eef6ea] text-[#285e22] border-[#c8e0bd]'
                : 'bg-[#f6efe3] text-[#6d5940] border-[#e5d9c8]'
            }`}
          >
            {gpsMessage}
          </span>
          <button
            type="button"
            onClick={startRealGps}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dccbb2] bg-white text-[12px] font-semibold text-[#4d2c00] hover:bg-[#f6efe3]"
            aria-label="Perbarui posisi GPS"
          >
            <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GPS</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch(query);
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <label htmlFor="route-dest-input" className="sr-only">
          Tujuan navigasi
        </label>
        <input
          id="route-dest-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ketik tujuan (mis. Stasiun Gubeng, Masjid Agung)…"
          className="flex-1 min-h-[42px] px-3.5 py-2 rounded-lg border border-[#dccbb2] bg-white text-[14px] text-[#261806] placeholder:text-[#8c785c]"
        />
        <button
          type="submit"
          disabled={loadingRoute || !query.trim()}
          className="min-h-[42px] px-4 py-2 rounded-lg bg-[#4d2c00] text-white text-[13px] font-semibold hover:bg-[#3a2100] disabled:opacity-50"
        >
          {loadingRoute ? 'Mencari…' : 'Cari Rute'}
        </button>
      </form>

      {candidates.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {candidates.slice(0, 3).map((c) => (
            <button
              key={`${c.lat}-${c.lng}`}
              type="button"
              onClick={() => startRouteTo(c)}
              className={`px-2.5 py-1 rounded-full text-[12px] border transition-colors ${
                destination?.lat === c.lat && destination?.lng === c.lng
                  ? 'bg-[#4d2c00] text-white border-[#4d2c00]'
                  : 'bg-white text-[#6d5940] border-[#e5d9c8] hover:border-[#c08a42]'
              }`}
            >
              <MapPin className="w-3 h-3 inline mr-1" aria-hidden="true" />
              {c.name}
            </button>
          ))}
        </div>
      )}

      {routeError && (
        <p className="text-[13px] text-[#991b1b] bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3 py-2">
          {routeError}
        </p>
      )}

      <div
        ref={mapContainerRef}
        className="w-full h-[240px] sm:h-[280px] rounded-xl border border-[#e5d9c8] overflow-hidden z-0"
        aria-label="Peta rute navigasi Leaflet"
      />

      {route && activeStep && (
        <div className="rounded-xl border border-[#e5d9c8] bg-white p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6d5940]">
            <span>
              Total: <strong className="text-[#261806]">{formatDistanceId(route.totalDistanceMeters)}</strong>{' '}
              ({Math.max(1, Math.round(route.totalDurationSeconds / 60))} mnt)
            </span>
            <span>
              Langkah {stepIndex + 1} / {route.steps.length}
              {distToNext !== null ? ` • ${formatDistanceId(distToNext)} lagi` : ''}
            </span>
          </div>
          <p className="text-[14px] font-semibold text-[#261806]">{activeStep.instruction}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => speakIfEnabled(activeStep.instruction)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dccbb2] bg-[#fcfaf6] text-[12px] font-semibold text-[#4d2c00] hover:bg-[#f6efe3]"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bacakan Arah</span>
            </button>
            <button
              type="button"
              onClick={simulateNextStep}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dccbb2] bg-[#fcfaf6] text-[12px] font-semibold text-[#4d2c00] hover:bg-[#f6efe3]"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simulasi Langkah</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
