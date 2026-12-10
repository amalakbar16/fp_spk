import { computeSaw } from "./saw.ts";
import type {
  AhpRespondent,
  Alternative,
  Criterion,
  RespondentResult,
  RespondentSummary,
} from "./types.ts";

/**
 * Menghitung hasil SPK lengkap untuk satu responden (AHP -> uji CR -> SAW).
 * Sesuai ketentuan metode MADM, SAW hanya dihitung jika CR <= 0,10.
 */
export function computeRespondentResult(
  respondent: AhpRespondent,
  criteria: Criterion[],
  alternatives: Alternative[]
): RespondentResult {
  const isConsistent = respondent.ahp.isConsistent;
  const saw = isConsistent
    ? computeSaw(criteria, alternatives, respondent.ahp.weights)
    : null;

  return {
    respondentId: respondent.id,
    code: respondent.code,
    name: respondent.name,
    role: respondent.role,
    source: respondent.source,
    submittedAt: respondent.submittedAt,
    upperPairs: respondent.upperPairs,
    ahp: respondent.ahp,
    isConsistent,
    saw,
    inconsistentReason: isConsistent
      ? null
      : `Rasio konsistensi CR = ${respondent.ahp.cr.toFixed(
          4
        )} melebihi batas 0,1000 sehingga pemeringkatan SAW tidak dihitung.`,
  };
}

/**
 * Membangun ringkasan ringan per responden (tanpa mengirim seluruh matriks SAW setiap responden).
 */
export function computeRespondentSummary(
  respondent: AhpRespondent,
  criteria: Criterion[],
  alternatives: Alternative[]
): RespondentSummary {
  const result = computeRespondentResult(respondent, criteria, alternatives);
  const top = result.saw?.rankings[0] ?? null;

  return {
    respondentId: respondent.id,
    code: respondent.code,
    name: respondent.name,
    role: respondent.role,
    source: respondent.source,
    submittedAt: respondent.submittedAt,
    cr: respondent.ahp.cr,
    isConsistent: result.isConsistent,
    topRecommendation: top
      ? {
          alternativeId: top.alternativeId,
          code: top.code,
          name: top.name,
          vi: top.vi,
        }
      : null,
  };
}
