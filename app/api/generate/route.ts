import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

type Mode = "training" | "combat";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const studentId: string = body.studentId ?? "";
  const mode: Mode = body.mode === "combat" ? "combat" : "training";

  if (!/^\d{10}$/.test(studentId)) {
    return NextResponse.json(
      { error: "学号必须为10位纯数字" },
      { status: 400 }
    );
  }

  const abc = studentId.slice(-3);
  const bc = studentId.slice(-2);

  const isCombat = mode === "combat";
  const templateFile = isCombat ? "实战模式_实战.txt" : "实训模式_实训.txt";
  const templatePath = join(process.cwd(), templateFile);

  let content: string;
  try {
    content = readFileSync(templatePath, "utf-8");
  } catch {
    return NextResponse.json(
      { error: "模板文件读取失败" },
      { status: 500 }
    );
  }

  let generated = content.replaceAll("95.95", `${bc}.${bc}`);
  if (!isCombat) {
    generated = generated.replaceAll("13900000195", `13900000${abc}`);
  }

  const fileName = isCombat
    ? `实战模式_实战_${studentId}.txt`
    : `实训模式_实训_${studentId}.txt`;

  return NextResponse.json({
    mode,
    studentId,
    ip: `${bc}.${bc}`,
    value: isCombat ? "-" : `13900000${abc}`,
    content: generated,
    fileName,
  });
}
