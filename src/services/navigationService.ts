export interface GeoPoint {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface PlaceCandidate {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  lat: number;
  lng: number;
}

export interface WalkingRoute {
  coordinates: [number, number][]; // [lat, lng] pairs for Leaflet
  totalDistanceMeters: number;
  totalDurationSeconds: number;
  steps: RouteStep[];
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistanceId(meters: number): string {
  if (meters < 1000) return `${Math.max(1, Math.round(meters))} meter`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} kilometer`;
}

function translateModifier(mod?: string): string {
  switch (mod) {
    case 'left':
      return 'ke kiri';
    case 'right':
      return 'ke kanan';
    case 'slight left':
      return 'agak ke kiri';
    case 'slight right':
      return 'agak ke kanan';
    case 'sharp left':
      return 'tajam ke kiri';
    case 'sharp right':
      return 'tajam ke kanan';
    case 'uturn':
      return 'putar balik';
    case 'straight':
    default:
      return 'lurus';
  }
}

function buildStepInstruction(
  type: string,
  modifier: string | undefined,
  streetName: string,
  distanceMeters: number
): string {
  const road = streetName ? ` ke ${streetName}` : '';
  const distText = distanceMeters >= 15 ? ` sejauh ${formatDistanceId(distanceMeters)}` : '';

  if (type === 'depart') {
    return `Mulai berjalan ${translateModifier(modifier)}${road}${distText}.`;
  }
  if (type === 'arrive') {
    return 'Anda telah tiba di lokasi tujuan.';
  }
  if (type === 'roundabout' || type === 'rotary') {
    return `Masuk bundaran lalu ambil arah ${translateModifier(modifier)}${road}.`;
  }
  if (type === 'turn' || type === 'end of road' || type === 'fork') {
    return `Belok ${translateModifier(modifier)}${road}${distText}.`;
  }
  if (type === 'continue' || type === 'new name') {
    return `Tetap ${translateModifier(modifier)}${road}${distText}.`;
  }
  return `Lanjut ${translateModifier(modifier)}${road}${distText}.`;
}

export async function geocodePlace(
  query: string,
  near?: GeoPoint | null
): Promise<PlaceCandidate[]> {
  const clean = query.trim();
  if (!clean) return [];

  const params = new URLSearchParams({
    format: 'json',
    limit: '5',
    q: clean,
    'accept-language': 'id',
  });

  if (near) {
    const delta = 0.25;
    params.set(
      'viewbox',
      `${near.lng - delta},${near.lat + delta},${near.lng + delta},${near.lat - delta}`
    );
  }

  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Pencarian lokasi gagal (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as Array<{
    display_name: string;
    lat: string;
    lon: string;
  }>;

  return data.map((item) => {
    const parts = item.display_name.split(',');
    return {
      name: parts[0]?.trim() || item.display_name,
      displayName: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
    };
  });
}

export async function fetchWalkingRoute(
  from: GeoPoint,
  to: GeoPoint
): Promise<WalkingRoute> {
  const url =
    `https://router.project-osrm.org/route/v1/foot/` +
    `${from.lng},${from.lat};${to.lng},${to.lat}` +
    `?overview=full&geometries=geojson&steps=true`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Gagal menghitung rute jalan kaki (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as {
    code: string;
    routes?: Array<{
      distance: number;
      duration: number;
      geometry: { coordinates: [number, number][] };
      legs: Array<{
        steps: Array<{
          distance: number;
          name: string;
          maneuver: {
            type: string;
            modifier?: string;
            location: [number, number];
          };
        }>;
      }>;
    }>;
  };

  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error('Rute jalan kaki tidak ditemukan untuk lokasi tersebut.');
  }

  const route = data.routes[0];
  const coordinates: [number, number][] = route.geometry.coordinates.map(([lng, lat]) => [
    lat,
    lng,
  ]);

  const rawSteps = route.legs[0]?.steps ?? [];
  const steps: RouteStep[] = rawSteps.map((s) => ({
    instruction: buildStepInstruction(
      s.maneuver.type,
      s.maneuver.modifier,
      s.name,
      s.distance
    ),
    distanceMeters: s.distance,
    lat: s.maneuver.location[1],
    lng: s.maneuver.location[0],
  }));

  return {
    coordinates,
    totalDistanceMeters: route.distance,
    totalDurationSeconds: route.duration,
    steps,
  };
}
