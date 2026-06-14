import { NextRequest, NextResponse } from "next/server";
import {
  buildGenerateMeta,
  generateContent,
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

  let content: string;
  try {
    content = generateContent(mode, parts);
  } catch {
    return NextResponse.json(
      { error: "模板文件读取失败" },
      { status: 500 }
    );
  }

  const meta = buildGenerateMeta(mode, parts);

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(meta.fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
