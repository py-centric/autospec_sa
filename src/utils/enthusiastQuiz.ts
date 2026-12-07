// ============================================================================
// Car & Bike Enthusiast Quiz Engine & South African Motorsport / Mechanical Bank
// ============================================================================

export type QuizTrackFilter = 'all' | 'cars' | 'bikes';

export type QuizLengthMode = 'sprint-6' | 'full-10';

export type QuizTechnicalDomain =
  | 'Powertrain & Valvetrain'
  | 'Chassis, Brakes & Dynamics'
  | 'Two-Wheel Moto Engineering'
  | 'SA Heritage & Circuits';

export interface EnthusiastQuizQuestion {
  id: string;
  track: 'cars' | 'bikes';
  domain: QuizTechnicalDomain;
  difficulty: 'Enthusiast' | 'Master Mechanic';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  relatedVehicleId: string;
}

export interface QuizAttemptRecord {
  id: string;
  completedAtIso: string;
  track: QuizTrackFilter;
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  rankTitle: string;
}

export interface QuizDomainBreakdown {
  domain: QuizTechnicalDomain;
  correct: number;
  total: number;
  accuracyPct: number;
}

export interface QuizFinalEvaluation {
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  maxStreak: number;
  rankTitle:
    | 'Chief Race Engineer'
    | 'Kyalami Pit-Wall Strategist'
    | 'Clubman Track & Paddock Regular'
    | 'Apprentice Petrolhead';
  rankSummary: string;
  domainBreakdowns: QuizDomainBreakdown[];
  recommendedVehicleIds: string[];
}

export const ENTHUSIAST_QUIZ_STORAGE_KEY = 'autospec-enthusiast-quiz-history-v1';

export const SA_ENTHUSIAST_QUIZ_QUESTIONS: EnthusiastQuizQuestion[] = [
  {
    id: 'q-gt3-valvetrain',
    track: 'cars',
    domain: 'Powertrain & Valvetrain',
    difficulty: 'Master Mechanic',
    prompt:
      'Why does the Porsche 911 GT3 (992) 4.0-litre flat-six reliably spin to a 9,000 RPM redline without hydraulic lifter pump-up?',
    options: [
      'Pneumatic nitrogen valve springs borrowed directly from Formula 1',
      'Rigid DLC-coated finger-follower rockers with solid mechanical valve clearance shims and 6 individual throttle bodies',
      'Desmodromic dual-cam closing lobes with belt-driven intake cams',
      'Variable-lift solenoid valves without a physical exhaust camshaft',
    ],
    correctIndex: 1,
    explanation:
      'Since the 991.2 and 992 GT3, Porsche eliminated hydraulic lifters in favour of motorsport rigid finger-followers with shim-set clearances and 6 individual throttle bodies (ITBs).',
    relatedVehicleId: 'porsche-911-gt3-992',
  },
  {
    id: 'q-ducati-counter-crank',
    track: 'bikes',
    domain: 'Two-Wheel Moto Engineering',
    difficulty: 'Enthusiast',
    prompt:
      'What dynamic advantage does the Ducati Panigale V4 S gain from spinning its Desmosedici Stradale crankshaft backwards (counter-rotating) relative to the wheels?',
    options: [
      'It cancels part of the wheels’ gyroscopic inertia for quicker side-to-side chicane flicks and reduces power-wheelie pitch under acceleration',
      'It allows the bike to run without an oil scavenge pump at lean angles over 55°',
      'It eliminates chain lash so a rear Cush drive damper is unnecessary',
      'It doubles alternator output below 4,000 RPM in urban traffic',
    ],
    correctIndex: 0,
    explanation:
      'A counter-rotating crankshaft produces opposite angular momentum to the wheels, cutting net gyroscopic resistance during rapid direction changes and generating an anti-wheelie nose-down reaction torque.',
    relatedVehicleId: 'ducati-panigale-v4s',
  },
  {
    id: 'q-highveld-altitude',
    track: 'cars',
    domain: 'SA Heritage & Circuits',
    difficulty: 'Enthusiast',
    prompt:
      'At Kyalami Grand Prix Circuit (~1,500-1,750 m Highveld altitude, ~830 hPa barometric pressure), roughly how much peak flywheel power does a naturally aspirated engine lose compared to coastal Killarney in Cape Town?',
    options: [
      'Less than 3% because modern knock sensors advance ignition by 14°',
      'Approximately 15% to 17% due to lower ambient air density (~1% per 100 m elevation)',
      'Exactly 32% unless 102-RON aviation fuel is mixed in',
      'Zero loss above 6,000 RPM due to ram-air intake pressurisation',
    ],
    correctIndex: 1,
    explanation:
      'Ambient oxygen density on Gauteng’s Highveld drops ~15%-17% versus sea level. Turbocharged engines compensate partially by spinning the compressor harder (higher wastegate duty cycle), whereas NA engines lose mass airflow directly.',
    relatedVehicleId: 'bmw-m4-comp-demo',
  },
  {
    id: 'q-yamaha-cp4',
    track: 'bikes',
    domain: 'Two-Wheel Moto Engineering',
    difficulty: 'Master Mechanic',
    prompt:
      'What firing interval gives the Yamaha YZF-R1M’s 998cc "CP4" crossplane inline-four its signature V4-like growl and linear rear-tyre traction?',
    options: [
      'Even 180° - 180° - 180° - 180° screaming inline-four intervals',
      '270° - 180° - 90° - 180° uneven firing intervals via a 90° crankpin layout',
      '360° big-bang simultaneous twin-pair firing every revolution',
      '120° - 240° - 120° - 240° split-pin crank timing',
    ],
    correctIndex: 1,
    explanation:
      'Yamaha’s CP4 crankshaft places crankpins at 90° planes rather than 180° flat, yielding a 270°-180°-90°-180° firing sequence that cancels secondary inertial torque spikes when all four pistons pause simultaneously.',
    relatedVehicleId: 'yamaha-r1m-preowned',
  },
  {
    id: 'q-golf-vaq-diff',
    track: 'cars',
    domain: 'Chassis, Brakes & Dynamics',
    difficulty: 'Enthusiast',
    prompt:
      'How does the front "VAQ" differential on the Volkswagen Golf 8 GTI differ from basic brake-based "XDS" electronic torque vectoring?',
    options: [
      'It uses a BorgWarner electro-hydraulically actuated multi-plate clutch pack able to send up to 100% of drive torque to the outside front wheel',
      'It relies solely on pulsing the inside front brake caliper via the ABS pump',
      'It is a sealed viscous silicone coupling with no ECU control',
      'It disconnects the front anti-roll bar hydraulically below 60 km/h',
    ],
    correctIndex: 0,
    explanation:
      'Unlike XDS (which pinches the unloaded inside brake pad and generates heat), the GTI’s VAQ unit is a real mechanical multi-plate limited-slip lock integrated on the right driveshaft flange and modulated proactively by Vehicle Dynamics Manager.',
    relatedVehicleId: 'vw-golf-8-gti-r',
  },
  {
    id: 'q-kariega-polo-gti',
    track: 'cars',
    domain: 'SA Heritage & Circuits',
    difficulty: 'Enthusiast',
    prompt:
      'Which South African assembly plant serves as Volkswagen’s sole global manufacturing home exporting the AW/AE Polo GTI (2.0 TSI) worldwide?',
    options: [
      'Silverton Assembly Plant in Pretoria',
      'Prospecton Plant south of Durban',
      'Kariega (formerly Uitenhage) Plant in the Eastern Cape',
      'Rosslyn Plant north-west of Pretoria',
    ],
    correctIndex: 2,
    explanation:
      'VW Group Africa’s Kariega plant in the Eastern Cape builds every Polo GTI sold globally, whereas Silverton builds the Ford Ranger and Prospecton builds the Toyota Hilux and Corolla Cross.',
    relatedVehicleId: 'vw-polo-gti-modified',
  },
  {
    id: 'q-bmw-r1300gs-telelever',
    track: 'bikes',
    domain: 'Two-Wheel Moto Engineering',
    difficulty: 'Enthusiast',
    prompt:
      'What primary chassis benefit does the EVO Telelever front suspension on the BMW R 1300 GS deliver on bumpy mountain passes?',
    options: [
      'It separates steering geometry from wishbone suspension forces, virtually eliminating severe front-end brake dive while preserving bump compliance',
      'It locks the front wheel rigid above 120 km/h to reduce aerodynamic drag',
      'It adds front-wheel hydraulic drive in Enduro Pro mode',
      'It replaces both front brake discs with an inboard hub drum',
    ],
    correctIndex: 0,
    explanation:
      'By routing braking forces into the A-arm wishbone rather than telescopic fork stanchions, EVO Telelever keeps rake and trail stable under heavy braking so suspension travel remains supple mid-bump.',
    relatedVehicleId: 'bmw-r1300gs-demo',
  },
  {
    id: 'q-bmw-s58-head',
    track: 'cars',
    domain: 'Powertrain & Valvetrain',
    difficulty: 'Master Mechanic',
    prompt:
      'What advanced manufacturing technique does BMW M use on the S58 3.0-litre twin-turbo straight-six in the G82 M4 Competition to manage high boost cylinder temperatures?',
    options: [
      'A 3D-printed sand core for the cylinder head enabling intricate coolant jacket routing around the combustion chambers impossible with conventional casting',
      'Air-cooled finned titanium cylinder liners without liquid coolant',
      'Cast-iron cylinder head bolted to a magnesium open-deck block',
      'Single twin-scroll turbocharger mounted inside the boot floor',
    ],
    correctIndex: 0,
    explanation:
      'The closed-deck S58B30T0 pairs a forged crankshaft with an additively manufactured (3D-printed core) cylinder head that routes coolant passages tightly around exhaust valves and injector bosses.',
    relatedVehicleId: 'bmw-m4-comp-demo',
  },
  {
    id: 'q-ranger-hilux-bakkie',
    track: 'cars',
    domain: 'Chassis, Brakes & Dynamics',
    difficulty: 'Enthusiast',
    prompt:
      'Why can the Next-Gen Ford Ranger Wildtrak V6 engage 4A (permanent automatic 4WD) safely on dry tar, whereas a traditional part-time 4H bakkie transfer case should only engage 4H on loose surfaces?',
    options: [
      '4A uses an electronically controlled multi-plate centre clutch/differential that allows front-to-rear axle speed differences without drivetrain wind-up',
      '4A disconnects the rear prop-shaft and runs pure front-wheel drive above 40 km/h',
      'Part-time 4H disables power steering above 80 km/h',
      '4A inflates and deflates tyres automatically on dry tar',
    ],
    correctIndex: 0,
    explanation:
      'A traditional part-time 4H transfer case locks front and rear propshafts 50:50 without a centre diff, causing transmission wind-up on high-grip tarmac turns. Ford’s e-4WD 4A modulates a multi-plate clutch continuously.',
    relatedVehicleId: 'ford-ranger-nextgen',
  },
  {
    id: 'q-ducati-desmo',
    track: 'bikes',
    domain: 'Two-Wheel Moto Engineering',
    difficulty: 'Master Mechanic',
    prompt:
      'How does Ducati’s Desmodromic valvetrain close its intake and exhaust valves at 14,500+ RPM without suffering coil-spring valve float?',
    options: [
      'Each valve is mechanically opened by one cam lobe/rocker and positively pulled closed by a dedicated closing cam lobe and fork rocker',
      'Electromagnetic solenoids snap the valves shut using 48V supercapacitors',
      'Exhaust backpressure pushes the intake valves closed',
      'Triple concentric titanium coil springs soaked in gearbox oil',
    ],
    correctIndex: 0,
    explanation:
      'Fabio Taglioni’s Desmodromic architecture uses an opening lobe + closing lobe per valve, mechanically guaranteeing exact valve closure timing at extreme MotoGP engine speeds.',
    relatedVehicleId: 'ducati-panigale-v4s',
  },
  {
    id: 'q-nurb-datum',
    track: 'cars',
    domain: 'SA Heritage & Circuits',
    difficulty: 'Master Mechanic',
    prompt:
      'When comparing official Nürburgring Nordschleife factory lap records since 2019, what accounts for the ~4.5 to 5.0 second difference between the 20.600 km and 20.832 km lap times?',
    options: [
      'The 20.832 km full lap includes the 232-metre pit-straight section at T13 (Tribüne 13) that historic Sport Auto 20.6 km tests omitted between start and finish lines',
      'The 20.832 km layout detours around the Grand Prix F1 Mercedes Arena',
      'The 20.600 km layout bypasses the Karussell banked concrete bowl',
      'The 20.832 km layout adds a gravel chicane at Döttinger Höhe',
    ],
    correctIndex: 0,
    explanation:
      'Historically, magazine tests started after T13 and stopped before T13 (20.600 km). Since 2019, Nürburgring 1927 GmbH mandates timing the complete 20.832 km loop starting and finishing at the same T13 line.',
    relatedVehicleId: 'porsche-911-gt3-992',
  },
  {
    id: 'q-ex30-brake-fluid',
    track: 'cars',
    domain: 'Chassis, Brakes & Dynamics',
    difficulty: 'Enthusiast',
    prompt:
      'Why does wet boiling point (e.g. Motul RBF 660 at 204°C wet / 328°C dry) matter so critically on a heavy, rapid EV or turbo car during a Zwartkops track day?',
    options: [
      'Glycol brake fluid is hygroscopic; any absorbed moisture vaporises into compressible gas bubbles inside hot calipers, causing a sudden long/spongy brake pedal',
      'High-boiling brake fluid cools the traction battery inverter directly',
      'DOT 4 fluid increases hydraulic caliper piston area by 25%',
      'Low-boiling fluid causes ABS wheel-speed sensors to demagnetise',
    ],
    correctIndex: 0,
    explanation:
      'Liquid is incompressible, whereas steam/vapour compresses easily. Once caliper temperatures exceed the fluid’s wet boiling point, vapour lock drops braking pressure dramatically.',
    relatedVehicleId: 'volvo-ex30-ev',
  },
];

export function buildQuizDeck(
  track: QuizTrackFilter,
  lengthMode: QuizLengthMode = 'sprint-6'
): EnthusiastQuizQuestion[] {
  const pool =
    track === 'all'
      ? SA_ENTHUSIAST_QUIZ_QUESTIONS
      : SA_ENTHUSIAST_QUIZ_QUESTIONS.filter((q) => q.track === track);

  const targetLen = lengthMode === 'sprint-6' ? Math.min(6, pool.length) : Math.min(10, pool.length);
  return pool.slice(0, targetLen);
}

export function scoreEnthusiastQuiz(
  questions: EnthusiastQuizQuestion[],
  selectedAnswersByQuestionId: Record<string, number>
): QuizFinalEvaluation {
  const totalQuestions = questions.length;
  let score = 0;
  let currentStreak = 0;
  let maxStreak = 0;

  const domainMap = new Map<
    QuizTechnicalDomain,
    { correct: number; total: number }
  >();

  for (const q of questions) {
    const picked = selectedAnswersByQuestionId[q.id];
    const isCorrect = picked === q.correctIndex;

    const existing = domainMap.get(q.domain) ?? { correct: 0, total: 0 };
    existing.total += 1;

    if (isCorrect) {
      score += 1;
      currentStreak += 1;
      maxStreak = Math.max(maxStreak, currentStreak);
      existing.correct += 1;
    } else {
      currentStreak = 0;
    }
    domainMap.set(q.domain, existing);
  }

  const accuracyPct =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const rankTitle: QuizFinalEvaluation['rankTitle'] =
    accuracyPct >= 88
      ? 'Chief Race Engineer'
      : accuracyPct >= 67
      ? 'Kyalami Pit-Wall Strategist'
      : accuracyPct >= 45
      ? 'Clubman Track & Paddock Regular'
      : 'Apprentice Petrolhead';

  const rankSummary =
    rankTitle === 'Chief Race Engineer'
      ? 'Master-level command of valvetrain kinematics, MotoGP crankshaft physics, differential torque vectoring, and Highveld air-density dynamics.'
      : rankTitle === 'Kyalami Pit-Wall Strategist'
      ? 'Strong technical grasp across both four-wheel chassis dynamics and two-wheel superbike architecture.'
      : rankTitle === 'Clubman Track & Paddock Regular'
      ? 'Solid enthusiast instincts - review the missed valvetrain and circuit datum explanations below to sharpen your pit-lane knowledge.'
      : 'Great starting baseline - explore the vehicle spec sheets and dyno curves linked below, then run a rematch.';

  const domainBreakdowns: QuizDomainBreakdown[] = Array.from(
    domainMap.entries()
  ).map(([domain, counts]) => ({
    domain,
    correct: counts.correct,
    total: counts.total,
    accuracyPct:
      counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0,
  }));

  // Pick up to 3 distinct related SA vehicles prioritizing questions the user engaged with
  const recommendedVehicleIds = Array.from(
    new Set(questions.map((q) => q.relatedVehicleId))
  ).slice(0, 3);

  return {
    score,
    totalQuestions,
    accuracyPct,
    maxStreak,
    rankTitle,
    rankSummary,
    domainBreakdowns,
    recommendedVehicleIds,
  };
}
