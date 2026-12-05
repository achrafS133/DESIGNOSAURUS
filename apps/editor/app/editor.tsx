"use client";

import { useRef, useState } from "react";
import {
  SandpackCodeEditor,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider
} from "@codesandbox/sandpack-react";
import JSZip from "jszip";

const INDUSTRIES = [
  ["fintech", "FinTech"],
  ["healthtech", "HealthTech"],
  ["devtools", "DevTools"],
  ["ecommerce", "E-commerce"]
] as const;

type Industry = (typeof INDUSTRIES)[number][0];
type Mode = "light" | "dark";
type Stage = { name: string; status: string; message: string | null };
type Generated = {
  pass: boolean;
  status: string;
  stages: Stage[];
  source: string | null;
  title: string;
  pageType: string;
  industry: Industry;
  mode: Mode;
  detected: { industry: Industry; mode: Mode; pageType: string };
  themeCss: string;
  tailwindCss: string;
  previewCss: string;
  durationMs: number;
};

export function Editor() {
  const [prompt, setPrompt] = useState("login page for a bank");
  const [industry, setIndustry] = useState<Industry>("fintech");
  const [mode, setMode] = useState<Mode>("light");
  const [result, setResult] = useState<Generated | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const requestId = useRef(0);

  async function generate(nextIndustry = industry, nextMode = mode) {
    const id = ++requestId.current;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt, industry: nextIndustry, mode: nextMode })
      });
      const body = await response.json();
      if (id !== requestId.current) return;
      if (!response.ok) {
        setError(body.error ?? "Generation failed");
        return;
      }
      setResult(body);
    } catch {
      if (id === requestId.current) setError("The editor could not reach the generator.");
    } finally {
      if (id === requestId.current) setBusy(false);
    }
  }

  function chooseIndustry(value: Industry) {
    setIndustry(value);
    if (result) void generate(value, mode);
  }

  function chooseMode(value: Mode) {
    setMode(value);
    if (result) void generate(industry, value);
  }

  async function downloadZip() {
    if (!result?.source || !result.pass) return;
    const zip = new JSZip();
    const packageJson = {
      name: "designosaurus-page",
      private: true,
      version: "0.1.0",
      dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" }
    };
    zip.file("Page.tsx", result.source);
    zip.file("theme.css", result.themeCss);
    zip.file("tailwind.css", result.tailwindCss);
    zip.file("README.md", "# DESIGNOSAURUS Page\n\nImport theme.css or tailwind.css.\n");
    zip.file("package.json", JSON.stringify(packageJson, null, 2) + "\n");
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${result.industry}-${result.mode}-page.zip`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const files = result?.source && result.pass ? {
    "/App.tsx": `import "./preview.css";\nimport { Page } from "./Page";\n\nexport default function App() {\n  return <Page />;\n}\n`,
    "/Page.tsx": result.source,
    "/preview.css": result.previewCss
  } : null;

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <strong>DESIGNOSAURUS</strong>
          <span>Editor</span>
        </div>
        <p>Offline compiler. No model call.</p>
      </header>
      <main className="workspace">
        <form className="controls" onSubmit={event => { event.preventDefault(); void generate(); }}>
          <label>
            Prompt
            <textarea value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={500} />
          </label>
          <label>
            Industry
            <select value={industry} onChange={event => chooseIndustry(event.target.value as Industry)}>
              {INDUSTRIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <div className="mode" role="group" aria-label="Appearance">
            <button type="button" aria-pressed={mode === "light"} onClick={() => chooseMode("light")}>Light</button>
            <button type="button" aria-pressed={mode === "dark"} onClick={() => chooseMode("dark")}>Dark</button>
          </div>
          <div className="actions">
            <button type="submit" disabled={busy || !prompt.trim()}>{busy ? "Generating…" : "Generate"}</button>
          </div>
          <button className="export" type="button" onClick={() => void downloadZip()} disabled={!result?.pass || busy}>
            Download ZIP
          </button>
          {error ? <p className="error">{error}</p> : null}
          {result ? (
            <>
              <p className="note">
                Classified as {result.detected.industry} / {result.detected.mode} / {result.detected.pageType}. Preview uses {result.industry} / {result.mode}. {result.durationMs} ms.
              </p>
              <ul className="stages">
                {result.stages.map(stage => (
                  <li key={stage.name}>
                    <span>{stage.name}</span>
                    <span className={stage.status}>{stage.status}</span>
                  </li>
                ))}
              </ul>
              {!result.pass ? <p className="error">Validation rejected this candidate.</p> : null}
            </>
          ) : <p className="note">Generate a page to preview the validated TSX.</p>}
        </form>
        <section className="stage" aria-label="Preview">
          {files ? (
            <SandpackProvider
              key={`${result?.industry}-${result?.mode}-${result?.source?.length}-${result?.durationMs}`}
              template="react-ts"
              theme={mode === "dark" ? "dark" : "light"}
              files={files}
              options={{ activeFile: "/Page.tsx", visibleFiles: ["/Page.tsx"], editorHeight: "100%", editorWidthPercentage: 46 }}
            >
              <SandpackLayout>
                <SandpackCodeEditor readOnly />
                <SandpackPreview />
              </SandpackLayout>
            </SandpackProvider>
          ) : (
            <div className="empty">{busy ? "Generating…" : "The live preview appears after a page passes validation."}</div>
          )}
        </section>
      </main>
    </div>
  );
}
