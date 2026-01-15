"use client";

import { useState } from "react";

export default function Home() {
const [file, setFile] = useState<File | null>(null);
const [msg, setMsg] = useState("");

async function onSubmit() {
if (!file) return;
setMsg("Processing...");
const fd = new FormData();
fd.append("file", file);

const res = await fetch("/api/transform", { method: "POST", body: fd });
if (!res.ok) {
  const t = await res.text().catch(() => "");
  setMsg("Failed. " + t);
  return;
}
// 从后台响应头里取文件名
let filename = "positive_pay.csv";
const cd = res.headers.get("content-disposition") || "";
const match =
  cd.match(/filename="([^"]+)"/i) || cd.match(/filename=([^;]+)/i);
if (match?.[1]) {
  filename = match[1].replace(/(^"|"$)/g, "").trim();
}

const blob = await res.blob();
const url = window.URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = filename; // ⭐ 用后台给的名字
document.body.appendChild(a);
a.click();
a.remove();
window.URL.revokeObjectURL(url);
setMsg("Done.");



}

return (
<main style={{ padding: 24, maxWidth: 720, fontFamily: "system-ui" }}>
<h1 style={{ fontSize: 24, marginBottom: 8 }}>Positive Pay CSV Transformer</h1>
<p style={{ marginBottom: 16 }}>
Upload CSV → system transforms → download result.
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
  {file ? (
    <span>📄 {file.name}</span>
  ) : (
    <span>📂 Click here to choose a CSV file</span>
  )}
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