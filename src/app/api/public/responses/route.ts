import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import {
  diagnoseAhpConsistency,
  parseStrictPublicUpperPairs,
} from "@/lib/consistency-diagnosis";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { computeRespondentResult } from "@/lib/respondent-result";
import {
  createAhpRespondent,
  getAllAlternatives,
  getAllCriteria,
} from "@/lib/spk-repository";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`public:responses:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak permintaan dalam 1 menit. Silakan tunggu sebentar sebelum mengirim lagi.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = (await request.json()) as {
      name?: unknown;
      role?: unknown;
      upperPairs?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Nama responden wajib diisi (2–100 karakter)." },
        { status: 400 }
      );
    }

    const role =
      typeof body.role === "string" && body.role.trim()
        ? body.role.trim().slice(0, 100)
        : "Mahasiswa Aktif";

    const [criteria, alternatives] = await Promise.all([
      getAllCriteria(),
      getAllAlternatives(),
    ]);

    const upperPairs = parseStrictPublicUpperPairs(criteria, body.upperPairs);
    const diagnosis = diagnoseAhpConsistency(criteria, upperPairs);

    if (!diagnosis.isConsistent) {
      return NextResponse.json(
        {
          error: `Penilaian belum konsisten (CR = ${diagnosis.ahp.cr.toFixed(
            4
          )} > 0,1000). Mohon tinjau ulang pertanyaan pada diagnosis rollback.`,
          isConsistent: false,
          cr: diagnosis.ahp.cr,
          ci: diagnosis.ahp.ci,
          lambdaMax: diagnosis.ahp.lambdaMax,
          ri: diagnosis.ahp.ri,
          weights: diagnosis.ahp.weights,
          diagnosis: diagnosis.suggestions,
        },
        { status: 422 }
      );
    }

    const created = await createAhpRespondent({
      name,
      role,
      source: "public",
      upperPairs,
    });
    const result = computeRespondentResult(created, criteria, alternatives);

    return NextResponse.json(
      {
        respondent: {
          id: created.id,
          code: created.code,
          name: created.name,
          role: created.role,
          source: created.source,
          submittedAt: created.submittedAt,
        },
        ahp: {
          isConsistent: created.ahp.isConsistent,
          cr: created.ahp.cr,
          ci: created.ahp.ci,
          lambdaMax: created.ahp.lambdaMax,
          ri: created.ahp.ri,
          weights: created.ahp.weights,
          criteriaWeights: criteria.map((c, idx) => ({
            code: c.code,
            name: c.name,
            attributeType: c.attributeType,
            weight: created.ahp.weights[idx] ?? 0,
          })),
        },
        saw: result.saw,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
