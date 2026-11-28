import type { IndoorChecklistItem } from '../types/aeris';

export interface IndoorCategoryGuide {
  id:
    | 'ventilation'
    | 'dust-control'
    | 'indoor-sources'
    | 'cooking'
    | 'low-cost'
    | 'filtration';
  label: string;
  headline: string;
  summary: string;
  tips: string[];
  honestNote: string;
}

export const INDOOR_CATEGORY_GUIDES: IndoorCategoryGuide[] = [
  {
    id: 'ventilation',
    label: 'Ventilation',
    headline: 'Open windows by air quality, not by the clock.',
    summary:
      'There is no single best hour to open windows every day. Match ventilation to real outdoor conditions and wind direction.',
    tips: [
      'When outdoor AQI is low (Good or calm Moderate), open windows on opposite sides of your home for 15–20 minutes to flush stale indoor air.',
      'During smoggy or smoky hours, keep street-facing windows shut—even if it feels cool outside.',
      'If outdoor air status is unknown, check local haze, smell, and nearby traffic before opening wide; ventilate briefly from the quiet courtyard side if needed.',
    ],
    honestNote:
      'Avoid fixed "always open at 7 AM" schedules—winter morning inversions often make early morning the heaviest particle hour.',
  },
  {
    id: 'dust-control',
    label: 'Dust Control',
    headline: 'Trap settled particles instead of stirring them up.',
    summary:
      'Fine outdoor dust settles on floors, curtains, and bedding, then gets breathed in again whenever people walk or sweep.',
    tips: [
      'Wipe shelves, sills, and floors with a damp microfiber cloth or wet mop rather than dry brooms or feather dusters.',
      'Wash pillowcases and top sheets regularly in warm water, especially in bedrooms facing busy streets.',
      'Keep shoes at the entryway and shake rugs outdoors away from open doors.',
    ],
    honestNote:
      'Consistent damp wiping removes accumulated particles at zero ongoing cost.',
  },
  {
    id: 'indoor-sources',
    label: 'Indoor Sources',
    headline: 'Stop invisible indoor spikes before they linger.',
    summary:
      'Everyday indoor combustion often creates higher short-term particle levels than the street outside.',
    tips: [
      'Pause incense sticks, scented candles, dhoop, and mosquito coils on days when outdoor air is already poor.',
      'Keep all tobacco and vaping strictly outdoors and away from doorways or shared vents.',
      'Choose fragrance-free or low-VOC cleaners instead of aerosol sprays when windows must stay closed.',
    ],
    honestNote:
      'Eliminating indoor smoke is usually the fastest way to protect bedroom air quality.',
  },
  {
    id: 'cooking',
    label: 'Cooking Fumes',
    headline: 'Keep kitchen smoke out of living spaces.',
    summary:
      'High-heat frying, searing, and gas burners release fine aerosols and nitrogen dioxide directly into home air.',
    tips: [
      'Switch on your exhaust fan before heating oil—make sure it vents outdoors rather than simply recirculating air through grease mesh.',
      'If you have no outdoor hood, cook on back burners, use pan lids, and crack a nearby kitchen window briefly while closing bedroom doors.',
      'On high-smog evenings, favor steaming, boiling, stewing, or pressure cooking over heavy pan-frying.',
    ],
    honestNote:
      'Preventing oil smoke from burning protects both lungs and walls without requiring any new appliance.',
  },
  {
    id: 'low-cost',
    label: 'Low-Cost Steps',
    headline: 'Practical cleaner air for any budget.',
    summary:
      'You do not need an expensive smart home to create a healthier breathing zone for sleep and recovery.',
    tips: [
      'Create one "cleaner-air room" (usually the bedroom): keep its door closed during cooking and seal obvious under-door gaps with a rolled towel or draft strip.',
      'Use damp cloths, entry mats, and shoe-free thresholds to cut tracked-in street dust.',
      'If buying a commercial purifier isn’t feasible, a well-sealed DIY box fan paired with a MERV-13 furnace filter can capture fine particles affordably when used safely.',
    ],
    honestNote:
      'Focus first on the room where your family sleeps—that covers roughly a third of every 24 hours.',
  },
  {
    id: 'filtration',
    label: 'Filters & Purifiers',
    headline: 'Understand HEPA plainly—without marketing hype.',
    summary:
      'True HEPA filters trap microscopic particles physically through dense fibers. Keep selection simple and honest.',
    tips: [
      'Look for a true HEPA (or high-MERV) mechanical filter sized to your room area—check CADR (Clean Air Delivery Rate) rather than flashy brand claims.',
      'Avoid ionizers, ozone generators, or UV gadgets that can create irritating indoor ozone.',
      'Replace or gently vacuum pre-filters on schedule; a clogged filter moves very little air.',
    ],
    honestNote:
      'Houseplants bring calm and comfort, but controlled research shows potted plants alone cannot meaningfully clear severe urban particulate pollution.',
  },
];

export const INITIAL_INDOOR_CHECKLIST: IndoorChecklistItem[] = [
  {
    id: 'chk-exhaust',
    category: 'cooking',
    title: 'Use kitchen exhaust or lid while cooking tonight',
    detail: 'Stops cooking PM2.5 from drifting into bedrooms.',
    costLabel: 'No cost',
    completed: false,
  },
  {
    id: 'chk-damp-dust',
    category: 'dust-control',
    title: 'Damp-wipe bedroom surfaces instead of dry sweeping',
    detail: 'Captures settled particles without kicking them back into the air.',
    costLabel: 'No cost',
    completed: false,
  },
  {
    id: 'chk-no-smoke',
    category: 'indoor-sources',
    title: 'Keep home free of incense, candles, and indoor smoke',
    detail: 'Prevents indoor particulate spikes when windows are shut.',
    costLabel: 'No cost',
    completed: false,
  },
  {
    id: 'chk-draft-seal',
    category: 'low-cost',
    title: 'Seal dusty window or door gaps in sleeping space',
    detail: 'A simple draft stopper or rolled towel slows hazy outdoor infiltration.',
    costLabel: 'Low cost',
    completed: false,
  },
  {
    id: 'chk-shoes-off',
    category: 'dust-control',
    title: 'Leave outdoor shoes at the entrance',
    detail: 'Keeps roadside dust and brake debris off indoor carpets and beds.',
    costLabel: 'No cost',
    completed: false,
  },
  {
    id: 'chk-filter-check',
    category: 'filtration',
    title: 'Check AC/purifier pre-filter mesh for dust buildup',
    detail: 'Rinsing reusable mesh screens keeps airflow steady and quiet.',
    costLabel: 'Optional gear',
    completed: false,
  },
];
