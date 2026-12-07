import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  MessageSquarePlus,
  Send,
  Sparkles,
  Star,
  ThumbsUp,
} from 'lucide-react';
import { VehicleListing, ViewPersona } from '../types/vehicle';
import {
  computeFeedbackAggregateSummary,
  createFeatureRequestItem,
  createFeedbackSubmission,
  FeatureImpactLevel,
  FeatureRequestCategory,
  FeatureRequestItem,
  FeedbackType,
  INITIAL_FEATURE_REQUESTS,
  INITIAL_USER_FEEDBACK,
  toggleFeatureRequestVote,
  UserFeedbackSubmission,
  validateFeatureRequestInput,
  validateFeedbackInput,
} from '../utils/featureFeedback';

const FEATURE_REQUESTS_STORAGE_KEY = 'autospec-feature-requests-v1';
const FEATURE_VOTES_STORAGE_KEY = 'autospec-feature-votes-v1';
const USER_FEEDBACK_STORAGE_KEY = 'autospec-user-feedback-v1';

interface FeatureRequestAndFeedbackPanelProps {
  vehicles: VehicleListing[];
  activePersona: ViewPersona;
  defaultVehicleId?: string;
}

const FEATURE_CATEGORIES: FeatureRequestCategory[] = [
  'Telemetry & Dyno',
  'Vehicle Data & Trims',
  'SA Ownership & Calculators',
  'Unit Systems & UI',
];

const IMPACT_LEVELS: FeatureImpactLevel[] = [
  'Critical Enthusiast Need',
  'Important for Buyers',
  'Nice to Have',
];

const FEEDBACK_TYPES: FeedbackType[] = [
  'General Experience',
  'Spec Accuracy / Correction',
  'Telemetry & Specs',
  'UI & View Modes',
];

export function FeatureRequestAndFeedbackPanel({
  vehicles,
  activePersona,
  defaultVehicleId = '',
}: FeatureRequestAndFeedbackPanelProps) {
  // Persisted Feature Requests state
  const [featureRequests, setFeatureRequests] = useState<FeatureRequestItem[]>(() => {
    if (typeof window === 'undefined') return INITIAL_FEATURE_REQUESTS;
    try {
      const raw = window.localStorage.getItem(FEATURE_REQUESTS_STORAGE_KEY);
      if (!raw) return INITIAL_FEATURE_REQUESTS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0
        ? (parsed as FeatureRequestItem[])
        : INITIAL_FEATURE_REQUESTS;
    } catch {
      return INITIAL_FEATURE_REQUESTS;
    }
  });

  const [votedRequestIds, setVotedRequestIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(FEATURE_VOTES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });

  // Persisted Feedback Submissions state
  const [feedbackList, setFeedbackList] = useState<UserFeedbackSubmission[]>(() => {
    if (typeof window === 'undefined') return INITIAL_USER_FEEDBACK;
    try {
      const raw = window.localStorage.getItem(USER_FEEDBACK_STORAGE_KEY);
      if (!raw) return INITIAL_USER_FEEDBACK;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0
        ? (parsed as UserFeedbackSubmission[])
        : INITIAL_USER_FEEDBACK;
    } catch {
      return INITIAL_USER_FEEDBACK;
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        FEATURE_REQUESTS_STORAGE_KEY,
        JSON.stringify(featureRequests)
      );
    }
  }, [featureRequests]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        FEATURE_VOTES_STORAGE_KEY,
        JSON.stringify(votedRequestIds)
      );
    }
  }, [votedRequestIds]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        USER_FEEDBACK_STORAGE_KEY,
        JSON.stringify(feedbackList)
      );
    }
  }, [feedbackList]);

  // Form 1: Request Feature Form state
  const [featTitle, setFeatTitle] = useState('');
  const [featCategory, setFeatCategory] = useState<FeatureRequestCategory>(
    'Telemetry & Dyno'
  );
  const [featImpact, setFeatImpact] = useState<FeatureImpactLevel>(
    'Important for Buyers'
  );
  const [featTarget, setFeatTarget] = useState('');
  const [featDescription, setFeatDescription] = useState('');
  const [featRequesterName, setFeatRequesterName] = useState('');
  const [featRequesterEmail, setFeatRequesterEmail] = useState('');
  const [featErrors, setFeatErrors] = useState<string[]>([]);
  const [featSuccessBanner, setFeatSuccessBanner] = useState<string | null>(null);

  // Form 2: Provide Feedback Form state
  const [fbType, setFbType] = useState<FeedbackType>('General Experience');
  const [fbRating, setFbRating] = useState<number>(5);
  const [fbAccuracyRating, setFbAccuracyRating] = useState<number>(5);
  const [fbVehicleId, setFbVehicleId] = useState<string>(defaultVehicleId);
  const [fbPersona, setFbPersona] = useState<ViewPersona>(activePersona);
  const [fbMessage, setFbMessage] = useState('');
  const [fbAuthorName, setFbAuthorName] = useState('');
  const [fbWouldRecommend, setFbWouldRecommend] = useState<boolean>(true);
  const [fbErrors, setFbErrors] = useState<string[]>([]);
  const [fbSuccessBanner, setFbSuccessBanner] = useState<string | null>(null);

  useEffect(() => {
    setFbPersona(activePersona);
  }, [activePersona]);

  const sortedFeatureRequests = useMemo(
    () => [...featureRequests].sort((a, b) => b.votes - a.votes),
    [featureRequests]
  );

  const feedbackSummary = useMemo(
    () => computeFeedbackAggregateSummary(feedbackList),
    [feedbackList]
  );

  const handleFeatureRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateFeatureRequestInput({
      title: featTitle,
      category: featCategory,
      impactLevel: featImpact,
      targetVehicleOrCircuit: featTarget,
      description: featDescription,
      requesterName: featRequesterName,
      requesterEmail: featRequesterEmail,
    });

    if (!validation.valid) {
      setFeatErrors(validation.errors);
      setFeatSuccessBanner(null);
      return;
    }

    const newItem = createFeatureRequestItem({
      title: featTitle,
      category: featCategory,
      impactLevel: featImpact,
      targetVehicleOrCircuit: featTarget,
      description: featDescription,
      requesterName: featRequesterName,
      requesterEmail: featRequesterEmail,
    });

    setFeatureRequests((prev) => [newItem, ...prev]);
    setVotedRequestIds((prev) => [...prev, newItem.id]);
    setFeatErrors([]);
    setFeatTitle('');
    setFeatTarget('');
    setFeatDescription('');
    setFeatSuccessBanner(
      `Feature request "${newItem.title}" logged to the AutoSpec SA roadmap!`
    );
  };

  const handleToggleVote = (id: string) => {
    const result = toggleFeatureRequestVote(featureRequests, votedRequestIds, id);
    setFeatureRequests(result.requests);
    setVotedRequestIds(result.votedIds);
  };

  const handleFeedbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateFeedbackInput({
      feedbackType: fbType,
      rating: fbRating,
      dataAccuracyRating: fbAccuracyRating,
      relatedVehicleId: fbVehicleId,
      preferredPersona: fbPersona,
      message: fbMessage,
      authorName: fbAuthorName,
      wouldRecommend: fbWouldRecommend,
    });

    if (!validation.valid) {
      setFbErrors(validation.errors);
      setFbSuccessBanner(null);
      return;
    }

    const created = createFeedbackSubmission({
      feedbackType: fbType,
      rating: fbRating,
      dataAccuracyRating: fbAccuracyRating,
      relatedVehicleId: fbVehicleId,
      preferredPersona: fbPersona,
      message: fbMessage,
      authorName: fbAuthorName,
      wouldRecommend: fbWouldRecommend,
    });

    setFeedbackList((prev) => [created, ...prev]);
    setFbErrors([]);
    setFbMessage('');
    setFbSuccessBanner(
      `Thank you, ${created.authorName}! Your ${created.rating}/5 feedback has been recorded.`
    );
  };

  return (
    <section
      data-testid="feature-request-and-feedback-hub"
      aria-label="Request a Feature & Provide Feedback"
      className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6"
    >
      {/* Top Banner Header & Live Community Metrics */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Community Roadmap & Specification Quality Hub</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Request a Feature & Provide Feedback
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 max-w-2xl">
            Propose new South African track benchmarks, calculators, or vehicle trims - or submit feedback on spec accuracy, 3D models, and viewing modes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Roadmap Requests: </span>
            <strong
              data-testid="feature-requests-count"
              className="text-slate-900 dark:text-white"
            >
              {featureRequests.length}
            </strong>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1117] border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Satisfaction: </span>
            <strong
              data-testid="feedback-avg-rating"
              className="text-emerald-700 dark:text-emerald-400"
            >
              {feedbackSummary.avgRating}/5.0
            </strong>{' '}
            <span className="text-slate-400">({feedbackSummary.recommendPct}% rec)</span>
          </div>
        </div>
      </div>

      {/* Two-Column Split: Left = Request a Feature Form + Roadmap | Right = Provide Feedback Form + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (6 cols): Request a Feature Form & Upvotable Roadmap */}
        <div className="lg:col-span-6 space-y-5">
          <form
            data-testid="request-feature-form"
            onSubmit={handleFeatureRequestSubmit}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-4 sm:p-5 space-y-4"
            noValidate
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Lightbulb
                  className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Request a Feature Form
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Public Roadmap Queue
              </span>
            </div>

            {featErrors.length > 0 && (
              <div
                data-testid="feature-request-error-alert"
                role="alert"
                className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 space-y-1"
              >
                {featErrors.map((err) => (
                  <div key={err}>• {err}</div>
                ))}
              </div>
            )}

            {featSuccessBanner && (
              <div
                data-testid="feature-request-success-alert"
                role="status"
                className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{featSuccessBanner}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label
                  htmlFor="feat-title-input"
                  className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Feature Title <span className="text-[#C93B2B]">*</span>
                </label>
                <input
                  id="feat-title-input"
                  data-testid="feat-title-input"
                  type="text"
                  value={featTitle}
                  onChange={(e) => setFeatTitle(e.target.value)}
                  placeholder="e.g., Add Aldo Scribante Circuit Lap Registry or Dyno Altitude Correction"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="feat-category-select"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Feature Category
                  </label>
                  <select
                    id="feat-category-select"
                    data-testid="feat-category-select"
                    value={featCategory}
                    onChange={(e) =>
                      setFeatCategory(e.target.value as FeatureRequestCategory)
                    }
                    className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    {FEATURE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="feat-impact-select"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Priority / Buyer Impact
                  </label>
                  <select
                    id="feat-impact-select"
                    data-testid="feat-impact-select"
                    value={featImpact}
                    onChange={(e) =>
                      setFeatImpact(e.target.value as FeatureImpactLevel)
                    }
                    className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    {IMPACT_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="feat-target-input"
                  className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Target Vehicle, Circuit, or Module (Optional)
                </label>
                <input
                  id="feat-target-input"
                  data-testid="feat-target-input"
                  type="text"
                  value={featTarget}
                  onChange={(e) => setFeatTarget(e.target.value)}
                  placeholder="e.g., BMW M3 Touring, Kyalami Grand Prix Circuit, or Compare Tool"
                  className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <label
                  htmlFor="feat-description-textarea"
                  className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Detailed Specification & Use Case <span className="text-[#C93B2B]">*</span>
                </label>
                <textarea
                  id="feat-description-textarea"
                  data-testid="feat-description-textarea"
                  rows={3}
                  value={featDescription}
                  onChange={(e) => setFeatDescription(e.target.value)}
                  placeholder="Describe what data points, 3D tools, or SA ownership metrics should be included..."
                  className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="feat-name-input"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Your Name / Handle (Optional)
                  </label>
                  <input
                    id="feat-name-input"
                    data-testid="feat-name-input"
                    type="text"
                    value={featRequesterName}
                    onChange={(e) => setFeatRequesterName(e.target.value)}
                    placeholder="e.g., Kabelo M."
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="feat-email-input"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Email for Status Updates (Optional)
                  </label>
                  <input
                    id="feat-email-input"
                    data-testid="feat-email-input"
                    type="email"
                    value={featRequesterEmail}
                    onChange={(e) => setFeatRequesterEmail(e.target.value)}
                    placeholder="driver@example.co.za"
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              data-testid="submit-feature-request-btn"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#C93B2B] hover:bg-[#b23224] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Submit Feature Request</span>
            </button>
          </form>

          {/* Community Feature Requests Board with Upvoting */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Top Requested Features (Vote to Prioritize)
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Sorted by Votes
              </span>
            </div>

            <div
              data-testid="feature-requests-list"
              className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1"
            >
              {sortedFeatureRequests.map((item) => {
                const hasVoted = votedRequestIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    data-testid={`feature-request-card-${item.id}`}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0D1117] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                          {item.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            item.status === 'In Progress'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : item.status === 'Planned'
                              ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                        {item.title}
                      </h4>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                      <div className="text-[11px] font-mono text-slate-400 pt-0.5">
                        Requested by {item.requesterName} · {item.impactLevel}
                        {item.targetVehicleOrCircuit
                          ? ` · Target: ${item.targetVehicleOrCircuit}`
                          : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`feature-vote-btn-${item.id}`}
                      aria-pressed={hasVoted}
                      onClick={() => handleToggleVote(item.id)}
                      className={`shrink-0 flex flex-col items-center justify-center px-2.5 py-2 rounded-md border font-mono text-xs font-bold transition-colors cursor-pointer ${
                        hasVoted
                          ? 'bg-[#C93B2B] border-[#C93B2B] text-white'
                          : 'bg-white dark:bg-[#131822] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#C93B2B]'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5 mb-0.5" aria-hidden="true" />
                      <span>{item.votes}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (6 cols): Provide Feedback Form & Recent Community Feedback */}
        <div className="lg:col-span-6 space-y-5">
          <form
            data-testid="provide-feedback-form"
            onSubmit={handleFeedbackSubmit}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-4 sm:p-5 space-y-4"
            noValidate
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquarePlus
                  className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Provide Feedback Form
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Spec Quality & UX Review
              </span>
            </div>

            {fbErrors.length > 0 && (
              <div
                data-testid="feedback-error-alert"
                role="alert"
                className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 space-y-1"
              >
                {fbErrors.map((err) => (
                  <div key={err}>• {err}</div>
                ))}
              </div>
            )}

            {fbSuccessBanner && (
              <div
                data-testid="feedback-success-alert"
                role="status"
                className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{fbSuccessBanner}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="fb-type-select"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Feedback Topic
                  </label>
                  <select
                    id="fb-type-select"
                    data-testid="fb-type-select"
                    value={fbType}
                    onChange={(e) => setFbType(e.target.value as FeedbackType)}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    {FEEDBACK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fb-vehicle-select"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Related SA Vehicle (Optional)
                  </label>
                  <select
                    id="fb-vehicle-select"
                    data-testid="fb-vehicle-select"
                    value={fbVehicleId}
                    onChange={(e) => setFbVehicleId(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    <option value="">General Platform / All Models</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.year} {v.brand} {v.model}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interactive Star Ratings: Overall Experience & Spec Data Accuracy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-md bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Overall Experience Rating ({fbRating}/5)
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        data-testid={`fb-rating-star-${starVal}`}
                        onClick={() => setFbRating(starVal)}
                        aria-label={`Rate overall experience ${starVal} out of 5`}
                        className={`p-1 rounded transition-colors cursor-pointer ${
                          starVal <= fbRating
                            ? 'text-amber-500'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            starVal <= fbRating ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Spec Data Accuracy ({fbAccuracyRating}/5)
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        data-testid={`fb-accuracy-star-${starVal}`}
                        onClick={() => setFbAccuracyRating(starVal)}
                        aria-label={`Rate spec accuracy ${starVal} out of 5`}
                        className={`p-1 rounded transition-colors cursor-pointer ${
                          starVal <= fbAccuracyRating
                            ? 'text-emerald-500'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            starVal <= fbAccuracyRating ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="fb-message-textarea"
                  className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Your Feedback, Spec Correction, or Review <span className="text-[#C93B2B]">*</span>
                </label>
                <textarea
                  id="fb-message-textarea"
                  data-testid="fb-message-textarea"
                  rows={3}
                  value={fbMessage}
                  onChange={(e) => setFbMessage(e.target.value)}
                  placeholder="Share your thoughts on our 3D car & track views, alignment data, calm quick-scroll mode, or flag a spec correction..."
                  className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label
                    htmlFor="fb-author-input"
                    className="block font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Your Name & City (Optional)
                  </label>
                  <input
                    id="fb-author-input"
                    data-testid="fb-author-input"
                    type="text"
                    value={fbAuthorName}
                    onChange={(e) => setFbAuthorName(e.target.value)}
                    placeholder="e.g., Annelize D. (Stellenbosch)"
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  />
                </div>

                <label className="inline-flex items-center gap-2 pt-4 cursor-pointer select-none text-slate-700 dark:text-slate-200 font-semibold">
                  <input
                    type="checkbox"
                    data-testid="fb-recommend-checkbox"
                    checked={fbWouldRecommend}
                    onChange={(e) => setFbWouldRecommend(e.target.checked)}
                    className="accent-[#C93B2B] w-4 h-4"
                  />
                  <span>I would recommend AutoSpec SA to a friend</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              data-testid="submit-feedback-btn"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-xs font-bold transition-opacity cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Submit Feedback</span>
            </button>
          </form>

          {/* Recent Community Feedback Stream */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recent Community Feedback ({feedbackList.length})
              </span>
              <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                Data Accuracy: {feedbackSummary.avgAccuracyRating}/5.0
              </span>
            </div>

            <div
              data-testid="feedback-submissions-list"
              className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1"
            >
              {feedbackList.map((fb) => {
                const matchedVehicle = vehicles.find((v) => v.id === fb.relatedVehicleId);
                return (
                  <div
                    key={fb.id}
                    data-testid={`feedback-card-${fb.id}`}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0D1117] space-y-1.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                          {fb.feedbackType}
                        </span>
                        {matchedVehicle && (
                          <span className="px-2 py-0.5 rounded bg-[#C93B2B]/10 dark:bg-[#EF5340]/15 text-[#C93B2B] dark:text-[#EF5340] font-mono text-[10px] font-semibold">
                            {matchedVehicle.brand} {matchedVehicle.model}
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-amber-500 font-bold">
                        {'★'.repeat(fb.rating)}
                        {'☆'.repeat(Math.max(0, 5 - fb.rating))} ({fb.rating}/5)
                      </div>
                    </div>

                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      &ldquo;{fb.message}&rdquo;
                    </p>

                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-0.5">
                      <span>
                        {fb.authorName} · {fb.preferredPersona.toUpperCase()} view
                      </span>
                      <span>Accuracy: {fb.dataAccuracyRating}/5</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
