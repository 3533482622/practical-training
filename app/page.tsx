"use client";

import { useState, type FormEvent } from "react";

interface GenerateResult {
  studentId: string;
  ip: string;
  value: string;
  content: string;
  fileName: string;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenerateResult | null>(null);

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
        body: JSON.stringify({ studentId: input }),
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

  function handleDownload() {
    if (!result) return;
    const blob = new Blob([result.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>实训软件数据修改</h1>
        <p style={styles.subtitle}>输入学号，自动生成替换后的数据文件</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="请输入10位学号"
            maxLength={10}
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "生成中..." : "生成"}
          </button>
        </form>

        {error && <p style={styles.error}>{error}</p>}

        {result && (
          <div style={styles.result}>
            <h2 style={styles.resultTitle}>生成结果</h2>
            <div style={styles.resultGrid}>
              <span style={styles.label}>学号</span>
              <span style={styles.value}>{result.studentId}</span>
              <span style={styles.label}>IP</span>
              <span style={styles.value}>{result.ip}</span>
              <span style={styles.label}>Value</span>
              <span style={styles.value}>{result.value}</span>
            </div>
            <button onClick={handleDownload} style={styles.downloadButton}>
              下载文件
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "48px 40px",
    width: "100%",
    maxWidth: 480,
    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 700,
    color: "#1a1a2e",
    textAlign: "center" as const,
  },
  subtitle: {
    margin: "8px 0 32px",
    fontSize: 14,
    color: "#888",
    textAlign: "center" as const,
  },
  form: {
    display: "flex",
    gap: 12,
  },
  input: {
    flex: 1,
    padding: "12px 16px",
    fontSize: 16,
    border: "2px solid #e0e0e0",
    borderRadius: 10,
    outline: "none",
    transition: "border-color 0.2s",
  },
  button: {
    padding: "12px 24px",
    fontSize: 16,
    fontWeight: 600,
    color: "#fff",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
  },
  error: {
    color: "#e74c3c",
    marginTop: 12,
    fontSize: 14,
    textAlign: "center" as const,
  },
  result: {
    marginTop: 32,
    padding: 24,
    background: "#f8f9ff",
    borderRadius: 12,
    border: "1px solid #e8e8f0",
  },
  resultTitle: {
    margin: "0 0 16px",
    fontSize: 18,
    fontWeight: 600,
    color: "#1a1a2e",
  },
  resultGrid: {
    display: "grid",
    gridTemplateColumns: "80px 1fr",
    gap: "8px 16px",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: "#888",
    fontWeight: 500,
  },
  value: {
    fontSize: 16,
    color: "#1a1a2e",
    fontWeight: 600,
    fontFamily: "monospace",
  },
  downloadButton: {
    marginTop: 24,
    width: "100%",
    padding: "12px 0",
    fontSize: 16,
    fontWeight: 600,
    color: "#fff",
    background: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
  },
};
