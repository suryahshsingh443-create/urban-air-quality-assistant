import type { RouteOption, TravelMode } from '../types/aeris';

export function buildDemoRoutes(
  origin: string,
  destination: string,
  mode: TravelMode
): RouteOption[] {
  const from = origin.trim() || 'Home';
  const to = destination.trim() || 'City Center';

  const modeFactor =
    mode === 'walking' ? 2.4 : mode === 'cycling' ? 1.25 : mode === 'public-transport' ? 1.0 : 0.85;

  const baseDist = 4.2;
  const fastestMins = Math.max(8, Math.round(14 * modeFactor));
  const quietMins = Math.max(10, Math.round(18 * modeFactor));
  const balancedMins = Math.max(9, Math.round(16 * modeFactor));

  return [
    {
      id: 'fastest',
      label: 'Route A — Fastest',
      title: `${from} → ${to} via Main Ring Arterial`,
      estimatedMinutes: fastestMins,
      distanceKm: baseDist,
      trafficCharacteristic: 'High multi-lane traffic & bus junctions (demo road profile)',
      exposureConsideration:
        mode === 'walking' || mode === 'cycling'
          ? 'Higher roadside exhaust contact along main intersections.'
          : 'Moderate exposure at stops; keep cabin recirculation on if driving.',
      guidanceNote:
        'Fastest on paper, but runs directly beside dense stop-and-go vehicles.',
      pathCoords: 'M 42 215 C 125 205, 220 198, 320 155 C 390 124, 465 92, 558 76',
      highlightColor: '#D98978',
      recommended: false,
    },
    {
      id: 'less-traffic',
      label: 'Route B — Less traffic',
      title: `${from} → ${to} via Greenbelt & Quiet Lanes`,
      estimatedMinutes: quietMins,
      distanceKm: +(baseDist + 0.6).toFixed(1),
      trafficCharacteristic: 'Low-traffic residential streets & tree-lined path (demo road profile)',
      exposureConsideration:
        'Generally lower direct tailpipe exposure by stepping away from heavy traffic lanes.',
      guidanceNote:
        mode === 'car'
          ? 'Avoids main bottlenecks, though consider walking/transit if trip is very short.'
          : 'Prioritizes calmer street air and fewer idling intersections.',
      pathCoords: 'M 42 215 C 90 130, 195 72, 305 68 C 410 64, 485 74, 558 76',
      highlightColor: '#8BAF95',
      recommended: mode === 'walking' || mode === 'cycling',
    },
    {
      id: 'balanced',
      label: 'Route C — Balanced',
      title: `${from} → ${to} via Parkside Connector`,
      estimatedMinutes: balancedMins,
      distanceKm: +(baseDist + 0.2).toFixed(1),
      trafficCharacteristic: 'Mixed neighborhood roads with one short main crossing (demo road profile)',
      exposureConsideration:
        'Balances reasonable travel time while skipping the longest congested corridor.',
      guidanceNote:
        'Practical everyday compromise when you need predictable arrival times with calmer stretches.',
      pathCoords: 'M 42 215 C 135 168, 225 142, 318 122 C 412 102, 488 86, 558 76',
      highlightColor: '#E9C98A',
      recommended: mode === 'public-transport' || mode === 'car',
    },
  ];
}
