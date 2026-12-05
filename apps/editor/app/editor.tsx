"use client";

import { useEffect, useRef, useState } from "react";
import {
  SandpackCodeEditor,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
  useSandpack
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
type Stage = { name: string; status: string; issues: string[] };
type ThemeFiles = {
  industry: Industry;
  mode: Mode;
  themeCss: string;
  tailwindCss: string;
  previewCss: string;
};
type Generated = ThemeFiles & {
  pass: boolean;
  status: string;
  stages: Stage[];
  source: string | null;
  title: string;
  pageType: string;
  detected: { industry: Industry; mode: Mode; pageType: string };
  durationMs: number;
};

function appSource() {
  return `import "./preview.css";\nimport { Page } from "./Page";\n\nexport default function App() {\n  return <Page />;\n}\n`;
}

function PreviewSync({ source, css }: { source: string; css: string }) {
  const { sandpack } = useSandpack();
  const updateFile = useRef(sandpack.updateFile);
  const applied = useRef({ source: "", css: "" });
  updateFile.current = sandpack.updateFile;
  useEffect(() => {
    if (applied.current.source === source && applied.current.css === css) return;
    if (applied.current.source !== source) updateFile.current("/Page.tsx", source, false);
    if (applied.current.css !== css) updateFile.current("/preview.css", css, true);
    applied.current = { source, css };
  }, [source, css]);
  return null;
}

export function Editor() {
  const [prompt, setPrompt] = useState("login page for a bank");
  const [industry, setIndustry] = useState<Industry>("fintech");
  const [mode, setMode] = useState<Mode>("light");
  const [result, setResult] = useState<Generated | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [themeBusy, setThemeBusy] = useState(false);
  const requestId = useRef(0);
  const themes = useRef(new Map<string, ThemeFiles>());
  const themeRequests = useRef(new Map<string, Promise<ThemeFiles>>());
  const stageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => window.dispatchEvent(new Event("resize")));
    observer.observe(node);
    return () => observer.disconnect();
  }, [result?.source]);

  useEffect(() => {
    for (const [name] of INDUSTRIES) {
      for (const appearance of ["light", "dark"] as const) void rememberTheme(name, appearance);
    }
  }, []);

  function rememberTheme(nextIndustry: Industry, nextMode: Mode) {
    const key = `${nextIndustry}/${nextMode}`;
    const saved = themes.current.get(key);
    if (saved) return Promise.resolve(saved);
    const pending = themeRequests.current.get(key);
    if (pending) return pending;
    const request = fetch(`/api/theme?industry=${nextIndustry}&mode=${nextMode}`)
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "The theme could not be compiled.");
        themes.current.set(key, body);
        return body as ThemeFiles;
      })
      .finally(() => themeRequests.current.delete(key));
    themeRequests.current.set(key, request);
    return request;
  }

  async function generate() {
    const id = ++requestId.current;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt, industry, mode })
      });
      const body = await response.json();
      if (id !== requestId.current) return;
      if (!response.ok) {
        setError(body.error ?? "Generation failed");
        return;
      }
      themes.current.set(`${body.industry}/${body.mode}`, {
        industry: body.industry,
        mode: body.mode,
        themeCss: body.themeCss,
        tailwindCss: body.tailwindCss,
        previewCss: body.previewCss
      });
      setResult(body);
    } catch {
      if (id === requestId.current) setError("The editor could not reach the generator.");
    } finally {
      if (id === requestId.current) setBusy(false);
    }
  }

  async function applyTheme(nextIndustry: Industry, nextMode: Mode) {
    setIndustry(nextIndustry);
    setMode(nextMode);
    if (!result?.pass || !result.source) return;
    const key = `${nextIndustry}/${nextMode}`;
    const saved = themes.current.get(key);
    if (saved) {
      setResult(current => current?.source ? { ...current, ...saved } : current);
      return;
    }
    setThemeBusy(true);
    setError("");
    try {
      const theme = await rememberTheme(nextIndustry, nextMode);
      setResult(current => current?.source ? { ...current, ...theme } : current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The theme could not be compiled.");
    } finally {
      setThemeBusy(false);
    }
  }

  async function downloadZip() {
    if (!result?.source || !result.pass) return;
    const zip = new JSZip();
    const packageJson = {
      name: "designosaurus-page",
      private: true,
      version: "0.1.0",
      description: `DESIGNOSAURUS page for ${result.industry} ${result.mode}.`,
      dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" }
    };
    const readme = `# ${result.title}\n\nGenerated by DESIGNOSAURUS for ${result.industry} (${result.mode}).\n\n## Files\n\n- \`Page.tsx\` is the validated component.\n- \`theme.css\` is the compiled design-token stylesheet.\n- \`tailwind.css\` maps those tokens for Tailwind CSS v4.\n\nImport \`tailwind.css\` after Tailwind. Semantic classes such as \`bg-surface-page\` and \`text-text-primary\` follow this theme.\n`;
    zip.file("Page.tsx", result.source);
    zip.file("theme.css", result.themeCss);
    zip.file("tailwind.css", result.tailwindCss);
    zip.file("package.json", `${JSON.stringify(packageJson, null, 2)}\n`);
    zip.file("README.md", readme);
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${result.industry}-${result.mode}-page.zip`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const preview = result?.pass && result.source ? result : null;
  const loadingLabel = busy ? "Generating..." : "Updating theme...";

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
            <textarea value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={500} disabled={busy} />
          </label>
          <label>
            Industry
            <select value={industry} onChange={event => void applyTheme(event.target.value as Industry, mode)} disabled={busy}>
              {INDUSTRIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <div className="mode" role="group" aria-label="Appearance">
            <button type="button" aria-pressed={mode === "light"} onClick={() => void applyTheme(industry, "light")} disabled={busy}>Light</button>
            <button type="button" aria-pressed={mode === "dark"} onClick={() => void applyTheme(industry, "dark")} disabled={busy}>Dark</button>
          </div>
          <div className="actions">
            <button type="submit" disabled={busy || !prompt.trim()} aria-busy={busy}>
              {busy ? <span className="spinner" aria-hidden="true" /> : null}
              {busy ? "Generating..." : "Generate"}
            </button>
          </div>
          <button className="export" type="button" onClick={() => void downloadZip()} disabled={!preview || busy}>
            Download ZIP
          </button>
          <div aria-live="polite">
            {error ? <p className="error">{error}</p> : null}
            {result ? (
              <>
                <p className="note">
                  Classified as {result.detected.industry} / {result.detected.mode} / {result.detected.pageType}. Preview uses {result.industry} / {result.mode}. {result.durationMs} ms.
                </p>
                <ul className="stages">
                  {result.stages.map(stage => (
                    <li key={stage.name}>
                      <div className="stage-row">
                        <span>{stage.name}</span>
                        <span className={stage.status}>{stage.status}</span>
                      </div>
                      {stage.issues.length > 0 ? (
                        <ul className="issues">
                          {stage.issues.map((issue, index) => <li key={`${stage.name}-${index}`}>{issue}</li>)}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : <p className="note">Generate a page to preview the validated TSX.</p>}
          </div>
        </form>
        <section className="stage" aria-label="Preview" ref={stageRef} aria-busy={busy || themeBusy}>
          {preview ? (
            <SandpackProvider
              key={preview.source}
              template="react-ts"
              theme={preview.mode === "dark" ? "dark" : "light"}
              files={{
                "/App.tsx": appSource(),
                "/Page.tsx": preview.source,
                "/preview.css": preview.previewCss
              }}
              options={{
                activeFile: "/Page.tsx",
                visibleFiles: ["/Page.tsx"],
                editorHeight: "100%",
                editorWidthPercentage: 48,
                resizablePanels: true
              }}
            >
              <PreviewSync source={preview.source} css={preview.previewCss} />
              <SandpackLayout>
                <SandpackCodeEditor readOnly showLineNumbers />
                <SandpackPreview showRefreshButton={false} />
              </SandpackLayout>
            </SandpackProvider>
          ) : (
            <div className="empty">
              {busy ? loadingLabel : result && !result.pass ? "Validation failed. The issues are listed beside the prompt." : "The live preview appears after a page passes validation."}
            </div>
          )}
          {(busy || themeBusy) && preview ? (
            <div className="loading" role="status">
              <span className="spinner" aria-hidden="true" />
              {loadingLabel}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
