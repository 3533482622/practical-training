import { readFileSync } from "fs";
import { join } from "path";

export type Mode = "training" | "combatHardware" | "combatFull";

export interface StudentParts {
  studentId: string;
  abc: string;
  bc: string;
}

export interface GenerateMeta {
  mode: Mode;
  studentId: string;
  ip: string;
  value: string | null;
  businessNumber: string | null;
  fileName: string;
}

interface Replacement {
  from: string;
  to: string;
}

interface ModeConfig {
  templateFile: string;
  filePrefix: string;
  valueLabel: "value" | "businessNumber" | null;
  replacements: (parts: StudentParts) => Replacement[];
}

const MODE_CONFIG: Record<Mode, ModeConfig> = {
  training: {
    templateFile: "实训模式_实训.txt",
    filePrefix: "实训模式_实训",
    valueLabel: "value",
    replacements: ({ abc, bc }) => [
      { from: "95.95", to: `${bc}.${bc}` },
      { from: "13900000195", to: `13900000${abc}` },
    ],
  },
  combatHardware: {
    templateFile: "实战模式_实战.txt",
    filePrefix: "实战模式_实战",
    valueLabel: null,
    replacements: ({ bc }) => [{ from: "95.95", to: `${bc}.${bc}` }],
  },
  combatFull: {
    templateFile: "实战模式_完整.txt",
    filePrefix: "实战模式_完整",
    valueLabel: "businessNumber",
    replacements: ({ abc, bc }) => [
      { from: "95.95", to: `${bc}.${bc}` },
      { from: "13812345195", to: `13812345${abc}` },
    ],
  },
};

const templateCache = new Map<string, string>();

export function parseMode(raw: unknown): Mode {
  if (raw === "combatHardware" || raw === "combatFull") {
    return raw;
  }
  return "training";
}

export function parseStudentId(raw: unknown): string | null {
  const studentId = typeof raw === "string" ? raw : "";
  return /^\d{10}$/.test(studentId) ? studentId : null;
}

export function getStudentParts(studentId: string): StudentParts {
  return {
    studentId,
    abc: studentId.slice(-3),
    bc: studentId.slice(-2),
  };
}

function readTemplate(templateFile: string): string {
  const cached = templateCache.get(templateFile);
  if (cached) {
    return cached;
  }

  const content = readFileSync(join(process.cwd(), templateFile), "utf-8");
  templateCache.set(templateFile, content);
  return content;
}

export function generateContent(mode: Mode, parts: StudentParts): string {
  const config = MODE_CONFIG[mode];
  let content = readTemplate(config.templateFile);

  for (const replacement of config.replacements(parts)) {
    content = content.replaceAll(replacement.from, replacement.to);
  }

  return content;
}

export function buildGenerateMeta(mode: Mode, parts: StudentParts): GenerateMeta {
  const config = MODE_CONFIG[mode];
  const value =
    config.valueLabel === "value" ? `13900000${parts.abc}` : null;
  const businessNumber =
    config.valueLabel === "businessNumber"
      ? `13812345${parts.abc}`
      : null;

  return {
    mode,
    studentId: parts.studentId,
    ip: `${parts.bc}.${parts.bc}`,
    value,
    businessNumber,
    fileName: `${config.filePrefix}_${parts.studentId}.txt`,
  };
}
