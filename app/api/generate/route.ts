import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const studentId: string = body.studentId ?? "";

  if (!/^\d{10}$/.test(studentId)) {
    return NextResponse.json(
      { error: "学号必须为10位纯数字" },
      { status: 400 }
    );
  }

  const abc = studentId.slice(-3); // 后三位
  const bc = abc.slice(-2); // 后两位

  const templatePath = join(
    process.cwd(),
    "实训模式_用户数据_3123002195.txt"
  );
  let content: string;
  try {
    content = readFileSync(templatePath, "utf-8");
  } catch {
    return NextResponse.json(
      { error: "模板文件读取失败" },
      { status: 500 }
    );
  }

  const generated = content
    .replaceAll("95.95", `${bc}.${bc}`)
    .replaceAll("13600000195", `13600000${abc}`);

  const fileName = `实训模式_用户数据_${studentId}.txt`;

  return NextResponse.json({
    studentId,
    ip: `${bc}.${bc}`,
    value: `13600000${abc}`,
    content: generated,
    fileName,
  });
}
