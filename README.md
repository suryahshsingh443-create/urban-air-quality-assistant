# AERIS — Breathe With Awareness

An AI-powered urban air-quality and daily lifestyle assistant built with React, TypeScript, Vite, Tailwind CSS, Lucide Icons, and Framer Motion.

## Features

- **Living Atmosphere & AQI Gauge**: Ambient visual responding to AQI severity, plus expandable PM2.5, PM10, NO₂, O₃, wind, and hourly dispersion details with explicit Live vs. Demo data labeling.
- **AI Daily Brief & Change One Thing**: Plain-English daily air translation paired with three realistic, trackable daily priority shifts.
- **The Living City**: Interactive isometric miniature city illustrating roadside, park, school/civic, and indoor micro-environments without fabricating street-level sensors.
- **24-Hour Air Timeline & What's In Your Air**: Interactive 24-hour scrubber separating observed, forecast, and unavailable hours, alongside a scientific pollutant scale comparison.
- **What-If AI Simulator**: Side-by-side scenario comparisons for commutes, workouts, home ventilation, and school errands with one-click routine application.
- **Family Air Shield**: Profile-specific precautions for children, adults, older adults, respiratory sensitivities, and outdoor workers.
- **My Routine, Indoor Air, Cleaner Routes, Impact Lens & Ask AERIS**: Adaptive daily schedule planner, zero-cost indoor air guides and checklist, demo exposure-aware route comparison, personal exposure vs. shared footprint tracking, Weekly Air Story, and context-aware Q&A assistant.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Data Sources & AI

- **Live Mode (Default on load)**: Open-Meteo Air Quality, Weather, and Geocoding APIs (and OpenStreetMap Nominatim reverse geocoding when browser geolocation is explicitly requested). Falls back automatically to clearly labeled Demo data when offline or unavailable.
- **Demo Mode**: Curated sample city profiles clearly labeled as Demo data.
- **Google Gemini AI (Ask AERIS)**: Uses the Vercel serverless endpoint [`api/ask.ts`](api/ask.ts) with `GEMINI_API_KEY` set in Vercel Environment Variables (kept strictly server-side). Falls back seamlessly to AERIS's built-in guidance engine if no key is configured.
