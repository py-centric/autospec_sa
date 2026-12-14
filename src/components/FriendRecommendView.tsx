import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Send,
  Share2,
  Trash2,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  FriendArchetype,
  FriendRecommendationRecord,
  PowertrainType,
  VehicleListing,
} from '../types/vehicle';
import {
  buildFriendRecommendationMessage,
  buildWhatsAppShareUrl,
  formatEfficiency,
  formatPowertrainLabel,
  formatZar,
  FRIEND_ARCHETYPE_META,
  getEffectivePrice,
  recommendVehiclesForFriend,
} from '../utils/calculations';

interface FriendRecommendViewProps {
  initialVehicleId?: string | null;
  savedHistory: FriendRecommendationRecord[];
  onSaveRecommendation: (record: FriendRecommendationRecord) => void;
  onDeleteRecommendation: (id: string) => void;
  onInspectVehicle: (vehicle: VehicleListing) => void;
}

const ARCHETYPES = Object.keys(FRIEND_ARCHETYPE_META) as FriendArchetype[];

export function FriendRecommendView({
  initialVehicleId,
  savedHistory,
  onSaveRecommendation,
  onDeleteRecommendation,
  onInspectVehicle,
}: FriendRecommendViewProps) {
  const [friendName, setFriendName] = useState('Thabo');
  const [archetype, setArchetype] = useState<FriendArchetype>('daily-commuter');
  const [maxBudgetZar, setMaxBudgetZar] = useState<number>(850000);
  const [preferredPowertrain, setPreferredPowertrain] = useState<'any' | PowertrainType>('any');
  const [includeMotorbikes, setIncludeMotorbikes] = useState<boolean>(true);
  const [personalNote, setPersonalNote] = useState(
    'Strong SA dealer footprint, clean spec sheet, and solid 5-year running numbers.'
  );
  const [selectedSpotVehicleId, setSelectedSpotVehicleId] = useState<string>(
    initialVehicleId ?? ''
  );
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialVehicleId) {
      setSelectedSpotVehicleId(initialVehicleId);
      const found = SA_VEHICLES.find((v) => v.id === initialVehicleId);
      if (found) {
        setMaxBudgetZar((prev) =>
          Math.max(prev, Math.ceil(getEffectivePrice(found) / 50000) * 50000)
        );
        if (found.category === 'motorbike') {
          setIncludeMotorbikes(true);
          setArchetype('two-wheel-rider');
        }
      }
    }
  }, [initialVehicleId]);

  const recommendations = useMemo(
    () =>
      recommendVehiclesForFriend(SA_VEHICLES, {
        friendName,
        archetype,
        maxBudgetZar,
        preferredPowertrain,
        includeMotorbikes,
      }),
    [friendName, archetype, maxBudgetZar, preferredPowertrain, includeMotorbikes]
  );

  const spotlightVehicle = useMemo(
    () =>
      selectedSpotVehicleId
        ? SA_VEHICLES.find((v) => v.id === selectedSpotVehicleId) ?? null
        : null,
    [selectedSpotVehicleId]
  );

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://autospec.co.za';

  const handleWebShareVehicle = async (vehicle: VehicleListing) => {
    const payload = buildFriendRecommendationMessage(
      vehicle,
      friendName,
      archetype,
      personalNote,
      origin
    );
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(payload);
        setActionNotice(`Shared ${vehicle.brand} ${vehicle.model} recommendation for ${friendName || 'your friend'}.`);
        window.setTimeout(() => setActionNotice(null), 2800);
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${payload.text} ${payload.url}`);
        setCopiedId(vehicle.id);
        setActionNotice(`Copied tailored message for ${friendName || 'your friend'} - ready to paste into WhatsApp.`);
        window.setTimeout(() => {
          setCopiedId(null);
          setActionNotice(null);
        }, 2800);
      } catch {
        // Fallback silently
      }
    }
  };

  const handleCopyMessage = async (vehicle: VehicleListing) => {
    const payload = buildFriendRecommendationMessage(
      vehicle,
      friendName,
      archetype,
      personalNote,
      origin
    );
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${payload.text} ${payload.url}`);
        setCopiedId(vehicle.id);
        window.setTimeout(() => setCopiedId(null), 2200);
      } catch {
        // Ignore clipboard errors
      }
    }
  };

  const handleSaveToHistory = (vehicle: VehicleListing) => {
    const record: FriendRecommendationRecord = {
      id: `frec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      vehicleId: vehicle.id,
      friendName: friendName.trim() || 'Mate',
      archetype,
      friendBudgetZar: maxBudgetZar,
      personalNote: personalNote.trim(),
      createdAtIso: new Date().toISOString(),
    };
    onSaveRecommendation(record);
    setActionNotice(
      `Saved ${vehicle.brand} ${vehicle.model} recommendation for ${record.friendName}.`
    );
    window.setTimeout(() => setActionNotice(null), 2800);
  };

  const spotlightPayload = spotlightVehicle
    ? buildFriendRecommendationMessage(
        spotlightVehicle,
        friendName,
        archetype,
        personalNote,
        origin
      )
    : null;

  return (
    <div className="space-y-6" data-testid="friend-recommend-view">
      {/* Header */}
      <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Peer Spec Advisor · WhatsApp & Web Share Ready
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2.5">
              <Users className="w-6 h-6 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>Recommend a Vehicle to a Friend</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Match a friend&apos;s South African budget and driving style to the strongest SA specs, then send a pre-filled WhatsApp or Web Share link straight to that vehicle&apos;s sheet.
            </p>
          </div>
        </div>

        {/* Friend Profile Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
          <div className="md:col-span-3">
            <label
              htmlFor="friend-name-input"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Friend&apos;s Name
            </label>
            <input
              id="friend-name-input"
              type="text"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              placeholder="e.g. Thabo, Claire, Sipho"
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="friend-budget-select"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Friend&apos;s Max Budget (ZAR)
            </label>
            <select
              id="friend-budget-select"
              value={maxBudgetZar}
              onChange={(e) => setMaxBudgetZar(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white text-sm font-mono"
            >
              <option value={300000}>Up to R 300 000</option>
              <option value={450000}>Up to R 450 000</option>
              <option value={650000}>Up to R 650 000</option>
              <option value={850000}>Up to R 850 000</option>
              <option value={1200000}>Up to R 1 200 000</option>
              <option value={1800000}>Up to R 1 800 000</option>
              <option value={3600000}>Up to R 3 600 000+</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="friend-powertrain-select"
              className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Powertrain Preference
            </label>
            <select
              id="friend-powertrain-select"
              value={preferredPowertrain}
              onChange={(e) =>
                setPreferredPowertrain(e.target.value as 'any' | PowertrainType)
              }
              className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white text-sm"
            >
              <option value="any">Any Powertrain</option>
              <option value="ICE">ICE (Petrol / Diesel)</option>
              <option value="HEV">HEV (Hybrid)</option>
              <option value="PHEV">PHEV (Plug-in Hybrid)</option>
              <option value="EV">EV (Pure Electric)</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-end pb-1.5">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-slate-800 dark:text-slate-200 cursor-pointer w-full">
              <input
                type="checkbox"
                checked={includeMotorbikes}
                onChange={(e) => setIncludeMotorbikes(e.target.checked)}
                className="accent-[#C93B2B] dark:accent-[#EF5340]"
              />
              <span className="font-medium">Include Motorbikes</span>
            </label>
          </div>
        </div>

        {/* Archetype Selector */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Friend&apos;s Driving Profile
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ARCHETYPES.map((key) => {
              const meta = FRIEND_ARCHETYPE_META[key];
              const active = archetype === key;
              return (
                <button
                  key={key}
                  type="button"
                  data-testid={`friend-archetype-${key}`}
                  onClick={() => setArchetype(key)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-[#0E121A]'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {meta.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {meta.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Personal Note */}
        <div>
          <label
            htmlFor="friend-personal-note"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
          >
            Personal Message Note (Included in WhatsApp & Web Share)
          </label>
          <input
            id="friend-personal-note"
            type="text"
            value={personalNote}
            onChange={(e) => setPersonalNote(e.target.value)}
            placeholder="Why does this car or bike fit them?"
            className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C93B2B]"
          />
        </div>

        {actionNotice && (
          <div
            role="status"
            className="px-3.5 py-2 rounded-md border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-xs font-medium text-emerald-800 dark:text-emerald-300"
          >
            {actionNotice}
          </div>
        )}
      </section>

      {/* Spotlight Composer when clicked directly from a Vehicle Detail Modal */}
      {spotlightVehicle && spotlightPayload && (
        <section
          data-testid="friend-spotlight-composer"
          className="bg-white dark:bg-[#131822] border-2 border-[#C93B2B]/50 dark:border-[#EF5340]/50 rounded-lg p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                Direct Vehicle Recommendation
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Send {spotlightVehicle.year} {spotlightVehicle.brand} {spotlightVehicle.model} to {friendName || 'Friend'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSpotVehicleId('')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Clear Pick
            </button>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 rounded-md p-3">
            {spotlightPayload.text} {spotlightPayload.url}
          </pre>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={buildWhatsAppShareUrl(spotlightPayload)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="friend-spotlight-whatsapp"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Send via WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => handleWebShareVehicle(spotlightVehicle)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Web Share</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveToHistory(spotlightVehicle)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Log Recommendation</span>
            </button>
          </div>
        </section>
      )}

      {/* Ranked Friend Recommendations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Top SA Matches for {friendName.trim() || 'Your Friend'} ({FRIEND_ARCHETYPE_META[archetype].label})
          </h2>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing top 6 of {recommendations.length} ranked vehicles
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommendations.slice(0, 6).map((rec, idx) => {
            const v = rec.vehicle;
            const payload = buildFriendRecommendationMessage(
              v,
              friendName,
              archetype,
              personalNote,
              origin
            );
            const waUrl = buildWhatsAppShareUrl(payload);
            const isCopied = copiedId === v.id;

            return (
              <article
                key={v.id}
                data-testid={`friend-rec-card-${v.id}`}
                className="flex flex-col justify-between bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
              >
                <div>
                  <div className="relative h-40 bg-slate-900">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={v.imageUrl}
                      alt={`${v.brand} ${v.model}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <div className="font-mono text-[11px] text-slate-200">
                          #{idx + 1} Match · {formatPowertrainLabel(v)}
                        </div>
                        <div className="font-display text-base font-bold leading-tight">
                          {v.brand} {v.model}
                        </div>
                      </div>
                      <div className="font-mono text-sm font-bold text-emerald-300 tabular-nums">
                        {rec.matchScorePct}%
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatZar(getEffectivePrice(v))}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        ~{formatZar(rec.estimatedMonthlyFinanceZar)}/mo finance
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {v.powerKw} kW · {formatEfficiency(v)} · {formatZar(rec.estimatedMonthlyRunningZar)}/mo running
                    </div>

                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-2.5">
                      {rec.matchReasons.map((reason) => (
                        <li key={reason} className="flex items-start gap-1.5">
                          <span className="text-[#C93B2B] dark:text-[#EF5340] font-bold">·</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`friend-whatsapp-${v.id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleWebShareVehicle(v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyMessage(v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid={`friend-save-${v.id}`}
                    onClick={() => handleSaveToHistory(v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer ml-auto"
                  >
                    <Send className="w-3 h-3" aria-hidden="true" />
                    <span>Save Rec</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectVehicle(v)}
                    className="w-full inline-flex items-center justify-center gap-1 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#C93B2B] dark:hover:text-[#EF5340] cursor-pointer"
                  >
                    <span>Inspect Full SA Spec Sheet</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Saved Recommendations Log */}
      <section className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Saved Friend Recommendations ({savedHistory.length})
          </h2>
        </div>

        {savedHistory.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No recommendations saved yet. Click &ldquo;Save Rec&rdquo; on any vehicle card above to keep track of vehicles you recommended to friends.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {savedHistory.map((item) => {
              const v = SA_VEHICLES.find((veh) => veh.id === item.vehicleId);
              if (!v) return null;
              const payload = buildFriendRecommendationMessage(
                v,
                item.friendName,
                item.archetype,
                item.personalNote,
                origin
              );
              return (
                <div
                  key={item.id}
                  data-testid={`saved-friend-rec-${item.id}`}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      For {item.friendName} · {v.year} {v.brand} {v.model}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono">
                      {FRIEND_ARCHETYPE_META[item.archetype].label} · Budget{' '}
                      {formatZar(item.friendBudgetZar)} · Listed{' '}
                      {formatZar(getEffectivePrice(v))}
                    </div>
                    {item.personalNote && (
                      <div className="text-slate-600 dark:text-slate-300 italic">
                        &ldquo;{item.personalNote}&rdquo;
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppShareUrl(payload)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>Resend WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onInspectVehicle(v)}
                      className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                    >
                      Specs
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecommendation(item.id)}
                      aria-label={`Remove recommendation for ${item.friendName}`}
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-[#C93B2B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
