import type { CityAirProfile, FamilyProfileId } from '../types/aeris';
import { getAqiSeverity } from '../utils/aqi';

export interface FamilyProfileGuidance {
  id: FamilyProfileId;
  label: string;
  tagline: string;
  outdoorActivity: string;
  exerciseIntensity: string;
  travelConsiderations: string;
  indoorAlternatives: string;
  medicalCareNote: string;
}

export function getFamilyGuidance(
  id: FamilyProfileId,
  air: CityAirProfile
): FamilyProfileGuidance {
  const sev = getAqiSeverity(air.aqi);
  const isClean = sev === 'good';
  const isModerate = sev === 'moderate';

  switch (id) {
    case 'children':
      return {
        id: 'children',
        label: 'Children',
        tagline: 'Developing lungs breathe faster and spend more time at tailpipe height.',
        outdoorActivity: isClean
          ? 'Normal outdoor play, park time, and school sports are well supported today.'
          : isModerate
          ? 'Outdoor play is fine in leafy parks away from busy roads; keep prolonged sprints shorter if a child seems tired.'
          : `Limit prolonged vigorous outdoor play while AQI is ${air.aqi}. Short calm outdoor breaks in sheltered courtyards are gentler than open roadside play.`,
        exerciseIntensity: isClean
          ? 'Full play and sports intensity.'
          : isModerate
          ? 'Moderate play with water breaks away from traffic.'
          : 'Switch intense sports training indoors today; keep outdoor time gentle.',
        travelConsiderations:
          'Avoid standing next to idling school buses or drop-off queues; walk on the inner sidewalk away from the curb.',
        indoorAlternatives:
          'Indoor floor games, reading corners, dance/stretch sessions, or clean-room craft activities.',
        medicalCareNote:
          'Seek prompt pediatric advice if a child develops persistent coughing, wheezing, rapid breathing, or chest tightness.',
      };

    case 'adults':
      return {
        id: 'adults',
        label: 'Adults',
        tagline: 'Balance everyday work, errands, and fitness without unnecessary exposure.',
        outdoorActivity: isClean
          ? 'Great day for brisk walks, outdoor lunch, and errands on foot.'
          : isModerate
          ? 'Everyday errands and walks are comfortable; favor green or residential lanes over arterial roads.'
          : `At AQI ${air.aqi}, keep routine errands concise and choose less-trafficked streets whenever practical.`,
        exerciseIntensity: isClean
          ? 'Normal outdoor workouts and runs.'
          : isModerate
          ? 'Keep intense intervals in parks away from road edges.'
          : 'Move high-intensity cardio indoors; reserve outdoors for gentle, low-exertion movement.',
        travelConsiderations:
          'Step back from busy intersections while waiting to cross; use cabin air recirculation in slow highway traffic.',
        indoorAlternatives:
          'Home bodyweight circuits, yoga, indoor cycling, or walking inside well-ventilated indoor spaces.',
        medicalCareNote:
          'Consult a clinician if you notice lingering throat irritation, unexplained shortness of breath, or chest discomfort.',
      };

    case 'older-adults':
      return {
        id: 'older-adults',
        label: 'Older Adults',
        tagline: 'Protect heart and respiratory comfort with calm pacing and steady indoor air.',
        outdoorActivity: isClean
          ? 'Comfortable conditions for morning or afternoon walks.'
          : isModerate
          ? 'Enjoy unhurried walks in shaded parks; avoid walking right alongside heavy midday traffic.'
          : `Prefer calm indoor movement today while AQI is ${air.aqi}; wait for clearer afternoon air if stepping out briefly.`,
        exerciseIntensity: isClean
          ? 'Usual walking pace and gentle outdoor stretching.'
          : 'Keep movement slow and conversational; avoid rushing up stairs or hills outdoors.',
        travelConsiderations:
          'Schedule appointments outside peak rush hours when road congestion and exhaust plumes peak.',
        indoorAlternatives:
          'Gentle indoor chair mobility, corridor walks, tai chi, and keeping a cozy, dust-free living room.',
        medicalCareNote:
          'Seek professional medical care promptly for unusual fatigue, dizziness, wheezing, chest pain, or worsening breathlessness.',
      };

    case 'respiratory':
      return {
        id: 'respiratory',
        label: 'Respiratory Sensitivities',
        tagline: 'Extra care for asthma, allergies, or sensitive airways without alarm.',
        outdoorActivity: isClean
          ? 'Generally comfortable outdoors; keep any prescribed rescue plan handy as usual.'
          : `At AQI ${air.aqi}, fine particles can irritate sensitive airways. Prioritize quiet indoor spaces and avoid smoky or dusty zones.`,
        exerciseIntensity: isClean
          ? 'Normal paced activity with warm-ups.'
          : 'Favor indoor low-dust exercise today so breathing stays steady through the nose.',
        travelConsiderations:
          'Carry prescribed relief medication when leaving home, wear a snug particulate mask (N95/KF94) if passing hazy streets, and keep car windows up.',
        indoorAlternatives:
          'Stay in your cleanest room during peak evening haze; avoid strong fragrances, sprays, incense, or cold dry air blasts.',
        medicalCareNote:
          'AERIS does not diagnose or treat conditions. Follow your clinician’s personal action plan and seek urgent medical help if symptoms escalate or rescue inhalers do not relieve breathlessness.',
      };

    case 'outdoor-workers':
      return {
        id: 'outdoor-workers',
        label: 'Outdoor Workers',
        tagline: 'Practical harm reduction when staying indoors all day isn’t an option.',
        outdoorActivity: isClean
          ? 'Favorable air conditions for outdoor work shifts.'
          : `When full-day outdoor shifts coincide with AQI ${air.aqi}, focus on reducing peak inhaled dose across the day.`,
        exerciseIntensity:
          'Pace heavy physical tasks during better-ventilated midday hours rather than stagnant dawn or dusk.',
        travelConsiderations:
          'Take meal and rest breaks inside enclosed spaces away from generator exhaust, idling trucks, and open dust.',
        indoorAlternatives:
          'Use a well-fitting particulate respirator (N95/FFP2) during dusty or roadside work, stay well hydrated, and wash face/hands before breaks.',
        medicalCareNote:
          'If you experience persistent chest tightness, wheezing, or severe coughing during shifts, step away from exposure and consult a healthcare provider.',
      };
  }
}
