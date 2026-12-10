import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getAllCriteria } from "@/lib/spk-repository";

export async function GET() {
  try {
    const criteria = await getAllCriteria();
    return NextResponse.json({
      criteria: criteria.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        attributeType: c.attributeType,
        unit: c.unit,
        scaleDescription: c.scaleDescription,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
