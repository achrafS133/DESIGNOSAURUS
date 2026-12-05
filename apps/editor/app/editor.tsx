"use client";

import { useEffect, useRef, useState } from "react";
import {
  SandpackCodeEditor,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider
} from "@codesandbox/sandpack-react";
import JSZip from "jszip";
import type { PlanQuota } from "../lib/billing/types";
import { UserMenu } from "./components/user-menu";

const INDUSTRIES = [
  ["fintech", "FinTech"],
  ["healthtech", "HealthTech"],
  ["devtools", "DevTools"],
  ["ecommerce", "E-commerce"]
] as const;

type Industry = (typeof INDUSTRIES)[number][0];
type Mode = "light" | "dark";
type Stage = { name: string; status: string; message: string | null };
type UiDocument = {
  title: string;
  industry: Industry;
  mode: Mode;
  pageType: string;
  regions: unknown[];
};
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
  document: UiDocument;
  useComponents: boolean;
  durationMs: number;
};

function appSource() {
  return `import "./preview.css";\nimport { Page } from "./Page";\n\nexport default function App() {\n  return <Page />;\n}\n`;
}

type SavedProject = {
  id: string;
  title: string;
  prompt: string;
  industry: Industry;
  mode: Mode;
  source: string;
  use_components: boolean;
  document: UiDocument | null;
};

export function Editor({
  userEmail,
  initialProject = null
}: {
  userEmail: string;
  initialProject?: SavedProject | null;
}) {
  const [prompt, setPrompt] = useState("login page for a bank");
  const [industry, setIndustry] = useState<Industry>("fintech");
  const [mode, setMode] = useState<Mode>("light");
  const [useComponents, setUseComponents] = useState(false);
  const [result, setResult] = useState<Generated | null>(null);
  const [sandpackFiles, setSandpackFiles] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [githubOwner, setGithubOwner] = useState("");
  const [githubRepo, setGithubRepo] = useState("designosaurus-page");
  const [createRepo, setCreateRepo] = useState(true);
  const [privateRepo, setPrivateRepo] = useState(true);
  const requestId = useRef(0);
  const [projectTitle, setProjectTitle] = useState("");
  const [quota, setQuota] = useState<PlanQuota | null>(null);
  const [quotaReady, setQuotaReady] = useState(false);
  const [billingBusy, setBillingBusy] = useState(false);
  const [billingNote, setBillingNote] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("billing") === "success") {
      setBillingNote("Checkout completed. Pro appears after Stripe confirms the subscription.");
    } else if (params.get("billing") === "cancel") {
      setBillingNote("Checkout canceled. You are still on the Free plan.");
    }
    void (async () => {
      try {
        const response = await fetch("/api/billing/quota");
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Could not read the plan.");
        setQuota(body);
        setQuotaReady(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not read the plan.");
      }
    })();
  }, []);

  useEffect(() => {
    if (!initialProject) return;
    setPrompt(initialProject.prompt);
    setIndustry(initialProject.industry);
    setMode(initialProject.mode);
    setUseComponents(initialProject.use_components);
    setProjectTitle(initialProject.title);
    void (async () => {
      setBusy(true);
      setError("");
      try {
        const response = await fetch("/api/restore", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            title: initialProject.title,
            prompt: initialProject.prompt,
            industry: initialProject.industry,
            mode: initialProject.mode,
            source: initialProject.source,
            useComponents: initialProject.use_components,
            document: initialProject.document
          })
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "The saved project could not be loaded.");
        setResult(body);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "The saved project could not be loaded.");
      } finally {
        setBusy(false);
      }
    })();
  }, [initialProject]);

  useEffect(() => {
    if (!result?.pass || !result.source) {
      setSandpackFiles(null);
      return;
    }
    const pageSource = result.source;
    let cancelled = false;
    void (async () => {
      const files: Record<string, string> = {
        "/App.tsx": appSource(),
        "/Page.tsx": pageSource,
        "/preview.css": result.previewCss
      };
      if (result.useComponents) {
        const response = await fetch("/api/export-files", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ result, useComponents: true })
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Preview files could not be prepared.");
        for (const [path, content] of Object.entries(body.files as Record<string, string>)) {
          if (path.startsWith("components/")) files[`/${path}`] = content;
        }
      }
      if (!cancelled) setSandpackFiles(files);
    })().catch(cause => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : "Preview files could not be prepared.");
    });
    return () => { cancelled = true; };
  }, [result]);

  async function fetchExportFiles(current: Generated) {
    const response = await fetch("/api/export-files", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ result: current, useComponents: current.useComponents })
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error ?? "Export files could not be prepared.");
    return body.files as Record<string, string>;
  }

  function rememberQuota(value: unknown) {
    if (!value || typeof value !== "object") return;
    const row = value as PlanQuota;
    if (row.plan !== "free" && row.plan !== "pro") return;
    setQuota({
      plan: row.plan,
      remaining: typeof row.remaining === "number" ? row.remaining : null,
      used: typeof row.used === "number" ? row.used : 0,
      limit: typeof row.limit === "number" ? row.limit : null,
      hasCustomer: row.hasCustomer === true
    });
    setQuotaReady(true);
  }

  async function generate(nextIndustry = industry, nextMode = mode, nextUseComponents = useComponents) {
    if (quota?.plan === "free" && quota.remaining === 0) {
      setError("Free plan limit reached (10 generations per day). Upgrade to Pro for unlimited generations.");
      return;
    }
    const id = ++requestId.current;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt, industry: nextIndustry, mode: nextMode, useComponents: nextUseComponents })
      });
      const body = await response.json();
      if (id !== requestId.current) return;
      rememberQuota(body.quota);
      if (!response.ok) {
        setError(body.error ?? "Generation failed");
        return;
      }
      const generated = { ...body };
      delete generated.quota;
      setResult(generated);
    } catch {
      if (id === requestId.current) setError("The editor could not reach the generator.");
    } finally {
      if (id === requestId.current) setBusy(false);
    }
  }

  async function openBilling(path: string) {
    setBillingBusy(true);
    setError("");
    try {
      const response = await fetch(path, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Billing could not be opened.");
      window.location.assign(body.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Billing could not be opened.");
      setBillingBusy(false);
    }
  }

  async function toggleComponents(enabled: boolean) {
    setUseComponents(enabled);
    if (!result?.document) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/recompile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          document: result.document,
          industry: result.industry,
          mode: result.mode,
          useComponents: enabled
        })
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "Recompile failed");
        return;
      }
      setResult(current => current ? { ...current, ...body, detected: current.detected } : body);
    } catch {
      setError("The editor could not recompile this page.");
    } finally {
      setBusy(false);
    }
  }

  function chooseIndustry(value: Industry) {
    setIndustry(value);
    if (result) void generate(value, mode, useComponents);
  }

  function chooseMode(value: Mode) {
    setMode(value);
    if (result) void generate(industry, value, useComponents);
  }

  async function downloadZip() {
    if (!result?.source || !result.pass) return;
    setExportBusy(true);
    setError("");
    try {
      const files = await fetchExportFiles(result);
      const zip = new JSZip();
      for (const [path, content] of Object.entries(files)) zip.file(path, content);
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${result.industry}-${result.mode}-page.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ZIP export failed.");
    } finally {
      setExportBusy(false);
    }
  }

  async function saveProject() {
    if (!result?.source || !result.pass) return;
    setSaveBusy(true);
    setSaveNotice("");
    setError("");
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: projectTitle || result.title,
          prompt,
          industry: result.industry,
          mode: result.mode,
          source: result.source,
          use_components: result.useComponents,
          document: result.document
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "The project could not be saved.");
      setSaveNotice("Project saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The project could not be saved.");
    } finally {
      setSaveBusy(false);
    }
  }

  async function exportToGitHub() {
    if (!result?.source || !result.pass) return;
    setExportBusy(true);
    setError("");
    try {
      const files = await fetchExportFiles(result);
      const response = await fetch("/api/github-export", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          token: githubToken,
          owner: githubOwner.trim(),
          repo: githubRepo.trim(),
          create: createRepo,
          isPrivate: privateRepo,
          files
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "GitHub export failed");
      window.open(body.url, "_blank", "noopener,noreferrer");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "GitHub export failed.");
    } finally {
      setExportBusy(false);
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <strong>DESIGNOSAURUS</strong>
          <span>Editor</span>
        </div>
        <div className="topbar-end">
          <p>Offline compiler. No model call.</p>
          <UserMenu email={userEmail} />
        </div>
      </header>
      <main className="workspace">
        <form className="controls" onSubmit={event => { event.preventDefault(); void generate(); }}>
          <label>
            Prompt
            <textarea value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={500} disabled={busy} />
          </label>
          <label>
            Industry
            <select value={industry} onChange={event => chooseIndustry(event.target.value as Industry)} disabled={busy}>
              {INDUSTRIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <div className="mode" role="group" aria-label="Appearance">
            <button type="button" aria-pressed={mode === "light"} onClick={() => chooseMode("light")} disabled={busy}>Light</button>
            <button type="button" aria-pressed={mode === "dark"} onClick={() => chooseMode("dark")} disabled={busy}>Dark</button>
          </div>
          <label className="toggle">
            <input
              type="checkbox"
              checked={useComponents}
              onChange={event => void toggleComponents(event.target.checked)}
              disabled={busy}
            />
            Use approved registry components (PageShell, SurfaceSection, PrimaryButton)
          </label>
          <div className="plan-row">
            <p className="note">
              {!quotaReady
                ? "Checking plan…"
                : quota?.plan === "pro"
                  ? "Pro · unlimited generations"
                  : `${quota?.remaining ?? 0} of ${quota?.limit ?? 10} generations left today`}
            </p>
            <div className="plan-actions">
              {quota?.plan !== "pro" ? (
                <button type="button" onClick={() => void openBilling("/api/billing/checkout")} disabled={billingBusy}>
                  {billingBusy ? "Opening…" : "Upgrade to Pro"}
                </button>
              ) : null}
              {quota?.hasCustomer ? (
                <button type="button" onClick={() => void openBilling("/api/billing/portal")} disabled={billingBusy}>
                  {billingBusy ? "Opening…" : "Manage billing"}
                </button>
              ) : null}
            </div>
            {billingNote ? <p className="note">{billingNote}</p> : null}
          </div>
          <div className="actions">
            <button type="submit" disabled={busy || !prompt.trim() || (quota?.plan === "free" && quota.remaining === 0)}>{busy ? "Generating…" : "Generate"}</button>
          </div>
          <label>
            Project title
            <input value={projectTitle} onChange={event => setProjectTitle(event.target.value)} placeholder={result?.title ?? "Generated page"} />
          </label>
          <button className="export" type="button" onClick={() => void saveProject()} disabled={!result?.pass || busy || saveBusy}>
            {saveBusy ? "Saving…" : "Save project"}
          </button>
          {saveNotice ? <p className="note">{saveNotice}</p> : null}
          <button className="export" type="button" onClick={() => void downloadZip()} disabled={!result?.pass || busy || exportBusy}>
            {exportBusy ? "Preparing export…" : "Download ZIP"}
          </button>
          <section className="github-panel" aria-label="GitHub export">
            <h2>GitHub export</h2>
            <p className="note">Uses a personal access token with repo scope. The token is sent only for this export and is not stored.</p>
            <label>
              Personal access token
              <input type="password" value={githubToken} onChange={event => setGithubToken(event.target.value)} autoComplete="off" />
            </label>
            <label>
              Owner
              <input value={githubOwner} onChange={event => setGithubOwner(event.target.value)} placeholder="your-github-username" />
            </label>
            <label>
              Repository
              <input value={githubRepo} onChange={event => setGithubRepo(event.target.value)} />
            </label>
            <label className="toggle">
              <input type="checkbox" checked={createRepo} onChange={event => setCreateRepo(event.target.checked)} />
              Create a new repository
            </label>
            {createRepo ? (
              <label className="toggle">
                <input type="checkbox" checked={privateRepo} onChange={event => setPrivateRepo(event.target.checked)} />
                Private repository
              </label>
            ) : null}
            <button className="export" type="button" onClick={() => void exportToGitHub()} disabled={!result?.pass || busy || exportBusy || !githubToken.trim() || !githubOwner.trim() || !githubRepo.trim()}>
              Push to GitHub
            </button>
          </section>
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
          {sandpackFiles ? (
            <SandpackProvider
              key={`${result?.source}-${result?.useComponents}-${result?.durationMs}`}
              template="react-ts"
              theme={mode === "dark" ? "dark" : "light"}
              files={sandpackFiles}
              options={{
                activeFile: "/Page.tsx",
                visibleFiles: ["/Page.tsx"],
                editorHeight: "100%",
                editorWidthPercentage: 46
              } as { activeFile: string; visibleFiles: string[]; editorHeight: string; editorWidthPercentage: number }}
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