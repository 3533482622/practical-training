"use client";

import { useState, type FormEvent } from "react";

type Mode = "training" | "combatHardware" | "combatFull";

interface GenerateResult {
  mode: Mode;
  studentId: string;
  ip: string;
  value: string | null;
  businessNumber: string | null;
  fileName: string;
}

const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME
  ? new Date(process.env.NEXT_PUBLIC_BUILD_TIME).toLocaleString("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  : "";

const MODE_OPTIONS: Array<{ id: Mode; label: string }> = [
  { id: "training", label: "实训模式" },
  { id: "combatHardware", label: "实战硬件考核" },
  { id: "combatFull", label: "实战完整业务" },
];

const MODE_SUBTITLES: Record<Mode, string> = {
  training: "实训模式：替换 IP 与学号相关字段",
  combatHardware: "实战硬件考核：仅替换 IP",
  combatFull: "实战完整业务：替换 IP 与业务号码",
};

export default function Home() {
  const [mode, setMode] = useState<Mode>("training");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenerateResult | null>(null);

  function handleModeChange(nextMode: Mode) {
    setMode(nextMode);
    setError("");
    setResult(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!/^\d{10}$/.test(input)) {
      setError("请输入10位纯数字学号");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: input, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "生成失败");
        return;
      }
      setResult(data);
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (!result) return;

    setDownloading(true);
    setError("");
    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: result.studentId,
          mode: result.mode,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "下载失败");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("下载失败，请重试");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="page">
      {buildTime && (
        <div className="update-badge">
          <span className="update-badge__label">更新时间</span>
          <time className="update-badge__time" dateTime={process.env.NEXT_PUBLIC_BUILD_TIME}>
            {buildTime}
          </time>
        </div>
      )}

      <div className="page__blob page__blob--1" aria-hidden="true" />
      <div className="page__blob page__blob--2" aria-hidden="true" />
      <div className="page__blob page__blob--3" aria-hidden="true" />

      <div className="card">
        <div className="card__icon" aria-hidden="true">
          📋
        </div>
        <h1 className="card__title">实训软件数据修改</h1>
        <p className="card__subtitle">{MODE_SUBTITLES[mode]}</p>

        <div className="mode-switch" role="tablist" aria-label="数据修改模式">
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={mode === option.id}
              className={`mode-switch__btn${mode === option.id ? " mode-switch__btn--active" : ""}`}
              onClick={() => handleModeChange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            className="form__input"
            value={input}
            onChange={(e) =>
              setInput(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="请输入10位学号"
            maxLength={10}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={loading}
            className={`form__button${loading ? " form__button--loading" : ""}`}
            aria-busy={loading}
          >
            {loading ? "生成中..." : "生成"}
          </button>
        </form>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {result && (
          <div className="result">
            <h2 className="result__title">生成结果</h2>
            <div className="result__grid">
              <span className="result__label">学号</span>
              <span className="result__value">{result.studentId}</span>
              <span className="result__label">IP</span>
              <span className="result__value">{result.ip}</span>
              <span className="result__label">文件名</span>
              <span className="result__value">{result.fileName}</span>
              {result.value && (
                <>
                  <span className="result__label">Value</span>
                  <span className="result__value">{result.value}</span>
                </>
              )}
              {result.businessNumber && (
                <>
                  <span className="result__label">业务号码</span>
                  <span className="result__value">{result.businessNumber}</span>
                </>
              )}
            </div>
            <button
              className={`download-button${downloading ? " download-button--loading" : ""}`}
              onClick={handleDownload}
              disabled={downloading}
              aria-busy={downloading}
            >
              {downloading ? "下载中..." : "下载文件"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
