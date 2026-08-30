import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clock3,
  FileImage,
  LayoutDashboard,
  LoaderCircle,
  Menu,
  Moon,
  Radar,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  Zap,
  LucideIcon,
} from "lucide-react";
import {
  askVisualQuestion,
  compareScenes,
  createPreview,
  getSelectedS2File,
  predictScene,
  Probabilities,
  QueryResult,
} from "./api";
import { routeQuery } from "./queryRouter";
import { formatPercent, rankProbabilities, RankedClass } from "./scene";
import { createProbabilityInterpreter, suggestedQueries } from "./interpretation";
import AutoTemporalWorkbench from "./TemporalWorkbench";
import {
  attachProbabilities,
  completeObservations,
  selectEarliestLatest,
  upsertObservation,
  Observation,
} from "./observations";

type LinkItem = [string, string, LucideIcon, boolean?];

const links: LinkItem[] = [
  ["overview", "Overview", LayoutDashboard],
  ["analyze", "Analyze imagery", Radar],
  ["change", "Change detection", Zap],
  ["history", "History", Clock3],
  ["saved", "Saved analyses", Bookmark],
  ["settings", "Settings", Settings],
];

const size = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;
const isTiff = (file: File | null) => file && /\.(tif|tiff)$/i.test(file.name);

function BackgroundVisual() {
  return (
    <div className="site-visual" aria-hidden="true">
      <svg className="bg-globe" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" fill="none">
        <circle cx="650" cy="200" r="260" stroke="rgba(56,189,248,0.18)" strokeWidth="1.5" />
        <ellipse cx="650" cy="200" rx="260" ry="90" stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
        <ellipse cx="650" cy="200" rx="260" ry="175" stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
        <ellipse cx="650" cy="200" rx="220" ry="30" stroke="rgba(56,189,248,0.08)" strokeWidth="1" />
        <ellipse cx="650" cy="200" rx="90" ry="260" stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
        <ellipse cx="650" cy="200" rx="175" ry="260" stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
        <ellipse
          cx="650"
          cy="200"
          rx="320"
          ry="120"
          stroke="rgba(245,158,11,0.30)"
          strokeWidth="1.5"
          strokeDasharray="6 4"
          transform="rotate(-30 650 200)"
        />
        <ellipse
          cx="650"
          cy="200"
          rx="380"
          ry="100"
          stroke="rgba(56,189,248,0.22)"
          strokeWidth="1.2"
          strokeDasharray="5 6"
          transform="rotate(20 650 200)"
        />
        <circle cx="720" cy="52" r="7" fill="rgba(245,158,11,0.85)" />
        <circle cx="720" cy="52" r="16" stroke="rgba(245,158,11,0.30)" strokeWidth="1.5" />
        <circle cx="720" cy="52" r="26" stroke="rgba(245,158,11,0.10)" strokeWidth="1" />
        <rect x="716" y="45" width="8" height="15" rx="1.5" fill="rgba(245,158,11,0.75)" />
        <rect x="708" y="51" width="24" height="4" rx="1.5" fill="rgba(245,158,11,0.60)" />
        <line x1="720" y1="62" x2="650" y2="200" stroke="rgba(245,158,11,0.15)" strokeWidth="1.5" strokeDasharray="4 5" />
        <circle cx="650" cy="200" r="22" stroke="rgba(56,189,248,0.45)" strokeWidth="1.5" />
        <circle cx="650" cy="200" r="8" stroke="rgba(56,189,248,0.55)" strokeWidth="1" />
        <line x1="628" y1="200" x2="642" y2="200" stroke="rgba(56,189,248,0.55)" strokeWidth="1" />
        <line x1="658" y1="200" x2="672" y2="200" stroke="rgba(56,189,248,0.55)" strokeWidth="1" />
        <line x1="650" y1="178" x2="650" y2="192" stroke="rgba(56,189,248,0.55)" strokeWidth="1" />
        <line x1="650" y1="208" x2="650" y2="222" stroke="rgba(56,189,248,0.55)" strokeWidth="1" />
        <circle cx="-60" cy="700" r="190" stroke="rgba(56,189,248,0.08)" strokeWidth="1" />
        <circle cx="-60" cy="700" r="130" stroke="rgba(56,189,248,0.10)" strokeWidth="1" />
        <circle cx="-60" cy="700" r="70" stroke="rgba(56,189,248,0.13)" strokeWidth="1" />
      </svg>
      <span className="map-grid"></span>
    </div>
  );
}

interface SidebarProps {
  page: string;
  setPage: (page: string) => void;
  open: boolean;
  close: () => void;
}

function Sidebar({ page, setPage, open, close }: SidebarProps) {
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.button
            aria-label="Close navigation"
            onClick={close}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-[var(--line)] bg-[var(--surface)] p-4 backdrop-blur-xl transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="brand-mark">S</div>
          <div>
            <b className="text-[var(--ink)] tracking-tight">SATQuery-AI</b>
            <p className="text-[11px] text-[var(--muted)]">SIH26167 · Land-cover</p>
          </div>
          <button className="ml-auto text-[var(--muted)] hover:text-[var(--ink)] lg:hidden" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <nav className="mt-8 space-y-1">
          {links.map(([id, label, Icon, disabled]) => (
            <button
              key={id}
              disabled={disabled}
              onClick={() => {
                if (!disabled) {
                  setPage(id);
                  close();
                }
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                page === id
                  ? "border border-[var(--border-glow)] bg-[var(--cyan-dim)] text-[var(--cyan)] shadow-[0_0_15px_rgba(56,189,248,0.15)]"
                  : "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]"
              } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
            >
              <Icon size={18} className={page === id ? "text-[var(--cyan)]" : ""} />
              {label}
              {disabled && <span className="ml-auto text-[10px] text-[var(--text-dim)]">SOON</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 text-xs leading-5 text-[var(--muted)]">
          <p className="flex items-center gap-2 font-semibold text-[var(--ink)]">
            <Sparkles size={15} className="text-[var(--cyan)]" /> Grounded analysis
          </p>
          <p className="mt-2">BigEarthNet v2 multimodal fusion with Sentinel-1 & Sentinel-2.</p>
        </div>
      </aside>
    </>
  );
}

interface TopbarProps {
  page: string;
  theme: string;
  setTheme: (theme: string) => void;
  openMenu: () => void;
}

function Topbar({ page, theme, setTheme, openMenu }: TopbarProps) {
  const [profile, setProfile] = useState(false);
  const title = links.find((link) => link[0] === page)?.[1];
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]/90 px-5 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-3">
        <button className="text-[var(--muted)] hover:text-[var(--ink)] lg:hidden" onClick={openMenu}>
          <Menu size={21} />
        </button>
        <div>
          <p className="text-xs text-[var(--muted)]">Workspace / {title}</p>
          <h1 className="font-semibold text-[var(--ink)]">{title}</h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          aria-label="Toggle theme"
          className="rounded-xl border border-[var(--line)] p-2.5 text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-[var(--ink)]"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="relative">
          <button
            className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-1.5 pr-3 transition hover:border-[var(--border-glow)]"
            onClick={() => setProfile(!profile)}
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--cyan-dim)] text-sm font-semibold text-[var(--cyan)] border border-[var(--line)]">
              AK
            </span>
            <span className="hidden text-left sm:block">
              <b className="block text-sm text-[var(--ink)]">Aarav Kumar</b>
              <small className="text-[var(--muted)]">Analyst</small>
            </span>
            <ChevronDown size={15} className="text-[var(--muted)]" />
          </button>
          {profile && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 shadow-2xl backdrop-blur-xl">
              <b className="text-sm text-[var(--ink)]">Demo workspace</b>
              <p className="mt-1 text-xs text-[var(--muted)]">Authentication coming later.</p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

interface PreviewProps {
  sensor: "s1" | "s2";
  url?: string;
  pending?: boolean;
}

function Preview({ sensor, url, pending }: PreviewProps) {
  if (pending)
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-xl border border-[var(--line)] bg-[var(--soft)] text-sm text-[var(--muted)]">
        <LoaderCircle className="mr-2 animate-spin text-[var(--cyan)]" size={17} />
        Rendering TIFF pixels...
      </div>
    );
  if (!url)
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-xl border border-dashed border-[var(--line)] bg-[var(--soft)] text-center text-xs text-[var(--muted)]">
        {sensor === "s1" ? <Radar className="mb-2 text-[var(--amber)]" /> : <FileImage className="mb-2 text-[var(--cyan)]" />}
        Preview renders after selection
      </div>
    );
  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--border)]">
      <img
        className="aspect-[16/10] w-full object-cover"
        src={url}
        alt={sensor === "s1" ? "Sentinel-1 SAR preview" : "Sentinel-2 RGB preview"}
      />
      <span className="absolute bottom-2 left-2 rounded bg-black/80 backdrop-blur-sm px-2 py-1 text-[10px] font-semibold tracking-wider text-white border border-white/10">
        {sensor === "s1" ? "VV / VH SAR INTENSITY" : "B04 / B03 / B02 RGB"}
      </span>
    </div>
  );
}

interface UploadProps {
  sensor: "s1" | "s2";
  file: File | null;
  image: string;
  pending: boolean;
  setFile: (file: File | null, error?: string) => void;
  remove: () => void;
}

function Upload({ sensor, file, image, pending, setFile, remove }: UploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const title = sensor === "s1" ? "Sentinel-1 radar" : "Sentinel-2 optical";
  const pick = (f: File | undefined) => setFile(isTiff(f || null) ? f || null : null, isTiff(f || null) ? "" : "Select a .tif or .tiff file.");
  const isS1 = sensor === "s1";

  return (
    <article
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        pick(e.dataTransfer.files[0]);
      }}
      className={`rounded-2xl border bg-[var(--surface)] p-5 backdrop-blur-xl transition-all ${
        drag
          ? isS1
            ? "border-[var(--amber)] ring-4 ring-[var(--amber-dim)]"
            : "border-[var(--cyan)] ring-4 ring-[var(--cyan-dim)]"
          : "border-[var(--line)] hover:border-[var(--border-glow)]"
      }`}
    >
      <input ref={input} type="file" className="sr-only" accept=".tif,.tiff,image/tiff" onChange={(e) => pick(e.target.files?.[0])} />
      <div className="mb-4 flex justify-between items-start">
        <div>
          <p className="eyebrow">{isS1 ? "Sentinel-1 SAR (Radar)" : "Sentinel-2 Optical (RGB)"}</p>
          <h3 className="mt-1 font-semibold text-lg text-[var(--ink)]">{title}</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">{isS1 ? "VV / VH backscatter" : "12-band multispectral"}</p>
        </div>
        <div
          className={`rounded-xl p-2.5 border ${
            isS1
              ? "bg-[var(--amber-dim)] border-[rgba(245,158,11,0.25)] text-[var(--amber)]"
              : "bg-[var(--cyan-dim)] border-[rgba(56,189,248,0.25)] text-[var(--cyan)]"
          }`}
        >
          {isS1 ? <Radar size={20} /> : <FileImage size={20} />}
        </div>
      </div>
      <Preview sensor={sensor} url={image} pending={pending} />
      <div className="mt-4 flex items-center justify-between gap-2">
        {file ? (
          <div className="min-w-0">
            <b className="block truncate text-sm text-[var(--ink)]">{file.name}</b>
            <span className="flex items-center gap-1 text-xs text-[var(--cyan)]">
              <ShieldCheck size={13} />
              {size(file.size)} · Valid TIFF
            </span>
          </div>
        ) : (
          <span className="text-sm text-[var(--muted)]">Drop TIFF or browse</span>
        )}
        <div className="flex gap-2">
          <button
            className="rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-xs font-semibold text-[var(--cyan)] transition hover:border-[var(--cyan)] hover:bg-[var(--cyan-dim)]"
            onClick={() => input.current?.click()}
          >
            {file ? "Replace" : "Browse"}
          </button>
          {file && (
            <button
              aria-label="Remove file"
              onClick={remove}
              className="rounded-lg border border-[var(--line)] p-2 text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-red-400"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

interface GroundedQueryProps {
  ranked?: RankedClass[];
  temporal?: { summary: string } | null;
  s2File: File | null;
  observations?: Observation[];
  onTemporalAsk?: (question: string) => Promise<QueryResult>;
  questions?: [string, string][];
}

function GroundedQuery({
  ranked = [],
  temporal,
  s2File,
  observations = [],
  onTemporalAsk,
  questions: querySuggestions = suggestedQueries,
}: GroundedQueryProps) {
  const interpreter = useMemo(() => createProbabilityInterpreter(ranked), [ranked]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<QueryResult | null>(null);
  const [thinking, setThinking] = useState(false);

  const ask = async (value: string) => {
    if (!value.trim() || thinking) return;
    setQuestion(value);
    setThinking(true);
    setAnswer(null);
    const route = routeQuery(value);
    try {
      const result: QueryResult =
        route.type === "visual"
          ? await askVisualQuestion(s2File || getSelectedS2File(), value)
          : route.type === "temporal"
          ? temporal || onTemporalAsk
            ? await (onTemporalAsk
                ? onTemporalAsk(value)
                : Promise.resolve({
                    provider: "temporal-analysis",
                    type: "temporal" as const,
                    text: `Temporal analysis: ${temporal?.summary}`,
                    citations: [],
                  }))
            : completeObservations(observations).length >= 2
            ? await (async () => {
                const selected = selectEarliestLatest(observations);
                if (!selected || !selected.before.s1 || !selected.before.s2 || !selected.after.s1 || !selected.after.s2) {
                  return {
                    provider: "unavailable",
                    type: "unavailable" as const,
                    text: "Incomplete observations for temporal comparison.",
                    citations: [],
                  };
                }
                const comparison = await compareScenes(
                  {
                    before_s1: selected.before.s1,
                    before_s2: selected.before.s2,
                    after_s1: selected.after.s1,
                    after_s2: selected.after.s2,
                  },
                  value
                );
                return {
                  provider: "temporal-analysis",
                  type: "temporal" as const,
                  text: comparison.summary,
                  citations: [],
                };
              })()
            : {
                provider: "unavailable",
                type: "unavailable" as const,
                text: "Add another observation from a different date to analyze changes over time.",
                citations: [],
              }
          : route.type === "unavailable"
          ? {
              provider: "unavailable",
              type: "unavailable" as const,
              text: route.reason,
              citations: [],
            }
          : (interpreter.answer(value) as QueryResult);
      setAnswer(result);
    } catch (error: any) {
      setAnswer({
        provider: "visual-error",
        type: "error",
        text: `Visual analysis could not be completed: ${error.message}`,
        citations: [],
      });
    } finally {
      setThinking(false);
    }
  };

  return (
    <section className="panel mt-6">
      <div className="flex gap-3">
        <div className="h-fit rounded-xl bg-[var(--cyan-dim)] border border-[var(--line)] p-2.5 text-[var(--cyan)]">
          <Sparkles size={19} />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Ask SATQuery</p>
            <span className="rounded-full border border-[var(--line)] bg-[var(--soft)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Visual and model evidence
            </span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)] mt-1">Ask about this scene</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Ask any natural-language question about the uploaded Sentinel-2 image.</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {querySuggestions.map(([label, query]) => (
          <button
            type="button"
            key={label}
            onClick={() => ask(query)}
            className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--cyan)] hover:bg-[var(--cyan-dim)] hover:text-[var(--cyan)]"
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className="mt-5 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about this scene..."
          className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--ink)] placeholder-[var(--text-dim)] outline-none focus:border-[var(--cyan)]"
        />
        <button
          aria-label="Ask SATQuery"
          className="btn-glow-primary px-5 py-3 text-white disabled:opacity-60 flex items-center justify-center"
          disabled={thinking}
        >
          <Send size={18} />
        </button>
      </form>
      <AnimatePresence mode="wait">
        {thinking && (
          <motion.div
            key="thinking"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]"
          >
            <span className="flex gap-1">
              <i className="query-dot" />
              <i className="query-dot" />
              <i className="query-dot" />
            </span>
            Working...
          </motion.div>
        )}
        {answer && !thinking && (
          <motion.div
            key="answer"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-4"
          >
            <p className="text-sm leading-6 text-[var(--ink)]">{answer.text}</p>
            {answer.citations?.length > 0 && (
              <p className="mt-3 text-xs text-[var(--muted)]">
                Based on:{" "}
                {answer.citations
                  .map((item) => `${item.label} (${(item.probability * 100).toFixed(1)}%)`)
                  .join(", ")}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

interface ResultsProps {
  ranked: RankedClass[];
  previews: { s1: string; s2: string };
  temporal?: any;
}

function Results({ ranked, previews }: ResultsProps) {
  const [all, setAll] = useState(false);
  const items = all ? ranked : ranked.slice(0, 5);
  const summary = useMemo(() => createProbabilityInterpreter(ranked).summary(), [ranked]);

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-9">
      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <section className="panel">
          <p className="eyebrow">Input imagery</p>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)] mt-1">Scene previews</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Preview sensor="s1" url={previews.s1} />
              <p className="mt-2 text-xs text-[var(--muted)]">Sentinel-1 · VV/VH SAR intensity</p>
            </div>
            <div>
              <Preview sensor="s2" url={previews.s2} />
              <p className="mt-2 text-xs text-[var(--muted)]">Sentinel-2 · Optical RGB</p>
            </div>
          </div>
        </section>
        <section className="rounded-2xl border border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.07)] p-6 backdrop-blur-xl shadow-[0_0_30px_rgba(245,158,11,0.08)]">
          <p className="eyebrow !text-[var(--amber)]">Dominant land cover</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">{ranked[0].label}</h2>
          <div className="mt-7 rounded-xl border border-[rgba(245,158,11,0.25)] bg-[rgba(13,21,32,0.65)] p-4 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--amber)]">Confidence</p>
            <b className="mt-1 block text-4xl text-[var(--cyan)]">{formatPercent(ranked[0].probability)}</b>
          </div>
          <p className="mt-5 text-sm leading-6 text-[var(--muted)]">{summary.text}</p>
        </section>
      </div>

      <section className="panel mt-6">
        <div className="mb-5 flex justify-between items-center">
          <div>
            <p className="eyebrow">Classification profile</p>
            <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)] mt-1">Top predictions</h2>
          </div>
          <span className="rounded-full border border-[var(--line)] bg-[var(--cyan-dim)] px-3 py-1 text-xs font-semibold text-[var(--cyan)]">
            {ranked.length} classes
          </span>
        </div>
        <div className="space-y-3">
          {items.map((item, i) => (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              key={item.label}
              className="rounded-xl border border-[rgba(74,144,226,0.1)] bg-[var(--surface-2)] p-4 transition hover:border-[var(--border)]"
            >
              <div className="mb-2 flex justify-between gap-3 text-sm">
                <span className="font-medium text-[var(--ink)] flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--cyan-dim)] text-[10px] font-bold text-[var(--cyan)]">
                    {i + 1}
                  </span>
                  {item.label}
                </span>
                <b className="text-[var(--cyan)]">{formatPercent(item.probability)}</b>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(74,144,226,0.15)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.probability * 100}%` }}
                  transition={{ duration: 0.7 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#14b8a6]"
                />
              </div>
            </motion.div>
          ))}
        </div>
        <button
          onClick={() => setAll(!all)}
          className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--cyan)] hover:underline"
        >
          {all ? (
            <>
              Show fewer <ChevronUp size={16} />
            </>
          ) : (
            <>
              View all 19 classes <ChevronDown size={16} />
            </>
          )}
        </button>
      </section>
    </motion.section>
  );
}

interface PlaceholderProps {
  page: string;
  observations: Observation[];
}

function Placeholder({ page, observations }: PlaceholderProps) {
  if (page === "change") {
    return <AutoTemporalWorkbench observations={observations} />;
  }
  return (
    <section className="panel max-w-3xl">
      <p className="eyebrow">SATQuery workspace</p>
      <h2 className="mt-1 text-3xl font-semibold text-[var(--ink)]">{links.find((x) => x[0] === page)?.[1]}</h2>
      <p className="mt-3 max-w-xl leading-7 text-[var(--muted)]">
        This is a polished MVP placeholder. Analysis history, saved analyses, and settings will be connected to persistent workspace data in a later release.
      </p>
    </section>
  );
}

interface AppState {
  s1: File | null;
  s2: File | null;
  p1: string;
  p2: string;
  wait: { s1: boolean; s2: boolean };
  error: string;
  loading: boolean;
  probabilities: Probabilities | null;
  observations: Observation[];
}

export default function App() {
  const [page, setPage] = useState<string>("analyze");
  const [menu, setMenu] = useState<boolean>(false);
  const [theme, setTheme] = useState<string>(
    () => localStorage.getItem("satquery-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
  const [data, setData] = useState<AppState>({
    s1: null,
    s2: null,
    p1: "",
    p2: "",
    wait: { s1: false, s2: false },
    error: "",
    loading: false,
    probabilities: null,
    observations: [],
  });

  useEffect(() => localStorage.setItem("satquery-theme", theme), [theme]);

  const ranked = useMemo(
    () => (data.probabilities ? rankProbabilities(data.probabilities) : []),
    [data.probabilities]
  );

  const select = async (sensor: "s1" | "s2", file: File | null, error: string = "") => {
    if (!file) return setData((d) => ({ ...d, [sensor]: null, error }));
    const key = sensor === "s1" ? "p1" : "p2";
    if (data[key]) URL.revokeObjectURL(data[key]);
    setData((d) => {
      const nextObservations = upsertObservation(d.observations, sensor, file);
      return {
        ...d,
        [sensor]: file,
        [key]: "",
        wait: { ...d.wait, [sensor]: true },
        error: "",
        probabilities: null,
        observations: nextObservations,
      };
    });
    try {
      const preview = await createPreview(file, sensor);
      setData((d) => {
        const nextObservations = upsertObservation(d.observations, sensor, file, preview);
        return { ...d, [key]: preview, observations: nextObservations };
      });
    } catch (e: any) {
      setData((d) => ({ ...d, error: e.message }));
    } finally {
      setData((d) => ({ ...d, wait: { ...d.wait, [sensor]: false } }));
    }
  };

  const remove = (sensor: "s1" | "s2") => {
    const key = sensor === "s1" ? "p1" : "p2";
    if (data[key]) URL.revokeObjectURL(data[key]);
    setData((d) => ({ ...d, [sensor]: null, [key]: "", probabilities: null, error: "" }));
  };

  const analyze = async () => {
    if (!data.s1 || !data.s2) {
      return setData((d) => ({ ...d, error: "Select valid Sentinel-1 and Sentinel-2 TIFF files to analyze." }));
    }
    setData((d) => ({ ...d, loading: true, error: "" }));
    try {
      const probabilities = await predictScene(data.s1, data.s2);
      setData((d) => {
        if (!data.s1 || !data.s2) return d;
        const nextObservations = attachProbabilities(d.observations, data.s1, data.s2, probabilities);
        return { ...d, probabilities, observations: nextObservations };
      });
    } catch (e: any) {
      setData((d) => ({ ...d, error: e.message }));
    } finally {
      setData((d) => ({ ...d, loading: false }));
    }
  };

  return (
    <div className={`theme-${theme} min-h-screen bg-[var(--canvas)] text-[var(--ink)] relative`}>
      <BackgroundVisual />
      <Sidebar page={page} setPage={setPage} open={menu} close={() => setMenu(false)} />
      <div className="lg:pl-[268px] relative z-10">
        <Topbar page={page} theme={theme} setTheme={setTheme} openMenu={() => setMenu(true)} />
        <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
          {page !== "analyze" ? (
            <Placeholder page={page} observations={data.observations} />
          ) : (
            <>
              <section className="grid gap-7 xl:grid-cols-[1fr_280px]">
                <div>
                  <p className="eyebrow">SENTINEL-1 + SENTINEL-2</p>
                  <h2 className="hero-title mt-2 text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
                    Understand your satellite imagery.
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
                    Combine Sentinel-1 radar and Sentinel-2 optical observations for a grounded BigEarthNet v2 land-cover assessment.
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 backdrop-blur-xl text-sm leading-5 text-[var(--muted)]">
                  <b className="text-[var(--ink)]">Analysis input</b>
                  <p className="mt-2">Actual TIFF pixels are rendered as previews. Original files remain the inputs to inference.</p>
                </div>
              </section>

              <section className="mt-8 grid gap-5 xl:grid-cols-2">
                <Upload
                  sensor="s1"
                  file={data.s1}
                  image={data.p1}
                  pending={data.wait.s1}
                  setFile={(f, e) => select("s1", f, e)}
                  remove={() => remove("s1")}
                />
                <Upload
                  sensor="s2"
                  file={data.s2}
                  image={data.p2}
                  pending={data.wait.s2}
                  setFile={(f, e) => select("s2", f, e)}
                  remove={() => remove("s2")}
                />
              </section>

              <div className="mt-5 flex flex-col gap-3 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                {data.error ? (
                  <p role="alert" className="text-sm text-red-400 font-medium">
                    {data.error}
                  </p>
                ) : (
                  <p className="text-sm text-[var(--muted)]">Drop, validate, preview, then analyze your imagery pair.</p>
                )}
                <button
                  disabled={data.loading || data.wait.s1 || data.wait.s2}
                  onClick={analyze}
                  className="btn-glow-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {data.loading ? (
                    <>
                      <LoaderCircle className="animate-spin" size={18} />
                      Analyzing...
                    </>
                  ) : (
                    <>Analyze land cover →</>
                  )}
                </button>
              </div>

              {ranked.length > 0 && <Results ranked={ranked} previews={{ s1: data.p1, s2: data.p2 }} />}
              {data.s2 && <GroundedQuery ranked={ranked} s2File={data.s2} observations={data.observations} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
