import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getAllAlternatives } from "@/lib/spk-repository";

export async function GET() {
  try {
    const alternatives = await getAllAlternatives();
    return NextResponse.json({
      count: alternatives.length,
      alternatives,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
