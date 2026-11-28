import type {
  ChangeOneThingAction,
  ChatActionSuggestion,
  CityAirProfile,
  NotificationItem,
  RoutineItem,
  UserPreferences,
} from '../types/aeris';
import { findCleanestWindow, getAqiSeverity } from '../utils/aqi';

export interface DailyBriefContent {
  meaning: string;
  whoShouldBeCareful: string;
  adjustToday: string;
  safeToContinue: string;
  prioritize: string;
}

export function generateHeroSupportText(
  air: CityAirProfile,
  prefs: UserPreferences
): string {
  const sev = getAqiSeverity(air.aqi);
  const cleanWin = findCleanestWindow(air.hourlyForecast);
  const commuteLabel =
    prefs.commuteMethod === 'cycling'
      ? 'bike commute'
      : prefs.commuteMethod === 'walking'
      ? 'walk'
      : prefs.commuteMethod === 'public-transport'
      ? 'transit trip'
      : 'commute';

  if (sev === 'good') {
    return `Air quality in ${air.city} is clear right now (AQI ${air.aqi}). It is a great window for outdoor movement, cross-ventilating your home, and walking or cycling if convenient.`;
  }
  if (sev === 'moderate') {
    return `Air in ${air.city} is mostly manageable (AQI ${air.aqi}), though fine particles build near busy roads. Choosing side streets for your ${commuteLabel} makes a calm difference.`;
  }
  if (sev === 'sensitive') {
    const windowHint =
      cleanWin && cleanWin.improvesSignificantly
        ? ` Forecast levels ease around ${cleanWin.windowLabel}.`
        : '';
    return `Outdoor air isn't ideal right now in ${air.city} (AQI ${air.aqi}). Small shifts to your ${commuteLabel} and exercise timing can reduce unnecessary exposure.${windowHint}`;
  }
  return `Fine particulate levels in ${air.city} are elevated (AQI ${air.aqi}). Focus on keeping your indoor space clean, shifting intense workouts indoors, and minimizing time beside heavy traffic.`;
}

export function generateDailyBrief(
  air: CityAirProfile,
  prefs: UserPreferences
): DailyBriefContent {
  const sev = getAqiSeverity(air.aqi);
  const cleanWin = findCleanestWindow(air.hourlyForecast);
  const hasKids =
    prefs.householdType === 'family-with-kids' ||
    prefs.sensitivities.includes('children');
  const hasSensitive =
    prefs.sensitivities.includes('respiratory-sensitivity') ||
    prefs.sensitivities.includes('older-adults');

  if (sev === 'good') {
    return {
      meaning: `At AQI ${air.aqi} with PM2.5 around ${air.pm25} µg/m³, outdoor air is well within comfortable ranges across ${air.city}.`,
      whoShouldBeCareful:
        'Almost everyone can enjoy normal outdoor plans; individuals with severe sensitivities should still pause if they notice localized smoke or dust.',
      adjustToday:
        'No major restrictions needed. If you commute along busy junctions, stepping one block inland still keeps roadside fumes lower.',
      safeToContinue:
        'Outdoor runs, playground time, open-window ventilation, and walking errands are all well suited to today.',
      prioritize:
        'Refresh your home with cross-ventilation while outdoor air is crisp, and consider walking or transit for short neighborhood trips.',
    };
  }

  if (sev === 'moderate') {
    return {
      meaning: `AQI ${air.aqi} (${air.dominantPollutant} dominant) means overall air is fair, though traffic corridors can feel noticeably heavier than parks or quiet streets.`,
      whoShouldBeCareful:
        hasSensitive || hasKids
          ? 'Because your household includes sensitive profiles, keep vigorous outdoor play away from peak traffic hours.'
          : 'People with asthma, respiratory sensitivities, or long outdoor commutes should pay closer attention to roadside air.',
      adjustToday:
        cleanWin && cleanWin.improvesSignificantly
          ? `Shift high-exertion outdoor exercise closer to ${cleanWin.windowLabel} when dispersion improves, and favor quieter side streets.`
          : 'Prefer shaded or residential routes over main arterial roads when walking or cycling.',
      safeToContinue:
        'Normal daily errands, gentle walks, school runs, and brief outdoor breaks remain practical for most people.',
      prioritize:
        'Use an exhaust fan while cooking and choose a lower-traffic route for your daily commute.',
    };
  }

  if (sev === 'sensitive') {
    return {
      meaning: `At AQI ${air.aqi}, fine particles (${air.pm25} µg/m³ PM2.5) can irritate airways during deeper breathing, especially near busy roads or stagnant evening air.`,
      whoShouldBeCareful:
        'Children, older adults, people with asthma or heart/lung conditions, and anyone spending hours outdoors near traffic.',
      adjustToday:
        cleanWin && cleanWin.improvesSignificantly
          ? `Move vigorous outdoor workouts indoors or aim for ${cleanWin.windowLabel} (forecast AQI ~${cleanWin.aqi}). Keep windows closed during peak traffic haze.`
          : 'Swap high-intensity outdoor runs for indoor movement, and reduce idling or walking beside congested avenues.',
      safeToContinue:
        'Short, calm errands, indoor strength or yoga sessions, and protected commutes are all manageable without locking yourself away.',
      prioritize:
        'Protect indoor air while cooking, shift outdoor exertion, and choose a quieter commute corridor.',
    };
  }

  return {
    meaning: `AQI ${air.aqi} indicates high particulate concentration (PM2.5 at ${air.pm25} µg/m³). Deep breathing outdoors pulls fine particles further into the lungs.`,
    whoShouldBeCareful:
      'Everyone should lighten prolonged outdoor exertion; children, older adults, outdoor workers, and people with respiratory sensitivities need extra protection.',
    adjustToday:
      'Keep windows sealed during smoky hours, move workouts indoors, and wear a snug, well-fitting particulate mask (e.g., N95/KF94) during unavoidable outdoor commutes.',
    safeToContinue:
      'Essential travel, indoor family routines, gentle indoor stretching, and brief necessary trips with route and mask precautions.',
    prioritize:
      'Eliminate indoor smoke/incense, damp-dust settled surfaces, and run clean-air filtration or a clean-room setup in bedrooms.',
  };
}

export function generatePersonalizedRoutine(
  air: CityAirProfile,
  prefs: UserPreferences
): RoutineItem[] {
  const sev = getAqiSeverity(air.aqi);
  const cleanWin = findCleanestWindow(air.hourlyForecast);
  const cleanerWindowText = cleanWin
    ? `around ${cleanWin.windowLabel} (forecast AQI ~${cleanWin.aqi})`
    : 'during the breezy midday window';

  const items: RoutineItem[] = [];

  // Morning slot tailored by role
  if (prefs.role === 'parent-caregiver' || prefs.activities.includes('school-dropoff')) {
    items.push({
      id: 'routine-morning-dropoff',
      time: '7:45 AM',
      activity: 'Morning school drop-off & prep',
      category: 'commute',
      suggestion:
        sev === 'good' || sev === 'moderate'
          ? 'Walk or travel along shaded neighborhood streets rather than idling beside school gates.'
          : 'Keep vehicle windows closed with cabin air on recirculate near queues; if walking, use a well-fitting mask for sensitive kids and pick quieter lanes.',
      whyItMatters:
        'Morning inversion and idling vehicles create concentrated exhaust pockets right at children’s breathing height.',
      alternativeAction:
        'Park two blocks away and walk the quieter green path, or carpool to reduce gate-side idling.',
      effortLevel: 'Low',
      exposureImpact: sev === 'good' ? 'Moderate' : 'Higher potential benefit',
      completed: false,
      usingAlternative: false,
    });
  } else if (prefs.role === 'fitness-enthusiast' || prefs.activities.includes('outdoor-exercise')) {
    items.push({
      id: 'routine-morning-workout',
      time: '7:00 AM',
      activity: 'Morning movement & cardio',
      category: 'exercise',
      suggestion:
        sev === 'good'
          ? 'Great morning for a full outdoor run or park session.'
          : sev === 'moderate'
          ? 'Keep morning pace conversational and stay inside parks away from perimeter traffic.'
          : `Pause high-intensity outdoor running this morning; shift outdoor movement to ${cleanerWindowText} or do indoor mobility/strength.`,
      whyItMatters:
        'Exercise multiplies breathing volume, drawing more fine particles deeper into airways when morning haze settles.',
      alternativeAction:
        'Swap for a 30-minute indoor strength, cycling trainer, or yoga flow with windows closed.',
      effortLevel: 'Low',
      exposureImpact: 'Higher potential benefit',
      completed: false,
      usingAlternative: false,
    });
  } else if (prefs.role === 'outdoor-worker') {
    items.push({
      id: 'routine-outdoor-shift',
      time: '8:00 AM',
      activity: 'Outdoor shift preparation',
      category: 'outdoors',
      suggestion:
        sev === 'good' || sev === 'moderate'
          ? 'Stay hydrated and take short shaded breaks away from idling engines.'
          : 'Keep a comfortable, well-sealing particulate mask handy for dusty or roadside tasks and schedule heaviest physical work for midday when air mixes.',
      whyItMatters:
        'Cumulative hours outdoors matter more than brief spikes; small breaks away from exhaust noticeably cut total inhaled dose.',
      alternativeAction:
        'Rotate heavy lifting to mid-afternoon windows and take lunch inside an enclosed, dust-free space.',
      effortLevel: 'Moderate',
      exposureImpact: 'Higher potential benefit',
      completed: false,
      usingAlternative: false,
    });
  } else {
    items.push({
      id: 'routine-morning-air',
      time: '7:30 AM',
      activity: 'Morning home refresh & walk',
      category: 'outdoors',
      suggestion:
        sev === 'good'
          ? 'Open opposite windows for 15 minutes to flush overnight indoor CO₂ and enjoy a brisk walk.'
          : `Check AQI before opening windows; keep morning air calm indoors and plan any casual walk ${cleanerWindowText}.`,
      whyItMatters:
        'Cool morning air often traps overnight traffic and heating emissions close to the ground before sunlight warms the air.',
      alternativeAction:
        'Do 15 minutes of gentle indoor stretching now and step outside during midday sun.',
      effortLevel: 'Minimal',
      exposureImpact: 'Moderate',
      completed: false,
      usingAlternative: false,
    });
  }

  // Commute / Mid-morning slot
  if (prefs.commuteMethod === 'work-from-home' || prefs.activities.includes('work-from-home')) {
    items.push({
      id: 'routine-wfh-midday',
      time: '11:30 AM',
      activity: 'Midday indoor workspace check',
      category: 'indoor',
      suggestion:
        sev === 'good' || sev === 'moderate'
          ? 'Crack a window away from the street for 10–15 minutes while outdoor particles dip.'
          : 'Keep workspace doors/windows sealed against street dust, damp-wipe your desk, and avoid scented candles or incense.',
      whyItMatters:
        'Indoor air can quietly accumulate dust and VOCs during long work hours without natural dilution.',
      alternativeAction:
        'Use a simple HEPA purifier on low beside your desk or take a brief walk in an interior courtyard.',
      effortLevel: 'Minimal',
      exposureImpact: 'Moderate',
      completed: false,
      usingAlternative: false,
    });
  } else {
    const modeName =
      prefs.commuteMethod === 'cycling'
        ? 'Bike commute'
        : prefs.commuteMethod === 'walking'
        ? 'Walking commute'
        : prefs.commuteMethod === 'public-transport'
        ? 'Transit commute'
        : 'Drive commute';

    items.push({
      id: 'routine-commute',
      time: '8:45 AM',
      activity: modeName,
      category: 'commute',
      suggestion:
        prefs.commuteMethod === 'car-commute'
          ? sev === 'good'
            ? 'Consider combining errands or taking transit once today to reduce short-trip tailpipe emissions.'
            : 'Use cabin air recirculation in slow traffic and leave extra distance behind diesel buses or trucks.'
          : sev === 'good'
          ? 'Enjoy your active commute—choosing side streets still reduces noise and direct exhaust.'
          : 'Take a parallel residential or greenway street one block off the main avenue; wear a snug particulate mask if AQI stays above 150.',
      whyItMatters:
        'Particulate concentrations drop sharply even 30–50 meters away from bumper-to-bumper traffic lanes.',
      alternativeAction:
        prefs.commuteMethod === 'cycling' || prefs.commuteMethod === 'walking'
          ? 'Use covered transit for the busiest corridor segment and walk only the quieter final stretch.'
          : 'Shift departure 20 minutes earlier to avoid peak congestion queues.',
      effortLevel: 'Low',
      exposureImpact: 'Higher potential benefit',
      completed: false,
      usingAlternative: false,
    });
  }

  // Midday / Lunch
  items.push({
    id: 'routine-lunch',
    time: '1:15 PM',
    activity: 'Lunch & midday reset',
    category: 'indoor',
    suggestion:
      sev === 'good' || sev === 'moderate'
        ? 'Eat in a park or open-air courtyard away from parking lots and busy intersections.'
        : 'Choose an indoor seating area away from open street doors and kitchens without exhaust hoods.',
    whyItMatters:
      'Midday often offers the cleanest dispersion window, making it the best time for a brief breath of outdoor air if conditions allow.',
    alternativeAction:
      'Take a 10-minute gentle walk inside a calm courtyard or indoor atrium after eating.',
    effortLevel: 'Minimal',
    exposureImpact: 'Low',
    completed: false,
    usingAlternative: false,
  });

  // Afternoon errand / cooking / groceries
  if (prefs.activities.includes('grocery-shopping') || prefs.role === 'senior-citizen') {
    items.push({
      id: 'routine-errand',
      time: '3:30 PM',
      activity: 'Errands & neighborhood shopping',
      category: 'errand',
      suggestion:
        sev === 'good' || sev === 'moderate'
          ? 'Afternoon is a steady window for walking to nearby shops with a reusable tote.'
          : 'Bundle errands into one short afternoon trip while dispersion is better than evening rush hour.',
      whyItMatters:
        'Combining trips avoids repeated exposure during evening cooling when pollution rebounds.',
      alternativeAction:
        'Order bulky staples for consolidated delivery and keep only brief local pickups.',
      effortLevel: 'Low',
      exposureImpact: 'Moderate',
      completed: false,
      usingAlternative: false,
    });
  }

  // Evening dinner & home refuge
  items.push({
    id: 'routine-evening',
    time: '6:30 PM',
    activity: 'Evening cooking & home wind-down',
    category: 'indoor',
    suggestion:
      sev === 'good'
        ? 'Run your kitchen exhaust fan while cooking and enjoy a relaxed evening stroll if energy feels good.'
        : 'Turn on your kitchen exhaust fan (or crack a kitchen window briefly while closing bedroom doors) before cooking, and avoid candles or incense tonight.',
    whyItMatters:
      'Evening smog traps outdoor pollutants while high-heat cooking spikes indoor PM2.5 right before bedtime.',
    alternativeAction:
      'Choose lower-smoke cooking methods like steaming, simmering with lids on, or pressure cooking tonight.',
    effortLevel: 'Minimal',
    exposureImpact: 'Higher potential benefit',
    completed: false,
    usingAlternative: false,
  });

  return items;
}

export function generateChangeOneThingActions(
  air: CityAirProfile,
  prefs: UserPreferences
): ChangeOneThingAction[] {
  const sev = getAqiSeverity(air.aqi);
  const cleanWin = findCleanestWindow(air.hourlyForecast);

  const action1: ChangeOneThingAction = {
    id: 'cot-quieter-street',
    indexLabel: '01',
    title: 'Take the quieter street',
    summary:
      prefs.commuteMethod === 'car-commute'
        ? 'Use cabin air recirculation in traffic queues or replace one short solo car errand with walking or transit.'
        : 'Step one or two blocks off the main traffic artery during your commute or walk.',
    whyItMatters:
      'Exhaust plumes and brake/tire dust concentrate right beside multi-lane roads. Moving even a short distance onto residential lanes reduces direct roadside peaks.',
    expectedImpact: 'Lower roadside particle exposure',
    difficulty: 'Easy',
    timeRequired: 'Adds ~3–5 min',
    learnMore:
      'Urban monitoring studies consistently show steep drops in black carbon and ultrafine particles just 50 meters back from heavy traffic lanes.',
    completed: false,
    impactKind: prefs.commuteMethod === 'car-commute' ? 'footprint' : 'exposure',
  };

  const action2: ChangeOneThingAction = {
    id: 'cot-shift-window',
    indexLabel: '02',
    title:
      sev === 'good'
        ? 'Air out your home during peak breeze'
        : 'Shift strenuous outdoor activity',
    summary:
      sev === 'good'
        ? 'Open cross-ventilation windows for 15–20 minutes today to refresh stale indoor air.'
        : cleanWin && cleanWin.improvesSignificantly
        ? `Aim for ${cleanWin.windowLabel} (forecast AQI ~${cleanWin.aqi}) or swap heavy outdoor cardio for an indoor session.`
        : 'Move high-intensity cardio indoors today and keep outdoor time relaxed.',
    whyItMatters:
      'During brisk exercise you breathe significantly more air per minute, often through the mouth, bypassing nasal filtration.',
    expectedImpact: 'Reduces peak lung particle load',
    difficulty: 'Easy',
    timeRequired: 'Schedule shift only',
    learnMore:
      'You do not need to skip movement altogether—matching intensity to cleaner air windows lets you stay active without over-breathing hazy air.',
    completed: false,
    impactKind: 'exposure',
  };

  const action3: ChangeOneThingAction = {
    id: 'cot-clean-room',
    indexLabel: '03',
    title: 'Make your evening room a cleaner-air space',
    summary:
      'Vent cooking steam immediately, skip incense or scented candles tonight, and damp-wipe dusty bedroom surfaces.',
    whyItMatters:
      'Indoor cooking fumes, smoke, and resuspended dust can quietly push bedroom PM2.5 above outdoor levels while you sleep.',
    expectedImpact: 'Cleaner overnight breathing air',
    difficulty: 'Easy',
    timeRequired: '10 minutes',
    learnMore:
      'Dry sweeping lifts settled dust back into the air; a damp microfiber cloth traps particles at zero extra cost.',
    completed: false,
    impactKind: 'indoor',
  };

  return [action1, action2, action3];
}

export function generateNotifications(air: CityAirProfile): NotificationItem[] {
  const sev = getAqiSeverity(air.aqi);
  const cleanWin = findCleanestWindow(air.hourlyForecast);

  return [
    {
      id: 'notif-1',
      type: sev === 'good' || sev === 'moderate' ? 'window' : 'worsening',
      title:
        sev === 'good'
          ? `Clear air window in ${air.city}`
          : `Elevated ${air.dominantPollutant} in ${air.city}`,
      message:
        sev === 'good'
          ? `AQI is ${air.aqi}. Good conditions for outdoor exercise and refreshing indoor air.`
          : `Current AQI is ${air.aqi}. Prefer quieter routes and ventilate cooking areas well.`,
      timeLabel: 'Just now',
      read: false,
    },
    {
      id: 'notif-2',
      type: 'window',
      title: cleanWin ? `Cleaner window around ${cleanWin.windowLabel}` : 'Midday dispersion tip',
      message: cleanWin
        ? `Hourly forecast suggests conditions ease toward AQI ${cleanWin.aqi} around ${cleanWin.windowLabel}.`
        : 'Midday warmth usually helps dilute morning traffic buildup.',
      timeLabel: '25m ago',
      read: false,
    },
    {
      id: 'notif-3',
      type: 'routine',
      title: 'Evening routine check-in',
      message:
        'Before cooking dinner, switch on your kitchen exhaust fan or keep bedroom doors closed to protect sleep air.',
      timeLabel: '2h ago',
      read: true,
    },
  ];
}

export async function generateAerisChatReply(
  question: string,
  air: CityAirProfile,
  prefs: UserPreferences
): Promise<{
  text: string;
  reasoning: string;
  uncertaintyNote: string;
  suggestedAction?: ChatActionSuggestion;
}> {
  const endpoint = (import.meta.env.VITE_AI_API_URL as string | undefined) || '/api/ask';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 11500);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ question, air, prefs }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && !data.fallback && typeof data.text === 'string' && data.text.trim()) {
        return data;
      }
    }
  } catch {
    // Gracefully fall back to local guidance engine when offline or running static Vite dev without serverless API
  } finally {
    clearTimeout(timeoutId);
  }

  // Brief natural thinking delay for conversational pacing
  await new Promise((r) => setTimeout(r, 420));

  const q = question.toLowerCase();
  const sev = getAqiSeverity(air.aqi);
  const cleanWin = findCleanestWindow(air.hourlyForecast);
  const dataTag =
    air.dataMode === 'demo'
      ? `based on the current Demo data for ${air.city} (AQI ${air.aqi}, PM2.5 ${air.pm25} µg/m³)`
      : `based on live Open-Meteo readings for ${air.city} (AQI ${air.aqi}, PM2.5 ${air.pm25} µg/m³)`;

  if (q.includes('child') || q.includes('kid') || q.includes('play') || q.includes('school')) {
    const safeText =
      sev === 'good'
        ? `Yes—${dataTag}, outdoor play is generally comfortable today. Keep kids hydrated and pick parks away from idling vehicles.`
        : sev === 'moderate'
        ? `Gentle outdoor play is reasonable for most children ${dataTag}, especially in grassy parks away from main roads. Keep intense running shorter if your child has asthma or sensitivity.`
        : `With AQI at ${air.aqi} in ${air.city}, long vigorous play outdoors isn't ideal for children because their lungs breathe faster relative to body weight. Favor indoor games or keep outdoor time brief and calm${cleanWin ? ` around ${cleanWin.windowLabel}` : ''}.`;

    return {
      text: `${safeText} If your child experiences coughing, wheezing, or unusual shortness of breath, move indoors and contact a pediatrician or local healthcare professional.`,
      reasoning: `Children inhale more air per kilogram of body weight and are still developing lung tissue, so AERIS weighs AQI (${air.aqi}) and PM2.5 (${air.pm25} µg/m³) cautiously.`,
      uncertaintyNote:
        'City-wide readings do not capture localized smoke or traffic spikes right beside a playground—use your eyes and nose too.',
      suggestedAction: {
        label: 'Add calm play plan to My Routine',
        activity: sev === 'good' ? 'Park playtime away from traffic' : 'Indoor creative & movement play',
        time: '4:30 PM',
        suggestion:
          sev === 'good'
            ? 'Enjoy 45 minutes of park play away from roadside parking.'
            : 'Host an indoor obstacle course or quiet park stroll instead of heavy outdoor running.',
        whyItMatters: 'Matches children’s exertion to today’s particle load.',
        alternativeAction: 'Keep a brief 15-minute calm walk if air visibly clears.',
        exposureImpact: 'Higher potential benefit',
      },
    };
  }

  if (q.includes('window') || q.includes('ventilat') || q.includes('open')) {
    const windowAdvice =
      sev === 'good'
        ? `Yes, opening windows right now is a good choice ${dataTag}. Cross-ventilating two sides of your home for 15–20 minutes clears indoor CO₂ and cooking moisture.`
        : sev === 'moderate'
        ? `You can ventilate briefly (10–15 minutes) on the side of your home facing away from busy roads, ideally ${cleanWin ? `around ${cleanWin.windowLabel}` : 'during breezy midday hours'}. Keep street-facing windows closed during rush hour.`
        : `Keep windows mostly closed right now ${dataTag}, especially facing busy streets or if haze is visible. Only crack a window briefly while using an exhaust fan to vent cooking steam or high humidity, then close it again.`;

    return {
      text: windowAdvice,
      reasoning:
        'Ventilation balances two competing needs: diluting indoor pollutants (CO₂, cooking fumes) while avoiding pulling high outdoor PM2.5 inside.',
      uncertaintyNote:
        'If you smell smoke outside or live next to an active construction/traffic corridor, keep street-side windows closed even if regional AQI looks moderate.',
      suggestedAction: {
        label: 'Add smart ventilation check',
        activity: 'Timed home air refresh check',
        time: cleanWin?.windowLabel || '2:00 PM',
        suggestion:
          sev === 'good'
            ? 'Open opposite windows for 20 minutes to refresh indoor rooms.'
            : 'Keep street windows closed; briefly vent kitchen only while cooking with exhaust on.',
        whyItMatters: 'Prevents outdoor haze from lingering in sleeping areas while managing indoor steam.',
        alternativeAction: 'Run a kitchen exhaust or bathroom vent fan during high-moisture tasks.',
        exposureImpact: 'Moderate',
      },
    };
  }

  if (q.includes('bike') || q.includes('cycl') || q.includes('college') || q.includes('commut') || q.includes('travel')) {
    return {
      text:
        sev === 'good' || sev === 'moderate'
          ? `For a bike or active commute ${dataTag}, the biggest win is route choice: riding one or two quiet lanes away from main bus/truck corridors meaningfully lowers direct exhaust inhalation without needing special gear.`
          : `At AQI ${air.aqi} in ${air.city}, cycling in heavy traffic increases breathing rate right inside exhaust plumes. If you must ride, choose backstreets, ride at a gentler pace so you aren't gasping, and wear a snug particulate mask (N95/KF94). Otherwise, take covered public transit for the main stretch today.`,
      reasoning:
        'Cyclists breathe 2–4× faster than seated commuters and sit near tailpipe height; backstreets and calmer pacing reduce total inhaled particles.',
      uncertaintyNote:
        'AERIS does not measure live street-by-street tailpipe plumes—avoid riding directly behind visibly smoking vehicles.',
      suggestedAction: {
        label: 'Add quieter bike route to Routine',
        activity: 'Backstreet commute adjustment',
        time: '8:30 AM',
        suggestion:
          'Take parallel residential streets instead of main avenues and keep an easy, steady cadence.',
        whyItMatters: 'Reduces heavy breathing right beside tailpipe exhaust.',
        alternativeAction: 'Switch to public transit today if haze feels heavy on your throat.',
        exposureImpact: 'Higher potential benefit',
      },
    };
  }

  if (q.includes('purifier') || q.includes('without') || q.includes('cheap') || q.includes('cost') || q.includes('indoor')) {
    return {
      text: `You can meaningfully improve indoor air without buying an expensive purifier:\n\n1. **Control indoor sources first**: avoid incense, candles, mosquito coils, and smoking indoors.\n2. **Vent cooking fumes**: run an outdoor-venting exhaust fan, cook with lids on, and reduce high-heat oil frying during hazy evenings.\n3. **Damp-dust instead of dry sweeping**: wipe floors and windowsills with a damp cloth so settled particles aren't kicked back into the air.\n4. **Seal obvious drafts**: roll a damp towel or draft stopper under gappy exterior doors during smog spikes.\n\n*(Note: houseplants are great for wellbeing, but studies show they cannot meaningfully remove severe particulate pollution on their own.)*`,
      reasoning:
        'Stopping indoor particle creation and resuspension often makes a bigger immediate difference than gadgets—especially in smaller apartments.',
      uncertaintyNote:
        'If outdoor AQI stays severely elevated for days, a basic HEPA filter or DIY box-fan MERV-13 filter is the most reliable low-cost way to physically capture PM2.5.',
      suggestedAction: {
        label: 'Add 10-min damp dusting to Routine',
        activity: 'Zero-cost indoor dust reset',
        time: '5:30 PM',
        suggestion: 'Damp-wipe bedroom surfaces and close gaps under exterior doors before evening smog rises.',
        whyItMatters: 'Removes settled fine dust without kicking it back into breathing air.',
        alternativeAction: 'Focus solely on your sleeping room first if short on time.',
        exposureImpact: 'Higher potential benefit',
      },
    };
  }

  if (q.includes('run') || q.includes('jog') || q.includes('exercise') || q.includes('workout') || q.includes('evening')) {
    return {
      text:
        sev === 'good'
          ? `Yes, evening running looks favorable ${dataTag}. Try park paths away from evening rush-hour streets.`
          : `Right now (${air.city} AQI ${air.aqi}), an intense outdoor evening run isn't recommended—evening cooling often traps particles closer to the ground. ${
              cleanWin && cleanWin.improvesSignificantly
                ? `Forecast suggests cleaner air around ${cleanWin.windowLabel} (AQI ~${cleanWin.aqi}), which is a better outdoor window.`
                : 'Today is better suited for an indoor strength, mobility, or treadmill workout.'
            }`,
      reasoning:
        'Running increases minute ventilation dramatically; moving intense sessions indoors or to a cleaner forecast hour protects airways without sacrificing fitness.',
      uncertaintyNote:
        'Forecast curves are estimates and can shift if wind speed drops suddenly after sunset.',
      suggestedAction: {
        label: 'Add indoor workout swap',
        activity: sev === 'good' ? 'Park evening run' : 'Indoor strength & mobility session',
        time: '6:00 PM',
        suggestion:
          sev === 'good'
            ? 'Run along a park loop away from major intersections.'
            : 'Complete 35 minutes of indoor bodyweight, kettlebell, or mobility training.',
        whyItMatters: 'Keeps your fitness habit steady while sparing your lungs from evening particle peaks.',
        alternativeAction: 'Take a relaxed 20-minute indoor/courtyard walk instead.',
        exposureImpact: 'Higher potential benefit',
      },
    };
  }

  if (q.includes('pm2.5') || q.includes('pm25') || q.includes('dangerous') || q.includes('why')) {
    return {
      text: `**PM2.5** refers to airborne particles smaller than 2.5 micrometers across—roughly 30 times finer than a human hair.\n\nBecause they are so tiny, they bypass the nose and throat's natural hairs and reach deep into the tiny air sacs of the lungs, where they can trigger airway inflammation and affect cardiovascular strain over time. Currently in ${air.city}, PM2.5 is **${air.pm25} µg/m³** (${air.dataMode === 'demo' ? 'Demo data' : 'Open-Meteo live data'}).`,
      reasoning:
        'Understanding particle size explains why simple cloth scarves don’t block PM2.5 and why reducing exertion or indoor smoke helps immediately.',
      uncertaintyNote:
        'Individual health risk depends on exposure duration, baseline health, and particle composition—consult a clinician if you have persistent breathing symptoms.',
    };
  }

  // General family / today summary fallback
  return {
    text: `Here is a calm plan for **${air.city}** (${dataTag}):\n\n• **Outdoors**: ${
      sev === 'good'
        ? 'Conditions are clear for normal walks and exercise.'
        : 'Keep strenuous outdoor workouts brief or indoors, and choose quieter side streets over main traffic lanes.'
    }\n• **At home**: Run kitchen exhaust fans when cooking, skip incense or candles, and damp-dust high-touch surfaces.\n• **Sensitive family members**: Give children, older adults, and anyone with respiratory sensitivities lighter schedules today and watch for coughing or fatigue.`,
    reasoning:
      'AERIS prioritizes the few habits with the clearest exposure benefit—route choice, timing, and clean indoor cooking/dust practices—rather than overwhelming checklists.',
    uncertaintyNote:
      air.dataMode === 'demo'
        ? 'Currently viewing Demo data. Connect live Open-Meteo readings in the Location Switcher for real-time regional estimates.'
        : 'Regional model data reflects neighborhood averages rather than indoor rooms or direct tailpipes.',
    suggestedAction: {
      label: 'Add evening clean-air check',
      activity: 'Family evening air check',
      time: '7:00 PM',
      suggestion: 'Close street-facing windows, vent cooking steam, and keep indoor air calm.',
      whyItMatters: 'Protects overnight sleep recovery when evening smog often peaks.',
      alternativeAction: 'Focus on keeping bedroom doors closed while cooking.',
      exposureImpact: 'Moderate',
    },
  };
}
