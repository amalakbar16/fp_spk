import {
  buildMatrixFromUpperPairs,
  closestSaatyValue,
  computeAhp,
  isValidSaatyValue,
} from "./ahp.ts";
import { formatQuestionnaireLabel, formatSaatyValue } from "./format.ts";
import type { AhpResult, Criterion } from "./types.ts";

export interface ConsistencySuggestion {
  questionNo: number;
  pairKey: string;
  firstCriterion: { code: string; name: string };
  secondCriterion: { code: string; name: string };
  currentValue: number;
  currentLabel: string;
  currentSaaty: string;
  suggestedValue: number;
  suggestedLabel: string;
  suggestedSaaty: string;
  projectedCr: number;
  crReduction: number;
  deviationScore: number;
  reason: string;
}

export interface ConsistencyDiagnosisResult {
  ahp: AhpResult;
  isConsistent: boolean;
  suggestions: ConsistencySuggestion[];
}

/**
 * Memvalidasi dan menormalisasi 15 pasangan perbandingan dari payload publik.
 */
export function parseStrictPublicUpperPairs(
  criteria: Criterion[],
  rawPairs: unknown
): Record<string, number> {
  if (!rawPairs || typeof rawPairs !== "object" || Array.isArray(rawPairs)) {
    throw new Error("Field 'upperPairs' wajib berupa objek pasangan kriteria.");
  }
  const source = rawPairs as Record<string, unknown>;
  const normalized: Record<string, number> = {};

  for (let i = 0; i < criteria.length; i++) {
    for (let j = i + 1; j < criteria.length; j++) {
      const key = `${criteria[i].code}:${criteria[j].code}`;
      const rawVal = source[key];
      if (rawVal === undefined || rawVal === null) {
        throw new Error(`Pasangan perbandingan '${key}' wajib diisi.`);
      }
      const numVal = Number(rawVal);
      if (!isValidSaatyValue(numVal)) {
        throw new Error(
          `Nilai untuk '${key}' harus sesuai skala ganjil Saaty (9, 7, 5, 3, 1, 1/3, 1/5, 1/7, atau 1/9).`
        );
      }
      normalized[key] = closestSaatyValue(numVal);
    }
  }

  return normalized;
}

function buildReasonText(params: {
  questionNo: number;
  first: Criterion;
  second: Criterion;
  currentValue: number;
  suggestedValue: number;
  currentCr: number;
  projectedCr: number;
}): string {
  const {
    questionNo,
    first,
    second,
    currentValue,
    suggestedValue,
    currentCr,
    projectedCr,
  } = params;
  const currentLabel = formatQuestionnaireLabel(currentValue);
  const suggestedLabel = formatQuestionnaireLabel(suggestedValue);
  const crHint = `Jika disesuaikan ke "${suggestedLabel}" (Saaty ${formatSaatyValue(
    suggestedValue
  )}), CR turun dari ${currentCr.toFixed(4)} menjadi ${projectedCr.toFixed(4)}.`;

  if (
    (currentValue > 1 + 1e-4 && suggestedValue < 1 - 1e-4) ||
    (currentValue < 1 - 1e-4 && suggestedValue > 1 + 1e-4)
  ) {
    const chosenWinner = currentValue > 1 ? first.name : second.name;
    const impliedWinner = suggestedValue > 1 ? first.name : second.name;
    return `Pertanyaan #${questionNo} (${first.name} vs ${second.name}): Anda memilih ${chosenWinner} lebih utama (${currentLabel}), tetapi jawaban Anda di pertanyaan lain justru menunjukkan ${impliedWinner} lebih utama. ${crHint}`;
  }

  return `Pertanyaan #${questionNo} (${first.name} vs ${second.name}): pilihan Anda (${currentLabel}) berselisih cukup jauh dengan rasio bobot dari jawaban lainnya. ${crHint}`;
}

/**
 * Mendiagnosis ketidakkonsistenan matriks AHP (CR > 0,10) dan mengurutkan
 * pertanyaan penyebab beserta saran nilai untuk kebutuhan rollback UI.
 */
export function diagnoseAhpConsistency(
  criteria: Criterion[],
  upperPairs: Record<string, number>,
  maxSuggestions = 5
): ConsistencyDiagnosisResult {
  const baseMatrix = buildMatrixFromUpperPairs(criteria, upperPairs);
  const ahp = computeAhp(criteria, baseMatrix);

  if (ahp.isConsistent) {
    return {
      ahp,
      isConsistent: true,
      suggestions: [],
    };
  }

  const candidates: ConsistencySuggestion[] = [];
  let questionNo = 1;

  for (let i = 0; i < criteria.length; i++) {
    for (let j = i + 1; j < criteria.length; j++) {
      const currentNo = questionNo++;
      const c1 = criteria[i];
      const c2 = criteria[j];
      const pairKey = `${c1.code}:${c2.code}`;
      const currentValue = baseMatrix[i][j];
      const wi = ahp.weights[i] || 1e-6;
      const wj = ahp.weights[j] || 1e-6;
      const idealRatio = wi / wj;
      const suggestedValue = closestSaatyValue(idealRatio);
      const deviationScore = Math.abs(Math.log(currentValue / idealRatio));

      if (Math.abs(suggestedValue - currentValue) < 1e-4) {
        continue;
      }

      const trialUpper = { ...upperPairs, [pairKey]: suggestedValue };
      const trialAhp = computeAhp(
        criteria,
        buildMatrixFromUpperPairs(criteria, trialUpper)
      );
      const crReduction = ahp.cr - trialAhp.cr;

      candidates.push({
        questionNo: currentNo,
        pairKey,
        firstCriterion: { code: c1.code, name: c1.name },
        secondCriterion: { code: c2.code, name: c2.name },
        currentValue,
        currentLabel: formatQuestionnaireLabel(currentValue),
        currentSaaty: formatSaatyValue(currentValue),
        suggestedValue,
        suggestedLabel: formatQuestionnaireLabel(suggestedValue),
        suggestedSaaty: formatSaatyValue(suggestedValue),
        projectedCr: trialAhp.cr,
        crReduction,
        deviationScore,
        reason: buildReasonText({
          questionNo: currentNo,
          first: c1,
          second: c2,
          currentValue,
          suggestedValue,
          currentCr: ahp.cr,
          projectedCr: trialAhp.cr,
        }),
      });
    }
  }

  candidates.sort((a, b) => {
    if (Math.abs(b.crReduction - a.crReduction) > 1e-6) {
      return b.crReduction - a.crReduction;
    }
    return b.deviationScore - a.deviationScore;
  });

  return {
    ahp,
    isConsistent: false,
    suggestions: candidates.slice(0, maxSuggestions),
  };
}
