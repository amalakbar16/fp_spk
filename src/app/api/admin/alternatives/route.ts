import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdminApi } from "@/lib/dal";
import {
  type AlternativeInput,
  computeNextAlternativeCode,
  createAlternative,
  getAllAlternatives,
} from "@/lib/spk-repository";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const alternatives = await getAllAlternatives();
    return NextResponse.json({
      alternatives,
      nextCode: computeNextAlternativeCode(alternatives),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as AlternativeInput;
    const created = await createAlternative(body);
    return NextResponse.json({ alternative: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
