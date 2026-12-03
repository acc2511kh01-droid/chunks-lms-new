import {
  AcnPreset,
  Attempt,
  ComputedMetrics,
  ObserveSession,
  SessionTrendPoint,
  SpectrumColor,
  SpectrumStepBreakdown,
} from '../types/scoring';

export const SPECTRUM_ORDER: SpectrumColor[] = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'indigo',
  'purple',
];

export const SPECTRUM_META: Record<
  SpectrumColor,
  {
    label: string;
    hex: string;
    percent: number;
    percentX: number;
    stabilityScore: number;
    textOnColor: string;
    subtleBg: string;
    subtleText: string;
    borderColor: string;
  }
> = {
  red: {
    label: 'Red',
    hex: '#ef4444',
    percent: 0,
    percentX: 0,
    stabilityScore: 0,
    textOnColor: '#ffffff',
    subtleBg: '#fef2f2',
    subtleText: '#b91c1c',
    borderColor: '#fecaca',
  },
  orange: {
    label: 'Orange',
    hex: '#f97316',
    percent: 17,
    percentX: 0.17,
    stabilityScore: 0.5,
    textOnColor: '#ffffff',
    subtleBg: '#fff7ed',
    subtleText: '#c2410c',
    borderColor: '#fed7aa',
  },
  yellow: {
    label: 'Yellow',
    hex: '#facc15',
    percent: 34,
    percentX: 0.34,
    stabilityScore: 1,
    textOnColor: '#0f172a',
    subtleBg: '#fefce8',
    subtleText: '#a16207',
    borderColor: '#fef08a',
  },
  green: {
    label: 'Green',
    hex: '#22c55e',
    percent: 50,
    percentX: 0.5,
    stabilityScore: 1.5,
    textOnColor: '#ffffff',
    subtleBg: '#f0fdf4',
    subtleText: '#15803d',
    borderColor: '#bbf7d0',
  },
  blue: {
    label: 'Blue',
    hex: '#38bdf8',
    percent: 67,
    percentX: 0.67,
    stabilityScore: 2,
    textOnColor: '#0f172a',
    subtleBg: '#f0f9ff',
    subtleText: '#0369a1',
    borderColor: '#bae6fd',
  },
  indigo: {
    label: 'Indigo',
    hex: '#6366f1',
    percent: 84,
    percentX: 0.84,
    stabilityScore: 2.5,
    textOnColor: '#ffffff',
    subtleBg: '#eef2ff',
    subtleText: '#4338ca',
    borderColor: '#c7d2fe',
  },
  purple: {
    label: 'Purple',
    hex: '#a855f7',
    percent: 100,
    percentX: 1,
    stabilityScore: 3,
    textOnColor: '#ffffff',
    subtleBg: '#faf5ff',
    subtleText: '#7e22ce',
    borderColor: '#e9d5ff',
  },
};

export const COLOR_PERCENT_X: Record<SpectrumColor, number> = {
  red: 0,
  orange: 0.17,
  yellow: 0.34,
  green: 0.5,
  blue: 0.67,
  indigo: 0.84,
  purple: 1.0,
};

export const STABILITY_SCORE: Record<SpectrumColor, number> = {
  red: 0,
  orange: 0.5,
  yellow: 1,
  green: 1.5,
  blue: 2,
  indigo: 2.5,
  purple: 3,
};

export function mapPercentCToBand(percentC: number): SpectrumColor {
  if (percentC < 8.5) return 'red';
  if (percentC < 25.5) return 'orange';
  if (percentC < 42) return 'yellow';
  if (percentC < 58.5) return 'green';
  if (percentC < 75.5) return 'blue';
  if (percentC < 92) return 'indigo';
  return 'purple';
}

export function getExpandedStepsForAttempt(attempt: Attempt): SpectrumColor[] {
  if (attempt.status !== 'finalized') {
    if (attempt.enteredProbeFlow) {
      const steps: SpectrumColor[] = ['green'];
      for (let i = 0; i < attempt.probeEventCount; i += 1) {
        steps.push('blue');
      }
      return steps;
    }
    return [attempt.effectiveColor];
  }

  if (!attempt.enteredProbeFlow) {
    return [attempt.effectiveColor];
  }

  const steps: SpectrumColor[] = ['green'];
  if (attempt.effectiveColor === 'yellow') {
    for (let i = 0; i < attempt.probeEventCount; i += 1) {
      steps.push('blue');
    }
    steps.push('yellow');
  } else if (attempt.effectiveColor === 'indigo') {
    const blueCount = Math.max(0, attempt.probeEventCount - 1);
    for (let i = 0; i < blueCount; i += 1) {
      steps.push('blue');
    }
    steps.push('indigo');
  } else {
    const blueCount = Math.max(0, attempt.probeEventCount - 1);
    for (let i = 0; i < blueCount; i += 1) {
      steps.push('blue');
    }
    steps.push(attempt.effectiveColor);
  }
  return steps;
}

export function getAttemptChunkDepth(attempt: Attempt): number | null {
  if (!attempt.enteredProbeFlow) return null;
  return Math.max(1, attempt.probeEventCount + 1);
}

/**
 * Exact step expansion formula:
 * - If !enteredProbeFlow: byColor[effectiveColor] += 1, primaryRecords += 1
 * - If enteredProbeFlow: byColor.green += 1, primaryRecords += 1:
 *   - effectiveColor === 'yellow': byColor.yellow += 1, byColor.blue += probeEventCount, probeRecords += probeEventCount + 1
 *   - effectiveColor === 'indigo': byColor.indigo += 1, byColor.blue += Math.max(0, probeEventCount - 1), probeRecords += probeEventCount
 * - N_total = primaryRecords + probeRecords
 * - warmSteps = red + orange + yellow
 * - coolSteps = green + blue + indigo + purple
 */
export function calculateSpectrumStepBreakdown(
  attempts: Attempt[]
): SpectrumStepBreakdown {
  const byColor: Record<SpectrumColor, number> = {
    red: 0,
    orange: 0,
    yellow: 0,
    green: 0,
    blue: 0,
    indigo: 0,
    purple: 0,
  };

  let primaryRecords = 0;
  let probeRecords = 0;

  for (const attempt of attempts) {
    if (attempt.status !== 'finalized') continue;

    if (!attempt.enteredProbeFlow) {
      byColor[attempt.effectiveColor] += 1;
      primaryRecords += 1;
    } else {
      byColor.green += 1;
      primaryRecords += 1;

      if (attempt.effectiveColor === 'yellow') {
        byColor.yellow += 1;
        byColor.blue += attempt.probeEventCount;
        probeRecords += attempt.probeEventCount + 1;
      } else if (attempt.effectiveColor === 'indigo') {
        byColor.indigo += 1;
        byColor.blue += Math.max(0, attempt.probeEventCount - 1);
        probeRecords += attempt.probeEventCount;
      } else {
        byColor[attempt.effectiveColor] += 1;
        byColor.blue += Math.max(0, attempt.probeEventCount - 1);
        probeRecords += Math.max(1, attempt.probeEventCount);
      }
    }
  }

  const N_total = primaryRecords + probeRecords;
  const warmSteps = byColor.red + byColor.orange + byColor.yellow;
  const coolSteps =
    byColor.green + byColor.blue + byColor.indigo + byColor.purple;

  return {
    byColor,
    primaryRecords,
    probeRecords,
    N_total,
    warmSteps,
    coolSteps,
  };
}

export function computeMetrics(
  attempts: Attempt[],
  acnPreset: AcnPreset = 'v2_completed'
): ComputedMetrics {
  const finalized = attempts.filter((a) => a.status === 'finalized');
  const openProbeCount = attempts.filter((a) => a.status === 'probe_open').length;
  const finalizedCount = finalized.length;
  const breakdown = calculateSpectrumStepBreakdown(finalized);
  const { byColor, N_total, warmSteps } = breakdown;

  // 1. RFC = warmSteps / N_total
  const rfc = N_total > 0 ? warmSteps / N_total : null;

  // 2. %c (Avg %x) = weighted average over N_total
  const percentC =
    N_total > 0
      ? (0 * byColor.red +
          17 * byColor.orange +
          34 * byColor.yellow +
          50 * byColor.green +
          67 * byColor.blue +
          84 * byColor.indigo +
          100 * byColor.purple) /
        N_total
      : null;

  const percentCBand = percentC !== null ? mapPercentCToBand(percentC) : null;

  // 3. Average performance = mean of COLOR_PERCENT_X (0..1) over finalized attempts
  const averagePerformance =
    finalizedCount > 0
      ? finalized.reduce((acc, a) => acc + COLOR_PERCENT_X[a.effectiveColor], 0) /
        finalizedCount
      : null;

  // 4. Purple mastery = purple_attempts / finalized_count
  const purpleAttempts = finalized.filter(
    (a) => a.effectiveColor === 'purple'
  ).length;
  const purpleMastery =
    finalizedCount > 0 ? purpleAttempts / finalizedCount : null;

  // 5 & 6. Clarification rate & n_count
  const probed = finalized.filter((a) => a.enteredProbeFlow);
  const nCount = probed.length;
  const clarificationRate = finalizedCount > 0 ? nCount / finalizedCount : null;

  // 7 & 8. n_depth_max & n_depth_avg
  const probeDepths = probed.map((a) => Math.max(1, a.probeEventCount + 1));
  const nDepthMax = probeDepths.length > 0 ? Math.max(...probeDepths) : null;
  const nDepthAvg =
    probeDepths.length > 0
      ? probeDepths.reduce((sum, d) => sum + d, 0) / probeDepths.length
      : null;

  // 9. Dynamic ACN
  const acnNumerator =
    N_total - (byColor.green + byColor.blue + byColor.indigo);
  let dynamicAcn: number | null = null;
  if (acnPreset === 'v2_completed') {
    dynamicAcn = finalizedCount > 0 ? acnNumerator / finalizedCount : null;
  } else if (acnPreset === 'v2_fixed49') {
    dynamicAcn = finalizedCount > 0 ? acnNumerator / 49 : null;
  } else {
    dynamicAcn = nDepthAvg;
  }

  // 10. Awareness recovery = probed attempts ending in indigo or purple / probed_attempts
  const recoveredCount = probed.filter(
    (a) => a.effectiveColor === 'indigo' || a.effectiveColor === 'purple'
  ).length;
  const awarenessRecovery = nCount > 0 ? recoveredCount / nCount : null;

  // 11. Focus stability = 1 - mean(|Score_j - Score_{j-1}|) / 3 across adjacent attempts per student
  const byStudent = new Map<string, Attempt[]>();
  for (const a of finalized) {
    const list = byStudent.get(a.studentId) ?? [];
    list.push(a);
    byStudent.set(a.studentId, list);
  }

  const deltas: number[] = [];
  for (const studentAttempts of byStudent.values()) {
    const sorted = [...studentAttempts].sort((a, b) => {
      const timeDiff =
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      if (timeDiff !== 0) return timeDiff;
      return a.questionNumber - b.questionNumber;
    });

    for (let i = 1; i < sorted.length; i += 1) {
      const prevScore = STABILITY_SCORE[sorted[i - 1].effectiveColor];
      const currScore = STABILITY_SCORE[sorted[i].effectiveColor];
      deltas.push(Math.abs(currScore - prevScore));
    }
  }

  const focusStability =
    deltas.length > 0
      ? 1 - deltas.reduce((sum, d) => sum + d, 0) / deltas.length / 3
      : null;

  return {
    breakdown,
    finalizedCount,
    openProbeCount,
    rfc,
    percentC,
    percentCBand,
    averagePerformance,
    purpleMastery,
    clarificationRate,
    nCount,
    nDepthMax,
    nDepthAvg,
    dynamicAcn,
    awarenessRecovery,
    focusStability,
  };
}

export function computeSessionTrends(
  sessions: ObserveSession[],
  studentId: string | 'all',
  acnPreset: AcnPreset = 'v2_completed'
): SessionTrendPoint[] {
  const ordered = [...sessions].sort(
    (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime()
  );

  return ordered
    .map((session) => {
      const filteredAttempts =
        studentId === 'all'
          ? session.attempts
          : session.attempts.filter((a) => a.studentId === studentId);
      const metrics = computeMetrics(filteredAttempts, acnPreset);
      const d = new Date(session.startedAt);
      const dateLabel = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      return {
        sessionId: session.id,
        label: session.title || dateLabel,
        dateLabel,
        startedAt: session.startedAt,
        rfc: metrics.rfc,
        percentC: metrics.percentC,
        percentCBand: metrics.percentCBand,
        finalizedCount: metrics.finalizedCount,
        N_total: metrics.breakdown.N_total,
        nDepthMax: metrics.nDepthMax,
        purpleMastery: metrics.purpleMastery,
      };
    })
    .filter((pt) => pt.finalizedCount > 0);
}

export function formatPct(val: number | null, decimals = 1): string {
  if (val === null || Number.isNaN(val)) return '—';
  return `${(val * 100).toFixed(decimals)}%`;
}

export function formatNum(val: number | null, decimals = 2): string {
  if (val === null || Number.isNaN(val)) return '—';
  return val.toFixed(decimals);
}
