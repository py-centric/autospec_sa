const blogNurbImg = './src/assets/images/blog_nurb_telemetry_1796511007044.jpg';
const blogOctaneImg = './src/assets/images/blog_highveld_octane_1796511006395.jpg';
const blogTyreBrakingImg = './src/assets/images/blog_tyre_braking_test_1796511009380.jpg';
const blogBakkieImg = './src/assets/images/bakkie_double_cab_sa_1796462145216.jpg';
const blogEvImg = './src/assets/images/ev_crossover_sa_1796464722560.jpg';

export type BlogCategory =
  | 'All'
  | 'Track & Telemetry'
  | 'SA Fuel & Dyno'
  | 'Tyres & Braking'
  | 'Bakkies & 4x4'
  | 'EV & Hybrid';

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  calloutMetric?: string;
}

export interface SaBlogPost {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<BlogCategory, 'All'>;
  author: string;
  authorRole: string;
  publishedDate: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverCaption: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: BlogArticleSection[];
  relatedVehicleIds: string[];
}

export const SA_BLOG_CATEGORIES: BlogCategory[] = [
  'All',
  'Track & Telemetry',
  'SA Fuel & Dyno',
  'Tyres & Braking',
  'Bakkies & 4x4',
  'EV & Hybrid',
];

export const SA_BLOG_POSTS: SaBlogPost[] = [
  {
    id: 'nurb-weather-telemetry-mk8-golf-r',
    title: 'How Eifel Weather & Semi-Slick Tyres Rewrite Nürburgring Lap Telemetry',
    subtitle:
      'Comparing Golf Mk8 R 20 Years 98 RON dry laps against damp Clubsport runs and wet Sport Auto benchmarks.',
    category: 'Track & Telemetry',
    author: 'Thabo Mokoena',
    authorRole: 'Lead Track Telemetry Editor',
    publishedDate: '2026-11-28',
    readTimeMinutes: 6,
    coverImageUrl: blogNurbImg,
    coverCaption:
      'Damp Eifel forest asphalt between Bergwerk and Kesselchen rewards progressive torque delivery over peak dyno numbers.',
    excerpt:
      'Why a 14°C damp morning on the Nordschleife costs 6.7 seconds over a warm 27°C dry run - and what gear-by-gear RPM traces reveal.',
    keyTakeaways: [
      'Factory OEM Bridgestone Potenza S005 tyres surrender ~3.7s over 20.8 km compared to optional Potenza Race semi-slicks.',
      'Light drizzle drops Hatzenbach and Schwedenkreuz apex speeds by 11%, keeping gears one step taller to manage wheelspin.',
      '98 RON Super Plus allows full ignition advance down the 2.1 km Döttinger Höhe straight, hitting 268 km/h cleanly.',
    ],
    sections: [
      {
        heading: 'Reading RPM, Speed & Gear Traces Together',
        paragraphs: [
          'Looking at a standalone dyno sheet tells you how much power an engine makes at 6,200 RPM, but overlaying lap telemetry reveals where the car actually spends its time. In fourth through seventh gear through Fuchsröhre and Kesselchen, the Mk8 Golf R holds peak torque across a broad 2,800-5,200 RPM plateau.',
          'Under wet Sport Auto conditions (9°C ambient, 89% relative humidity), electronic stability and 4Motion torque vectoring trim throttle openings below 88% out of Adenauer Forst. You can inspect that exact delta directly by toggling Telemetry Mode on any historical lap inside the Golf 8 detail sheet.',
        ],
        calloutMetric: '7:47.31 Dry (27°C Tarmac) vs. 8:04.92 Wet (11°C Tarmac)',
      },
      {
        heading: 'Factory OEM vs. Track-Biased Semi-Slicks',
        paragraphs: [
          'Notarised manufacturer records almost always specify an optional homologated track tyre - such as Bridgestone Potenza Race or Michelin Pilot Sport Cup 2 R - run on 98 RON or 102 RON EU forecourt petrol. Independent media tests like Sport Auto frequently benchmark on standard OEM summer rubber.',
          'Both numbers belong in the comparison table side by side, tagged with exact tyre classification and fuel octane rating so South African buyers know what a showroom-spec car will replicate at Zwartkops or Kyalami.',
        ],
      },
    ],
    relatedVehicleIds: ['vw-golf-8-gti-r', 'bmw-m4-comp-demo', 'porsche-911-gt3-992'],
  },
  {
    id: 'highveld-95-ron-altitude-dyno-truth',
    title: 'Johannesburg 1,700m vs. Cape Town Sea Level: 95 RON Fuel & Turbo vs. NA Acceleration',
    subtitle:
      'Real 0-100, 0-200, and Highveld dyno pull effects across South African 95 RON pump petrol.',
    category: 'SA Fuel & Dyno',
    author: 'Pieter van der Merwe',
    authorRole: 'Powertrain & Dyno Analyst',
    publishedDate: '2026-11-21',
    readTimeMinutes: 5,
    coverImageUrl: blogOctaneImg,
    coverCaption:
      'Testing twin-turbo, EA888 2.0T, and high-revving 9,000 RPM naturally aspirated powertrains from Franschhoek to Gauteng.',
    excerpt:
      'Germany rates high-output engines on 98-102 RON. South African pumps cap at 95 RON unleaded - here is how modern knock control and altitude interact.',
    keyTakeaways: [
      'Naturally aspirated engines like the 992 911 GT3 shed roughly 16-18% air density in Gauteng, widening 0-200 km/h gaps.',
      'Modern Bosch MG1/MED17 ECUs on turbo engines raise wastegate duty cycle to compensate boost, keeping 0-100 km/h close to sea-level claims.',
      'Dropping from EU 98 RON to SA coastal 95 RON pulls 2-4 degrees of timing at peak cylinder pressure - visible cleanly in Stage 1 vs. Stock dyno curves.',
    ],
    sections: [
      {
        heading: 'Why 0-200 km/h Reveals More Than 0-100 km/h',
        paragraphs: [
          'Traction and launch control software govern the first 100 km/h, which is why an all-wheel-drive Golf R or BMW M4 Competition feels devastating off the line in Johannesburg. Above 120 km/h, however, aerodynamic drag and genuine airflow through the cylinders decide 0-200 km/h splits.',
          'Switching to SA 95 RON inland fuel means turbocharged builds with aggressive factory timing - especially Stage 2 Polo GTI and M4 S58 calibrations - rely on conservative knock-retard maps unless supplemented with cleaner intercooling.',
        ],
        calloutMetric: 'M4 Comp xDrive: 3.5s (0-100) · 11.4s (0-200) · 6.4s (0-100-0)',
      },
      {
        heading: 'Reading Economy Claims Against Test Fuel & Tyres',
        paragraphs: [
          'Official SANS/WLTP fuel economy figures are always homologated on narrow low-rolling-resistance Factory OEM tyres and reference 95 RON (or 50ppm ULSD diesel). Stepping up to wider 19-inch performance tyres adds 0.4 to 0.7 L/100km in daily Reef commuting.',
        ],
      },
    ],
    relatedVehicleIds: ['bmw-m4-comp-demo', 'porsche-911-gt3-992', 'vw-polo-gti-modified'],
  },
  {
    id: 'zero-to-100-to-zero-tyres-and-brakes',
    title: '0-100-0 km/h Tested: Why Stopping Distance Separates Performance Tyres from Standard OEM',
    subtitle:
      'Breaking down 6-piston Brembo hardware, semi-slick compound heat, and South African tyre replacement costs.',
    category: 'Tyres & Braking',
    author: 'Ayesha Patel',
    authorRole: 'Chassis & Safety Correspondent',
    publishedDate: '2026-11-12',
    readTimeMinutes: 5,
    coverImageUrl: blogTyreBrakingImg,
    coverCaption:
      'Multi-piston front calipers are only half the 0-100-0 equation - tyre compound shear stiffness under peak longitudinal load decides metres stopped.',
    excerpt:
      'Anyone can quote a 0-100 sprint time, but 0-100-0 measures total powertrain launch plus brake and tyre deceleration in one brutal sequence.',
    keyTakeaways: [
      'The 992 911 GT3 completes 0-100-0 in 5.9 seconds - stopping from 100 km/h in ~2.5 seconds on Cup 2 R semi-slicks.',
      'Fitting track-focused Cup 2 rubber can cut 2.5 metres off dry braking, at roughly double the cost per 10,000 km vs. Pilot Sport 4S.',
      'Checking spare-wheel limits matters: most hot hatches supply an 80 km/h T-speed space-saver "Marie biscuit" wheel or compressor repair kit.',
    ],
    sections: [
      {
        heading: 'Staggered vs. Symmetric Setups on SA Roads',
        paragraphs: [
          'Staggered rear-biased fitments like the BMW M4 Competition (275 front / 285 rear) maximise launch traction and rear-axle thermal capacity, but prevent front-to-rear rotation to even out wear.',
          'Symmetric 225/40 R18 setups on the Golf GTI allow cross-rotation every 10,000 km - trimming five-year SA replacement budgets by thousands of Rand.',
        ],
        calloutMetric: 'GT3 0-100-0: 5.9s · Ducati Panigale V4 S: 5.7s · Golf 8 GTI: 9.8s',
      },
      {
        heading: 'What to Inspect Before High-Speed Braking',
        paragraphs: [
          'Always verify cold tyre pressures on the B-pillar placard before highway or track sessions. Under-inflated shoulders build excess carcass heat on coarse South African chip-seal tar, raising blowout risk when approaching 200 km/h.',
        ],
      },
    ],
    relatedVehicleIds: ['porsche-911-gt3-992', 'ducati-panigale-v4s', 'yamaha-r1m-preowned'],
  },
  {
    id: 'sa-bakkie-ground-clearance-50ppm-diesel',
    title: 'Approach, Departure & 50ppm Diesel: Specifying Hilux GR-S vs. Ranger Raptor for Karoo Trips',
    subtitle:
      'Why geometry angles, all-terrain tyre speed governors, and sulphur limits define real SA touring capability.',
    category: 'Bakkies & 4x4',
    author: 'Jaco Pretorius',
    authorRole: '4x4 & Overland Specialist',
    publishedDate: '2026-11-04',
    readTimeMinutes: 4,
    coverImageUrl: blogBakkieImg,
    coverCaption:
      'True overland readiness balances 227-272mm ground clearance, steel underbody shielding, and clean 50ppm ULSD availability.',
    excerpt:
      'Compare Toyota Hilux GD-6 and Ford Ranger Raptor approach angles, wading depth, full-size spares, and why 180 km/h governors exist on AT rubber.',
    keyTakeaways: [
      'Next-Gen Ranger Raptor delivers 32° approach and 272 mm clearance with Fox Live Valve dampers and BFGoodrich KO2 tyres.',
      'All-Terrain sidewalls limit continuous safe speed, triggering 175-180 km/h factory governors (meaning no 0-200 km/h sprint figure).',
      'Both Hilux 2.8 GD-6 and Ranger V6 TDCi require 50ppm low-sulphur diesel - 500ppm agricultural diesel voids injector warranty.',
    ],
    sections: [
      {
        heading: 'Spare Wheel & Remote Route Readiness',
        paragraphs: [
          'Unlike performance coupes that ship with 12V compressors and sealant cans, South African double-cab bakkies include full-size underbody spare wheels rated for normal highway cruising - critical when punching a sidewall on sharp shale in the Tankwa Karoo.',
        ],
        calloutMetric: 'Ranger Raptor: 272 mm Clearance · 32° Approach · 850 mm Wading',
      },
    ],
    relatedVehicleIds: ['toyota-hilux-gd6', 'ford-ranger-nextgen', 'bmw-r1300gs-demo'],
  },
  {
    id: 'ev-phev-zero-altitude-loss-sa',
    title: 'Zero Highveld Loss: Why the Volvo EX30 & Audi Q8 PHEV Thrash Petrol Rivals at Kyalami',
    subtitle:
      'Thin Reef air cannot starve an electric motor - exploring 0-100, 180 km/h governors, and SA NCAP parity.',
    category: 'EV & Hybrid',
    author: 'Naledi Khumalo',
    authorRole: 'Electrification & Efficiency Editor',
    publishedDate: '2026-10-27',
    readTimeMinutes: 4,
    coverImageUrl: blogEvImg,
    coverCaption:
      'Dual-motor 315 kW electric torque arrives instantaneously at 1,700 metres above sea level with zero octane sensitivity.',
    excerpt:
      'Electric and plug-in hybrid powertrains sidestep South Africa’s Reef oxygen deficit and 95 RON fuel ceiling - changing real-world overtaking metrics.',
    keyTakeaways: [
      'Volvo EX30 Twin Motor sprints 0-100 km/h in 3.6s anywhere in South Africa, though Volvo governs top speed to 180 km/h.',
      'Audi Q8 60 TFSI e combines 95 RON V6 turbo power with a 17.9 kWh HV pack for a 5.6s sprint and 9.2s 0-100-0 stop.',
      'Checking Euro NCAP vs. ZA spec parity confirms both EX30 and Q8 retain full 7-airbag and ADAS hardware locally.',
    ],
    sections: [
      {
        heading: 'Torque Delivery vs. Top-Speed Governors',
        paragraphs: [
          'While an EX30 Twin Motor shadows a M4 Competition to 100 km/h, its battery thermal management and efficiency target cap Vmax at 180 km/h - explaining why Kyalami lap times level out on the pit straight compared to the ungoverned ICE coupes.',
        ],
        calloutMetric: 'Volvo EX30 Twin Motor: 3.6s (0-100) · 7.4s (0-100-0) · 180 km/h Gov',
      },
    ],
    relatedVehicleIds: ['volvo-ex30-ev', 'audi-q8-phev', 'toyota-corolla-cross-demo'],
  },
];

export function filterBlogPosts(
  posts: SaBlogPost[],
  category: BlogCategory,
  searchQuery: string
): SaBlogPost[] {
  const q = searchQuery.trim().toLowerCase();
  return posts.filter((post) => {
    const matchesCategory = category === 'All' || post.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    const haystack = [
      post.title,
      post.subtitle,
      post.category,
      post.author,
      post.excerpt,
      ...post.keyTakeaways,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export async function fetchSaNewsInsights(
  category: BlogCategory = 'All',
  searchQuery = ''
): Promise<SaBlogPost[]> {
  return filterBlogPosts(SA_BLOG_POSTS, category, searchQuery);
}
