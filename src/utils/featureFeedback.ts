import { ViewPersona } from '../types/vehicle';

export type FeatureRequestCategory =
  | 'Vehicle Data & Trims'
  | 'Telemetry & Dyno'
  | 'SA Ownership & Calculators'
  | 'Unit Systems & UI';

export type FeatureImpactLevel =
  | 'Nice to Have'
  | 'Important for Buyers'
  | 'Critical Enthusiast Need';

export interface FeatureRequestItem {
  id: string;
  title: string;
  category: FeatureRequestCategory;
  impactLevel: FeatureImpactLevel;
  targetVehicleOrCircuit?: string;
  description: string;
  requesterName: string;
  requesterEmail?: string;
  votes: number;
  status: 'Under Review' | 'Planned' | 'In Progress';
  createdAtIso: string;
}

export interface FeatureRequestFormInput {
  title: string;
  category: FeatureRequestCategory;
  impactLevel: FeatureImpactLevel;
  targetVehicleOrCircuit?: string;
  description: string;
  requesterName?: string;
  requesterEmail?: string;
}

export type FeedbackType =
  | 'General Experience'
  | 'Spec Accuracy / Correction'
  | 'Telemetry & Specs'
  | 'UI & View Modes';

export interface UserFeedbackSubmission {
  id: string;
  feedbackType: FeedbackType;
  rating: number; // 1 to 5
  dataAccuracyRating: number; // 1 to 5
  relatedVehicleId?: string;
  preferredPersona: ViewPersona;
  message: string;
  authorName: string;
  wouldRecommend: boolean;
  createdAtIso: string;
}

export interface UserFeedbackFormInput {
  feedbackType: FeedbackType;
  rating: number;
  dataAccuracyRating: number;
  relatedVehicleId?: string;
  preferredPersona: ViewPersona;
  message: string;
  authorName?: string;
  wouldRecommend: boolean;
}

export const INITIAL_FEATURE_REQUESTS: FeatureRequestItem[] = [
  {
    id: 'feat-gerotek-oval',
    title: 'Add Gerotek High-Speed Oval & Dynamic Handling Track Benchmarks',
    category: 'Telemetry & Dyno',
    impactLevel: 'Critical Enthusiast Need',
    targetVehicleOrCircuit: 'Gerotek Testing Facilities (Pretoria West)',
    description:
      'Include historical Gerotek 1 km sprint trap speeds and high-banked oval top speed tests at Gauteng altitude (1,450m ASL) for SA hot hatches and M-cars.',
    requesterName: 'Tshepo M.',
    votes: 42,
    status: 'In Progress',
    createdAtIso: '2026-11-28T10:15:00Z',
  },
  {
    id: 'feat-kinsey-parts-basket',
    title: 'AA Kinsey Report Crash & Service Parts Basket Breakdown',
    category: 'SA Ownership & Calculators',
    impactLevel: 'Important for Buyers',
    targetVehicleOrCircuit: 'All SA Passenger Cars & Bakkies',
    description:
      'Compare OEM front bumper, headlamp, windscreen, and brake pad basket pricing in ZAR across competing models to expose hidden out-of-warranty repair costs.',
    requesterName: 'heinrich_v',
    votes: 35,
    status: 'Planned',
    createdAtIso: '2026-11-30T14:20:00Z',
  },
  {
    id: 'feat-altitude-dyno-correction',
    title: 'Highveld (JHB) vs Coastal (CPT/DBN) Atmospheric Dyno Toggle',
    category: 'Telemetry & Dyno',
    impactLevel: 'Critical Enthusiast Need',
    targetVehicleOrCircuit: 'Naturally Aspirated vs Turbocharged Models',
    description:
      'Allow toggling dyno curves between Reef altitude (85 kPa atmospheric pressure, ~17% NA loss) and sea-level coastal air density.',
    requesterName: 'Zayd K.',
    votes: 29,
    status: 'Under Review',
    createdAtIso: '2026-12-02T08:45:00Z',
  },
];

export const INITIAL_USER_FEEDBACK: UserFeedbackSubmission[] = [
  {
    id: 'fb-initial-1',
    feedbackType: 'Telemetry & Specs',
    rating: 5,
    dataAccuracyRating: 5,
    relatedVehicleId: 'vw-golf-8-gti-r',
    preferredPersona: 'enthusiast',
    message:
      'The 3D car paint studio and factory camber/toe alignment table saved me a trip to the workshop before my Zwartkops track day. Switching between kW and HP is instant.',
    authorName: 'Liam V. (Centurion)',
    wouldRecommend: true,
    createdAtIso: '2026-12-03T16:10:00Z',
  },
  {
    id: 'fb-initial-2',
    feedbackType: 'UI & View Modes',
    rating: 5,
    dataAccuracyRating: 5,
    relatedVehicleId: 'toyota-hilux-28-gd6-gr-sport',
    preferredPersona: 'calm',
    message:
      'Love the new Calm Quick-Scroll digest! When comparing bakkies on my break I can scan the Drivability Score, Power-to-Weight, and 30-second takeaway without getting overwhelmed.',
    authorName: 'Sipho N. (Midrand)',
    wouldRecommend: true,
    createdAtIso: '2026-12-04T11:30:00Z',
  },
];

export function validateFeatureRequestInput(
  input: FeatureRequestFormInput
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const trimmedTitle = input.title.trim();
  const trimmedDesc = input.description.trim();

  if (trimmedTitle.length < 4) {
    errors.push('Feature title must be at least 4 characters long.');
  }
  if (trimmedDesc.length < 10) {
    errors.push('Feature description must be at least 10 characters long.');
  }
  if (
    input.requesterEmail &&
    input.requesterEmail.trim().length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.requesterEmail.trim())
  ) {
    errors.push('Please enter a valid email address or leave email blank.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function createFeatureRequestItem(
  input: FeatureRequestFormInput,
  nowIso = new Date().toISOString()
): FeatureRequestItem {
  return {
    id: `feat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.trim(),
    category: input.category,
    impactLevel: input.impactLevel,
    targetVehicleOrCircuit: input.targetVehicleOrCircuit?.trim() || undefined,
    description: input.description.trim(),
    requesterName: input.requesterName?.trim() || 'SA Enthusiast',
    requesterEmail: input.requesterEmail?.trim() || undefined,
    votes: 1,
    status: 'Under Review',
    createdAtIso: nowIso,
  };
}

export function toggleFeatureRequestVote(
  requests: FeatureRequestItem[],
  votedIds: string[],
  targetId: string
): { requests: FeatureRequestItem[]; votedIds: string[] } {
  const alreadyVoted = votedIds.includes(targetId);
  const nextVotedIds = alreadyVoted
    ? votedIds.filter((id) => id !== targetId)
    : [...votedIds, targetId];

  const nextRequests = requests.map((item) => {
    if (item.id !== targetId) return item;
    return {
      ...item,
      votes: Math.max(0, item.votes + (alreadyVoted ? -1 : 1)),
    };
  });

  return {
    requests: nextRequests,
    votedIds: nextVotedIds,
  };
}

export function validateFeedbackInput(
  input: UserFeedbackFormInput
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (input.rating < 1 || input.rating > 5) {
    errors.push('Overall satisfaction rating must be between 1 and 5 stars.');
  }
  if (input.dataAccuracyRating < 1 || input.dataAccuracyRating > 5) {
    errors.push('Data accuracy rating must be between 1 and 5 stars.');
  }
  if (input.message.trim().length < 8) {
    errors.push('Feedback message must be at least 8 characters long.');
  }
  return {
    valid: errors.length === 0,
    errors,
  };
}

export function createFeedbackSubmission(
  input: UserFeedbackFormInput,
  nowIso = new Date().toISOString()
): UserFeedbackSubmission {
  return {
    id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    feedbackType: input.feedbackType,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    dataAccuracyRating: Math.min(5, Math.max(1, Math.round(input.dataAccuracyRating))),
    relatedVehicleId: input.relatedVehicleId?.trim() || undefined,
    preferredPersona: input.preferredPersona,
    message: input.message.trim(),
    authorName: input.authorName?.trim() || 'Anonymous Driver',
    wouldRecommend: input.wouldRecommend,
    createdAtIso: nowIso,
  };
}

export interface FeedbackAggregateSummary {
  totalCount: number;
  avgRating: number;
  avgAccuracyRating: number;
  recommendPct: number;
}

export function computeFeedbackAggregateSummary(
  submissions: UserFeedbackSubmission[]
): FeedbackAggregateSummary {
  if (submissions.length === 0) {
    return {
      totalCount: 0,
      avgRating: 5.0,
      avgAccuracyRating: 5.0,
      recommendPct: 100,
    };
  }
  const totalCount = submissions.length;
  const sumRating = submissions.reduce((acc, s) => acc + s.rating, 0);
  const sumAcc = submissions.reduce((acc, s) => acc + s.dataAccuracyRating, 0);
  const recCount = submissions.filter((s) => s.wouldRecommend).length;

  return {
    totalCount,
    avgRating: Number((sumRating / totalCount).toFixed(2)),
    avgAccuracyRating: Number((sumAcc / totalCount).toFixed(2)),
    recommendPct: Math.round((recCount / totalCount) * 100),
  };
}
