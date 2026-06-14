import { NextRequest, NextResponse } from "next/server";
import {
  buildGenerateMeta,
  getStudentParts,
  parseMode,
  parseStudentId,
} from "@/lib/generate";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const studentId = parseStudentId(body.studentId);

  if (!studentId) {
    return NextResponse.json(
      { error: "学号必须为10位纯数字" },
      { status: 400 }
    );
  }

  const mode = parseMode(body.mode);
  const parts = getStudentParts(studentId);

  return NextResponse.json(buildGenerateMeta(mode, parts));
}
