import { NextResponse } from "next/server";
import { SAATY_SCALE_OPTIONS } from "@/lib/ahp";
import { handleApiError } from "@/lib/api-error";
import { formatQuestionnaireLabel, formatSaatyValue } from "@/lib/format";
import { getAllCriteria } from "@/lib/spk-repository";

export async function GET() {
  try {
    const criteria = await getAllCriteria();
    const questions: Array<{
      no: number;
      key: string;
      firstCriterion: { code: string; name: string; unit: string };
      secondCriterion: { code: string; name: string; unit: string };
      prompt: string;
    }> = [];

    let no = 1;
    for (let i = 0; i < criteria.length; i++) {
      for (let j = i + 1; j < criteria.length; j++) {
        const c1 = criteria[i];
        const c2 = criteria[j];
        questions.push({
          no: no++,
          key: `${c1.code}:${c2.code}`,
          firstCriterion: { code: c1.code, name: c1.name, unit: c1.unit },
          secondCriterion: { code: c2.code, name: c2.name, unit: c2.unit },
          prompt: `Antara ${c1.name} (${c1.code}) dan ${c2.name} (${c2.code}), mana yang lebih Anda prioritaskan?`,
        });
      }
    }

    const scaleOptions = SAATY_SCALE_OPTIONS.map((opt) => ({
      value: opt.value,
      saatyLabel: formatSaatyValue(opt.value),
      label: opt.label,
      questionnaireLabel: formatQuestionnaireLabel(opt.value),
    }));

    return NextResponse.json({
      totalQuestions: questions.length,
      questions,
      scaleOptions,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
