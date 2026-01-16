"use client";

import { useState } from "react";
import Papa from "papaparse";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  async function onSubmit() {
    if (!file) return;
    setMsg("Processing...");

    // 读取文件（按你原 Power Query 的 Encoding=1252）
    const ab = await file.arrayBuffer();
    const text = new TextDecoder("windows-1252").decode(ab);

    const parsed = Papa.parse<string[]>(text, { skipEmptyLines: true });
    if (parsed.errors?.length) {
      setMsg("Failed. " + parsed.errors[0].message);
      return;
    }

    const rows = (parsed.data as unknown as string[][]).filter(
      (r) => r && r.length >= 5
    );

    // 等价于：移除第6列、加Check、重排列
    const outRows = rows.map((r) => {
      const col1 = r[0] ?? "";
      const col2 = r[1] ?? "";
      const col3 = r[2] ?? "";
      const col4 = r[3] ?? "";
      const col5 = r[4] ?? "";
      return ["Check", col4, col2, col1, col3, col5];
    });

    // 不要表头（header row）
    const csv = Papa.unparse(outRows, { quotes: false });

    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, "0");
    const filename = `positive_pay_${now.getFullYear()}${pad(
      now.getMonth() + 1
    )}${pad(now.getDate())}_${pad(now.getHours())}${pad(
      now.getMinutes()
    )}${pad(now.getSeconds())}.csv`;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);

    setMsg("Done.");
  }

  return (
    <main style={{ padding: 24, maxWidth: 720, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>
        Positive Pay CSV Transformer
      </h1>
      <p style={{ marginBottom: 16 }}>
        Upload CSV → system transforms → download result (no header row).
      </p>

      <input
        id="csvFile"
        type="file"
        accept=".csv,text/csv"
        style={{ display: "none" }}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <label
        htmlFor="csvFile"
        style={{
          display: "inline-block",
          padding: "14px 18px",
          border: "2px dashed #999",
          borderRadius: 10,
          cursor: "pointer",
          marginBottom: 12,
          background: "#fafafa",
          width: "100%",
          textAlign: "center",
        }}
      >
        {file ? <span>📄 {file.name}</span> : <span>📂 Click here to choose a CSV file</span>}
      </label>

      <div style={{ marginTop: 12 }}>
        <button
          onClick={onSubmit}
          disabled={!file}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: file ? "#111" : "#999",
            color: "#fff",
            cursor: file ? "pointer" : "not-allowed",
          }}
        >
          Transform & Download
        </button>
      </div>

      <div style={{ marginTop: 12 }}>{msg}</div>
    </main>
  );
}
