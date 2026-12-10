import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdminApi } from "@/lib/dal";
import { getFullSpkState } from "@/lib/spk-repository";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const state = await getFullSpkState();
    return NextResponse.json(state);
  } catch (err) {
    return handleApiError(err);
  }
}
