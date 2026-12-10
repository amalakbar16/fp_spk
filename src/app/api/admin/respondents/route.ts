import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdminApi } from "@/lib/dal";
import {
  type AhpRespondentInput,
  computeNextRespondentCode,
  createAhpRespondent,
  getAllAhpRespondents,
} from "@/lib/spk-repository";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const data = await getAllAhpRespondents();
    return NextResponse.json({
      ...data,
      nextCode: computeNextRespondentCode(data.respondents),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as AhpRespondentInput;
    const created = await createAhpRespondent({ ...body, source: "admin" });
    return NextResponse.json({ respondent: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
