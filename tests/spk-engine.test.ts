import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMatrixFromUpperPairs,
  computeAhp,
  computeGeometricMeanMatrix,
  computeGroupGeometricAhp,
} from "../src/lib/ahp.ts";
import { calculateCameraScore } from "../src/lib/camera-score.ts";
import { formatQuestionnaireLabel } from "../src/lib/format.ts";
import { computeSaw } from "../src/lib/saw.ts";
import {
  SEED_AHP_RESPONDENTS,
  SEED_ALTERNATIVES,
  SEED_CRITERIA,
} from "../src/lib/seed-data.ts";
import { computeSensitivity } from "../src/lib/sensitivity.ts";
import type { Alternative, Criterion } from "../src/lib/types.ts";

function buildCriteriaFixtures(): Criterion[] {
  return SEED_CRITERIA.map((c, idx) => ({
    id: idx + 1,
    ...c,
  }));
}

function buildAlternativesFixtures(): Alternative[] {
  return SEED_ALTERNATIVES.map((a, idx) => ({
    id: idx + 1,
    ...a,
  }));
}

function buildGroupGeometricAhpFixture() {
  const criteria = buildCriteriaFixtures();
  const individualResults = SEED_AHP_RESPONDENTS.map((resp) =>
    computeAhp(criteria, buildMatrixFromUpperPairs(criteria, resp.upperPairs))
  );
  return {
    criteria,
    individualResults,
    ahp: computeGroupGeometricAhp(criteria, individualResults),
  };
}

function assertClose(actual: number, expected: number, tolerance = 1e-7) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

test("Skor Kamera otomatis persis sama dengan rumus Excel Kelompok 12", () => {
  const expectedCameraScores: Record<string, number> = {
    A1: 68.33333333,
    A2: 69.66666667,
    A3: 69.66666667,
    A4: 28,
    A5: 84,
    A6: 55,
    A7: 51,
    A8: 75,
    A9: 65,
    A10: 65,
    A11: 75,
    A12: 66.33333333,
    A13: 57,
    A14: 84,
    A15: 53,
    A16: 65,
    A17: 55,
    A18: 66.33333333,
    A19: 30,
    A20: 55,
    A21: 63.66666667,
    A22: 75,
    A23: 69,
    A24: 75,
    A25: 63.66666667,
    A26: 65,
    A27: 65,
    A28: 20,
    A29: 20,
    A30: 20,
  };

  assert.equal(SEED_ALTERNATIVES.length, 30);
  for (const alt of SEED_ALTERNATIVES) {
    if (
      alt.camMainMp !== null &&
      alt.camUwMp !== null &&
      alt.camTeleMp !== null &&
      alt.camFrontMp !== null &&
      alt.camLens !== null &&
      alt.camOis !== null &&
      alt.camVideo !== null
    ) {
      const score = calculateCameraScore({
        camMainMp: alt.camMainMp,
        camUwMp: alt.camUwMp,
        camTeleMp: alt.camTeleMp,
        camFrontMp: alt.camFrontMp,
        camLens: alt.camLens,
        camOis: alt.camOis,
        camVideo: alt.camVideo,
      }).totalScore;
      assertClose(score, expectedCameraScores[alt.code], 1e-6);
    } else {
      assertClose(alt.cameraScore, expectedCameraScores[alt.code], 1e-6);
    }
  }
});

test("Data 10 responden dan nilai Geometric Mean cocok persis dengan sheet GEOMETRIC MEAN Excel", () => {
  assert.equal(SEED_AHP_RESPONDENTS.length, 10);
  assert.equal(SEED_AHP_RESPONDENTS[0].name, "Farrel Ega Nur Royyan");
  assert.equal(SEED_AHP_RESPONDENTS[9].name, "Auf");

  const criteria = buildCriteriaFixtures();
  const matrices = SEED_AHP_RESPONDENTS.map((resp) =>
    buildMatrixFromUpperPairs(criteria, resp.upperPairs)
  );
  const geoMatrix = computeGeometricMeanMatrix(matrices);

  const expectedUpperGeoMean = [
    1.144528397, // C1:C2
    1.501729387, // C1:C3
    1.355882107, // C1:C4
    1.822827208, // C1:C5
    1.488995286, // C1:C6
    2.41019946, // C2:C3
    2.536517482, // C2:C4
    3.838591654, // C2:C5
    1.67474166, // C2:C6
    0.7821775038, // C3:C4
    4.549279605, // C3:C5
    1.368030072, // C3:C6
    4.588185696, // C4:C5
    1.633177458, // C4:C6
    0.9109697688, // C5:C6
  ];

  let idx = 0;
  for (let i = 0; i < criteria.length; i++) {
    assert.equal(geoMatrix[i][i], 1);
    for (let j = i + 1; j < criteria.length; j++) {
      assertClose(geoMatrix[i][j], expectedUpperGeoMean[idx], 1e-8);
      assertClose(geoMatrix[j][i], 1 / expectedUpperGeoMean[idx], 1e-8);
      idx++;
    }
  }
});

test("Perhitungan AHP dari matriks Geometric Mean menghasilkan bobot, lambda_max, CI, dan CR persis Excel", () => {
  const { ahp } = buildGroupGeometricAhpFixture();

  const expectedColumnSums = [
    4.497340648,
    3.811292367,
    7.141204133,
    6.504831499,
    16.89661543,
    8.075914245,
  ];
  ahp.columnSums.forEach((s, idx) =>
    assertClose(s, expectedColumnSums[idx], 1e-7)
  );

  const expectedWeights = [
    0.2056070062, // Harga
    0.2697765209, // Prosesor
    0.1593071755, // RAM
    0.1789943075, // Penyimpanan
    0.07110118066, // Kapasitas Baterai
    0.1152138092, // Kamera
  ];
  ahp.weights.forEach((w, idx) => assertClose(w, expectedWeights[idx], 1e-8));
  assertClose(
    ahp.weights.reduce((a, b) => a + b, 0),
    1,
    1e-12
  );

  assertClose(ahp.lambdaMax, 6.341903491, 1e-7);
  assertClose(ahp.ci, 0.06838069812, 1e-7);
  assert.equal(ahp.ri, 1.24);
  assertClose(ahp.cr, 0.05514572429, 1e-7);
  assert.equal(ahp.isConsistent, true);

  const expectedWeightedProductMatrix = [
    [0.2056070062, 0.308766889, 0.239236267, 0.2426951788, 0.1296051666, 0.1715528187],
    [0.1796434294, 0.2697765209, 0.3839620684, 0.4540221902, 0.2729283987, 0.192953366],
    [0.1369134866, 0.1119312013, 0.1593071755, 0.1400053207, 0.3234591511, 0.1576159557],
    [0.1516407697, 0.1063570517, 0.203671385, 0.1789943075, 0.3262254201, 0.1881645959],
    [0.1127956645, 0.07028007801, 0.03501811042, 0.03901200156, 0.07110118066, 0.1049562971],
    [0.1380843903, 0.1610854541, 0.1164500538, 0.109598811, 0.07804998925, 0.1152138092],
  ];
  const expectedWeightedSums = [
    1.297463326,
    1.753285974,
    1.029232291,
    1.15505353,
    0.4331633323,
    0.7184825077,
  ];
  const expectedConsistencyVectors = [
    6.310404252,
    6.499031004,
    6.46067754,
    6.453018232,
    6.092210119,
    6.236079797,
  ];

  for (let i = 0; i < ahp.n; i++) {
    for (let j = 0; j < ahp.n; j++) {
      assertClose(
        ahp.weightedProductMatrix[i][j],
        expectedWeightedProductMatrix[i][j],
        1e-7
      );
    }
    assertClose(ahp.consistencyRows[i].weightedSum, expectedWeightedSums[i], 1e-7);
    assertClose(
      ahp.consistencyRows[i].consistencyVector,
      expectedConsistencyVectors[i],
      1e-7
    );
  }
});

test("Perhitungan SAW dengan bobot Geometric Mean AHP menghasilkan Vi dan ranking persis Excel", () => {
  const { criteria, ahp } = buildGroupGeometricAhpFixture();
  const alternatives = buildAlternativesFixtures();
  const saw = computeSaw(criteria, alternatives, ahp.weights);

  const expectedSawVi: Record<string, number> = {
    A1: 0.703873537123778,
    A2: 0.6991484624545885,
    A3: 0.7349565259322468,
    A4: 0.5644751712847952,
    A5: 0.6933062476350068,
    A6: 0.6797440155570336,
    A7: 0.6742576436923837,
    A8: 0.8357805586079269,
    A9: 0.6954997952146853,
    A10: 0.7421957185667603,
    A11: 0.8822718342325562,
    A12: 0.7030254838249198,
    A13: 0.6560886308445188,
    A14: 0.7296463256651963,
    A15: 0.5472891474716138,
    A16: 0.7006457839469806,
    A17: 0.6746163808549361,
    A18: 0.6650883474925942,
    A19: 0.5029630012334144,
    A20: 0.6520120605056394,
    A21: 0.6873372709734008,
    A22: 0.928496703443876,
    A23: 0.678272779332061,
    A24: 0.8609289955866601,
    A25: 0.726015377092144,
    A26: 0.8573059081627066,
    A27: 0.6743491985354815,
    A28: 0.1870574881671568,
    A29: 0.2213985368333306,
    A30: 0.4567040337123796,
  };

  for (const row of saw.rows) {
    assertClose(row.vi, expectedSawVi[row.code], 1e-7);
  }

  assert.deepEqual(
    saw.rankings.map((row) => row.code),
    [
      "A22",
      "A11",
      "A24",
      "A26",
      "A8",
      "A10",
      "A3",
      "A14",
      "A25",
      "A1",
      "A12",
      "A16",
      "A2",
      "A9",
      "A5",
      "A21",
      "A6",
      "A23",
      "A17",
      "A27",
      "A7",
      "A18",
      "A13",
      "A20",
      "A4",
      "A15",
      "A19",
      "A30",
      "A29",
      "A28",
    ]
  );
});

test("Format jawaban kuesioner sesuai sheet RESPONDEN Excel Kelompok 12 (4)", () => {
  assert.equal(formatQuestionnaireLabel(1), "Sama Penting (Skala 1)");
  assert.equal(formatQuestionnaireLabel(3), "Kriteria Pertama (Skala 3)");
  assert.equal(formatQuestionnaireLabel(9), "Kriteria Pertama (Skala 9)");
  assert.equal(formatQuestionnaireLabel(1 / 3), "Kriteria Kedua (Skala 3)");
  assert.equal(formatQuestionnaireLabel(1 / 7), "Kriteria Kedua (Skala 7)");

  const r1 = SEED_AHP_RESPONDENTS[0];
  assert.equal(formatQuestionnaireLabel(r1.upperPairs["C1:C2"]), "Kriteria Kedua (Skala 7)");
  assert.equal(formatQuestionnaireLabel(r1.upperPairs["C1:C3"]), "Kriteria Pertama (Skala 3)");
  assert.equal(formatQuestionnaireLabel(r1.upperPairs["C1:C6"]), "Sama Penting (Skala 1)");

  const r10 = SEED_AHP_RESPONDENTS[9];
  assert.equal(r10.name, "Auf");
  assert.equal(formatQuestionnaireLabel(r10.upperPairs["C1:C4"]), "Kriteria Pertama (Skala 7)");
});

test("Audit R1 (Farrel Ega Nur Royyan) memakai rumus AHP Kelompok 12 (AVERAGE CV) secara akurat", () => {
  const criteria = buildCriteriaFixtures();
  const farrel = SEED_AHP_RESPONDENTS[0];
  assert.equal(farrel.code, "R1");
  assert.equal(farrel.name, "Farrel Ega Nur Royyan");

  const farrelAhp = computeAhp(
    criteria,
    buildMatrixFromUpperPairs(criteria, farrel.upperPairs)
  );

  const expectedColumnSums = [
    9.86666667,
    3.67619048,
    8.53333333,
    6.53333333,
    15.33333333,
    18,
  ];
  farrelAhp.columnSums.forEach((s, idx) =>
    assertClose(s, expectedColumnSums[idx], 1e-7)
  );

  const expectedWeights = [
    0.22210002,
    0.30484985,
    0.14468934,
    0.17813448,
    0.09897497,
    0.05125135,
  ];
  farrelAhp.weights.forEach((w, idx) =>
    assertClose(w, expectedWeights[idx], 1e-7)
  );

  assertClose(farrelAhp.lambdaMax, 7.99289343, 1e-7);
  assertClose(farrelAhp.ci, 0.39857869, 1e-7);
  assert.equal(farrelAhp.ri, 1.24);
  assertClose(farrelAhp.cr, 0.32143442, 1e-7);
  assert.equal(farrelAhp.isConsistent, false);
});

test("Analisis sensitivitas menjaga total bobot = 1 dan mendeteksi pergeseran pemenang", () => {
  const { criteria, ahp } = buildGroupGeometricAhpFixture();
  const alternatives = buildAlternativesFixtures();

  const res = computeSensitivity(criteria, alternatives, ahp.weights, "C1", 0.65);
  assertClose(res.weightSum, 1, 1e-12);
  assertClose(res.adjustedWeights[0], 0.65, 1e-12);
  assert.equal(res.winnerChanged, true);
  assert.equal(res.baseWinnerCode, "A22");
  assert.equal(res.newWinnerCode, "A10");
});
