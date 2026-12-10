import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import {
  diagnoseAhpConsistency,
  parseStrictPublicUpperPairs,
} from "@/lib/consistency-diagnosis";
import { getAllCriteria } from "@/lib/spk-repository";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { upperPairs?: unknown };
    const criteria = await getAllCriteria();
    const upperPairs = parseStrictPublicUpperPairs(criteria, body.upperPairs);
    const { ahp, isConsistent, suggestions } = diagnoseAhpConsistency(
      criteria,
      upperPairs
    );

    return NextResponse.json({
      isConsistent,
      cr: ahp.cr,
      ci: ahp.ci,
      lambdaMax: ahp.lambdaMax,
      ri: ahp.ri,
      weights: ahp.weights,
      criteriaWeights: criteria.map((c, idx) => ({
        code: c.code,
        name: c.name,
        attributeType: c.attributeType,
        weight: ahp.weights[idx] ?? 0,
      })),
      diagnosis: suggestions,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
