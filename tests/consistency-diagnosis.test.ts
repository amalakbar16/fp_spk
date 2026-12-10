import assert from "node:assert/strict";
import test from "node:test";
import { isValidSaatyValue } from "../src/lib/ahp.ts";
import {
  diagnoseAhpConsistency,
  parseStrictPublicUpperPairs,
} from "../src/lib/consistency-diagnosis.ts";
import { SEED_AHP_RESPONDENTS, SEED_CRITERIA } from "../src/lib/seed-data.ts";
import type { Criterion } from "../src/lib/types.ts";

function buildCriteria(): Criterion[] {
  return SEED_CRITERIA.map((c, idx) => ({ id: idx + 1, ...c }));
}

test("Jawaban konsisten (R1 Vano) menghasilkan isConsistent=true dan diagnosis kosong", () => {
  const criteria = buildCriteria();
  const vano = SEED_AHP_RESPONDENTS[0];
  const diag = diagnoseAhpConsistency(criteria, vano.upperPairs);

  assert.equal(diag.isConsistent, true);
  assert.ok(diag.ahp.cr <= 0.1);
  assert.deepEqual(diag.suggestions, []);
});

test("Jawaban tidak konsisten (sampel Farrel) mengembalikan pertanyaan penyebab dan saran menurunkan CR", () => {
  const criteria = buildCriteria();
  const farrelPairs: Record<string, number> = {
    "C1:C2": 1 / 7,
    "C1:C3": 3,
    "C1:C4": 3,
    "C1:C5": 5,
    "C1:C6": 1,
    "C2:C3": 3,
    "C2:C4": 1,
    "C2:C5": 1,
    "C2:C6": 5,
    "C3:C4": 1,
    "C3:C5": 3,
    "C3:C6": 5,
    "C4:C5": 5,
    "C4:C6": 3,
    "C5:C6": 3,
  };

  const diag = diagnoseAhpConsistency(criteria, farrelPairs);
  assert.equal(diag.isConsistent, false);
  assert.ok(diag.ahp.cr > 0.1);
  assert.ok(diag.suggestions.length >= 1);

  const top = diag.suggestions[0];
  assert.ok(top.crReduction > 0, "Saran teratas harus menurunkan CR");
  assert.ok(top.projectedCr < diag.ahp.cr);
  assert.ok(top.reason.includes(`Pertanyaan #${top.questionNo}`));
  for (const s of diag.suggestions) {
    assert.ok(isValidSaatyValue(s.suggestedValue), "Saran nilai harus skala ganjil Saaty");
  }
});

test("Kontradiksi pada satu pasangan terdeteksi di urutan teratas dan perbaikannya membuat CR <= 0,10", () => {
  const criteria = buildCriteria();
  // Semua C1 > yang lain (skala 5) kecuali C1:C2 dibalik ekstrem jadi 1/9
  const corruptedPairs: Record<string, number> = {
    "C1:C2": 1 / 9,
    "C1:C3": 5,
    "C1:C4": 5,
    "C1:C5": 5,
    "C1:C6": 5,
    "C2:C3": 1,
    "C2:C4": 1,
    "C2:C5": 1,
    "C2:C6": 1,
    "C3:C4": 1,
    "C3:C5": 1,
    "C3:C6": 1,
    "C4:C5": 1,
    "C4:C6": 1,
    "C5:C6": 1,
  };

  const diag = diagnoseAhpConsistency(criteria, corruptedPairs);
  assert.equal(diag.isConsistent, false);
  assert.equal(diag.suggestions[0].pairKey, "C1:C2");
  assert.equal(diag.suggestions[0].questionNo, 1);

  const fixedPairs = {
    ...corruptedPairs,
    [diag.suggestions[0].pairKey]: diag.suggestions[0].suggestedValue,
  };
  const afterFix = diagnoseAhpConsistency(criteria, fixedPairs);
  assert.equal(afterFix.isConsistent, true);
  assert.ok(afterFix.ahp.cr <= 0.1);
});

test("parseStrictPublicUpperPairs menolak pasangan kurang atau skala di luar Saaty", () => {
  const criteria = buildCriteria();
  const valid = SEED_AHP_RESPONDENTS[0].upperPairs;
  const parsed = parseStrictPublicUpperPairs(criteria, valid);
  assert.equal(Object.keys(parsed).length, 15);

  const missingOne = { ...valid };
  delete missingOne["C5:C6"];
  assert.throws(() => parseStrictPublicUpperPairs(criteria, missingOne));

  const badScale = { ...valid, "C1:C2": 2.5 };
  assert.throws(() => parseStrictPublicUpperPairs(criteria, badScale));

  const evenScale = { ...valid, "C1:C2": 2 };
  assert.throws(() => parseStrictPublicUpperPairs(criteria, evenScale));
});
