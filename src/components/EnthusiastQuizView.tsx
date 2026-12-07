import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import { formatZar, getEffectivePrice } from '../utils/calculations';
import {
  buildQuizDeck,
  ENTHUSIAST_QUIZ_STORAGE_KEY,
  QuizAttemptRecord,
  QuizLengthMode,
  QuizTrackFilter,
  scoreEnthusiastQuiz,
} from '../utils/enthusiastQuiz';

interface EnthusiastQuizViewProps {
  vehicles: VehicleListing[];
  onInspectVehicle: (vehicle: VehicleListing) => void;
}

function loadQuizHistory(): QuizAttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ENTHUSIAST_QUIZ_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QuizAttemptRecord[]).slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function EnthusiastQuizView({
  vehicles,
  onInspectVehicle,
}: EnthusiastQuizViewProps) {
  const [trackFilter, setTrackFilter] = useState<QuizTrackFilter>('all');
  const [lengthMode, setLengthMode] = useState<QuizLengthMode>('sprint-6');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [attemptHistory, setAttemptHistory] = useState<QuizAttemptRecord[]>(() =>
    loadQuizHistory()
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        ENTHUSIAST_QUIZ_STORAGE_KEY,
        JSON.stringify(attemptHistory)
      );
    }
  }, [attemptHistory]);

  const deck = useMemo(
    () => buildQuizDeck(trackFilter, lengthMode),
    [trackFilter, lengthMode]
  );

  const currentQuestion = deck[currentIndex] ?? deck[0];
  const pickedOptionIndex = currentQuestion
    ? selectedAnswers[currentQuestion.id]
    : undefined;
  const hasAnsweredCurrent = pickedOptionIndex !== undefined;

  const liveProgressStats = useMemo(() => {
    let score = 0;
    let streak = 0;
    for (const q of deck) {
      const ans = selectedAnswers[q.id];
      if (ans === undefined) break;
      if (ans === q.correctIndex) {
        score += 1;
        streak += 1;
      } else {
        streak = 0;
      }
    }
    return { score, streak };
  }, [deck, selectedAnswers]);

  const finalEvaluation = useMemo(() => {
    if (!isCompleted) return null;
    return scoreEnthusiastQuiz(deck, selectedAnswers);
  }, [isCompleted, deck, selectedAnswers]);

  const relatedVehicleForCurrent = useMemo(
    () =>
      currentQuestion
        ? vehicles.find((v) => v.id === currentQuestion.relatedVehicleId) ?? null
        : null,
    [currentQuestion, vehicles]
  );

  const resetDeckForConfig = (
    nextTrack: QuizTrackFilter,
    nextLength: QuizLengthMode
  ) => {
    setTrackFilter(nextTrack);
    setLengthMode(nextLength);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setIsCompleted(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQuestion || hasAnsweredCurrent) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  };

  const handleNextOrFinish = () => {
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((idx) => idx + 1);
      return;
    }

    const evaluation = scoreEnthusiastQuiz(deck, selectedAnswers);
    const nextRecord: QuizAttemptRecord = {
      id: `quiz-${Date.now()}`,
      completedAtIso: new Date().toISOString(),
      track: trackFilter,
      score: evaluation.score,
      totalQuestions: evaluation.totalQuestions,
      accuracyPct: evaluation.accuracyPct,
      rankTitle: evaluation.rankTitle,
    };
    setAttemptHistory((prev) => [nextRecord, ...prev].slice(0, 8));
    setIsCompleted(true);
  };

  return (
    <div
      data-testid="enthusiast-quiz-view"
      className="space-y-6"
    >
      {/* Header & Track / Length Controls */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Mechanical Engineering, Two-Wheel MotoGP Physics & South African Circuit Dynamics
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Car & Bike Enthusiast Technical Quiz
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Test your command of valvetrain kinematics, crossplane & counter-rotating superbike cranks, differential torque vectoring, and Highveld altitude physics.
            </p>
          </div>

          {/* Live Score & Streak Readout */}
          <dl className="flex items-center gap-6 border border-slate-200 dark:border-slate-800 rounded-md px-4 py-2.5 bg-slate-50 dark:bg-[#0E121A] text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Live Score</dt>
              <dd
                data-testid="quiz-live-score"
                className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums"
              >
                {liveProgressStats.score} / {deck.length}
              </dd>
            </div>
            <div className="border-l border-slate-200 dark:border-slate-800 pl-6">
              <dt className="text-slate-500 dark:text-slate-400">Active Streak</dt>
              <dd
                data-testid="quiz-live-streak"
                className="font-mono text-base font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums"
              >
                {liveProgressStats.streak}
              </dd>
            </div>
          </dl>
        </div>

        {/* Segmented Track Filter & Deck Length */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Discipline:
            </span>
            <div
              role="group"
              aria-label="Quiz discipline filter"
              className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
            >
              {(
                [
                  { id: 'all', label: 'All (Cars & Bikes)' },
                  { id: 'cars', label: 'Cars & Motorsport' },
                  { id: 'bikes', label: 'Motorbikes & Superbikes' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`quiz-track-${t.id}`}
                  onClick={() => resetDeckForConfig(t.id, lengthMode)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    trackFilter === t.id
                      ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Run Length:
            </span>
            <div
              role="group"
              aria-label="Quiz question count"
              className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800"
            >
              <button
                type="button"
                data-testid="quiz-length-sprint"
                onClick={() => resetDeckForConfig(trackFilter, 'sprint-6')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lengthMode === 'sprint-6'
                    ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Sprint (Up to 6)
              </button>
              <button
                type="button"
                data-testid="quiz-length-full"
                onClick={() => resetDeckForConfig(trackFilter, 'full-10')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lengthMode === 'full-10'
                    ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Deep Dive (Up to 10)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Active Question Stage OR Completed Results Certification */}
      {!isCompleted && currentQuestion ? (
        <section
          data-testid="quiz-active-question-card"
          className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-7 space-y-5"
        >
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                Question {currentIndex + 1} of {deck.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.track === 'bikes' ? 'Two-Wheel Motorcycle' : 'Four-Wheel Automotive'}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.domain}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.difficulty}</span>
            </div>

            <button
              type="button"
              onClick={() => resetDeckForConfig(trackFilter, lengthMode)}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#C93B2B] dark:bg-[#EF5340] transition-transform duration-150 origin-left"
              style={{
                transform: `scaleX(${(currentIndex + (hasAnsweredCurrent ? 1 : 0)) / Math.max(1, deck.length)})`,
              }}
            />
          </div>

          {/* Question Prompt */}
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {currentQuestion.prompt}
          </h2>

          {/* Answer Options */}
          <div className="space-y-2.5" role="group" aria-label="Answer choices">
            {currentQuestion.options.map((optionText, idx) => {
              const isPicked = pickedOptionIndex === idx;
              const isCorrectOption = currentQuestion.correctIndex === idx;

              let optionStyle =
                'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-[#0E121A] text-slate-800 dark:text-slate-100';

              if (hasAnsweredCurrent) {
                if (isCorrectOption) {
                  optionStyle =
                    'border-emerald-600 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30 text-slate-900 dark:text-white';
                } else if (isPicked) {
                  optionStyle =
                    'border-rose-600 dark:border-rose-500 bg-rose-50/80 dark:bg-rose-950/30 text-slate-900 dark:text-white';
                } else {
                  optionStyle =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A]/50 text-slate-500 dark:text-slate-400 opacity-75';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`quiz-option-${idx}`}
                  disabled={hasAnsweredCurrent}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-md border transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
                >
                  <div className="flex items-start gap-3 text-sm">
                    <span className="font-mono font-bold text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="font-medium leading-relaxed">{optionText}</span>
                  </div>

                  {hasAnsweredCurrent && isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Correct</span>
                    </span>
                  )}
                  {hasAnsweredCurrent && isPicked && !isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Your Pick</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Engineering Explanation & Related SA Vehicle Link */}
          {hasAnsweredCurrent && (
            <div
              data-testid="quiz-answer-explanation"
              className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-4"
            >
              <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E121A] space-y-2 text-xs">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {pickedOptionIndex === currentQuestion.correctIndex
                    ? 'Spot On - Engineering Breakdown'
                    : 'Technical Breakdown'}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {relatedVehicleForCurrent ? (
                  <button
                    type="button"
                    data-testid="quiz-inspect-related-vehicle-btn"
                    onClick={() => onInspectVehicle(relatedVehicleForCurrent)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      Inspect {relatedVehicleForCurrent.brand} {relatedVehicleForCurrent.model} Spec Sheet
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  data-testid="quiz-next-btn"
                  onClick={handleNextOrFinish}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>
                    {currentIndex + 1 < deck.length
                      ? 'Next Question'
                      : 'Finish & Score Quiz'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      ) : null}

      {/* Completed Evaluation Summary */}
      {isCompleted && finalEvaluation && (
        <section
          data-testid="quiz-results-summary"
          className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 sm:p-7 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Award className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>Technical Paddock Certification</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {finalEvaluation.rankTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                {finalEvaluation.rankSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <dl className="flex items-center gap-5 border border-slate-200 dark:border-slate-800 rounded-md px-4 py-2.5 bg-slate-50 dark:bg-[#0E121A] text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Final Score</dt>
                  <dd className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {finalEvaluation.score} / {finalEvaluation.totalQuestions} ({finalEvaluation.accuracyPct}%)
                  </dd>
                </div>
                <div className="border-l border-slate-200 dark:border-slate-800 pl-5">
                  <dt className="text-slate-500 dark:text-slate-400">Best Streak</dt>
                  <dd className="font-mono text-lg font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums">
                    {finalEvaluation.maxStreak}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                data-testid="quiz-retake-btn"
                onClick={() => resetDeckForConfig(trackFilter, lengthMode)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retake Quiz</span>
              </button>
            </div>
          </div>

          {/* Domain Breakdown Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Accuracy by Engineering Domain
              </h3>
              <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                      <th className="py-2 px-3 font-semibold">Technical Domain</th>
                      <th className="py-2 px-3 font-semibold text-right">Correct</th>
                      <th className="py-2 px-3 font-semibold text-right">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {finalEvaluation.domainBreakdowns.map((item) => (
                      <tr key={item.domain}>
                        <td className="py-2 px-3 font-medium text-slate-900 dark:text-white">
                          {item.domain}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {item.correct} / {item.total}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {item.accuracyPct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Featured Vehicles from Quiz Deck */}
            <div className="lg:col-span-6 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Explore Featured Quiz Machines in AutoSpec SA
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                {finalEvaluation.recommendedVehicleIds
                  .map((id) => vehicles.find((v) => v.id === id))
                  .filter((v): v is VehicleListing => Boolean(v))
                  .map((v) => (
                    <div
                      key={v.id}
                      className="p-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {v.year} {v.brand} {v.model}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {v.engineCode} · {v.powerKw} kW · {formatZar(getEffectivePrice(v))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectVehicle(v)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>Spec Sheet</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Persistent Attempt Ledger */}
      {attemptHistory.length > 0 && (
        <section className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Quiz Attempts
            </h3>
            <button
              type="button"
              onClick={() => setAttemptHistory([])}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Clear History
            </button>
          </div>
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] text-slate-600 dark:text-slate-300">
                  <th className="py-2 px-3 font-semibold">Certification Rank</th>
                  <th className="py-2 px-3 font-semibold">Track</th>
                  <th className="py-2 px-3 font-semibold text-right">Score</th>
                  <th className="py-2 px-3 font-semibold text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {attemptHistory.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-2 px-3 font-medium text-slate-900 dark:text-white">
                      {rec.rankTitle}
                    </td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300 capitalize">
                      {rec.track}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-900 dark:text-white tabular-nums">
                      {rec.score} / {rec.totalQuestions}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {rec.accuracyPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
