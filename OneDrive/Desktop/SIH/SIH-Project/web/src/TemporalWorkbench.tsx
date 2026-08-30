import React, { useState } from "react";
import { compareScenes, ChangeDetectionResponse } from "./api";
import { locationsMatch, observationLabel, resolveLocation, selectEarliestLatest, Observation } from "./observations";

const questions = [
  "What changed?",
  "What changed over time?",
  "Did forest decrease?",
  "Did agriculture increase?",
  "Has vegetation increased?",
  "Compare the earliest and latest images.",
  "Summarize the changes.",
];
const manualKeys = ["before_s1", "before_s2", "after_s1", "after_s2"] as const;

interface ObservationCardProps {
  item: Observation;
  index: number;
}

function ObservationCard({ item, index }: ObservationCardProps) {
  return (
    <article className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-4 backdrop-blur-md">
      <div className="flex justify-between items-center">
        <b className="text-sm text-[var(--ink)] font-semibold">
          {index + 1}. {observationLabel(item)}
        </b>
        <span className="rounded-full border border-[var(--line)] bg-[var(--cyan-dim)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--cyan)]">
          {item.probabilities ? "Analysis ✓" : "Analysis pending"}
        </span>
      </div>
      <div className="mt-2 flex gap-4 text-xs text-[var(--muted)]">
        <span>S1 {item.s1 ? "✓" : "pending"}</span>
        <span>S2 {item.s2 ? "✓" : "pending"}</span>
        <span className="text-[var(--text-dim)]">{resolveLocation(item) || "Location unknown"}</span>
      </div>
    </article>
  );
}

interface ComparisonResultProps {
  result: ChangeDetectionResponse;
  labels: [string, string];
}

function ComparisonResult({ result, labels }: ComparisonResultProps) {
  const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
  return (
    <>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--line)] overflow-hidden">
          <img className="aspect-[16/10] w-full object-cover" src={result.before_s2_preview} alt="Before Sentinel-2 RGB preview" />
        </div>
        <div className="rounded-xl border border-[var(--line)] overflow-hidden">
          <img className="aspect-[16/10] w-full object-cover" src={result.after_s2_preview} alt="After Sentinel-2 RGB preview" />
        </div>
      </div>
      <div className="panel mt-6">
        <p className="eyebrow">
          {labels[0]} → {labels[1]}
        </p>
        <p className="mt-2 text-base leading-7 text-[var(--ink)]">{result.summary}</p>
        <p className="mt-4 text-sm text-[var(--ink)] flex flex-wrap gap-3">
          <span>
            S1 change score: <b className="text-[var(--amber)]">{percent(result.s1_sar_change_score)}</b>
          </span>
          <span>
            S2 change score: <b className="text-[var(--cyan)]">{percent(result.s2_visual_change_score)}</b>
          </span>
        </p>
        <p className="mt-4 text-xs text-[var(--muted)]">{result.limitations}</p>
      </div>
    </>
  );
}

interface TemporalWorkbenchProps {
  observations?: Observation[];
}

export default function TemporalWorkbench({ observations = [] }: TemporalWorkbenchProps) {
  const complete = observations.filter((item) => item.s1 && item.s2);
  const automatic = selectEarliestLatest(observations);
  const [beforeKey, setBeforeKey] = useState<string>(automatic?.before.key || "");
  const [afterKey, setAfterKey] = useState<string>(automatic?.after.key || "");
  const [manual, setManual] = useState<{ [key: string]: File }>({});
  const [result, setResult] = useState<{ payload: ChangeDetectionResponse; labels: [string, string] } | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const before = complete.find((item) => item.key === beforeKey) || automatic?.before;
  const after = complete.find((item) => item.key === afterKey) || automatic?.after;

  const run = async (files: { [name: string]: File }, labels: [string, string]) => {
    setLoading(true);
    setError("");
    try {
      setResult({ payload: await compareScenes(files), labels });
    } catch (exception: any) {
      setError(exception.message);
    } finally {
      setLoading(false);
    }
  };

  const validateTracked = () => {
    const match = locationsMatch(before, after);
    if (!match) {
      setError(
        `Different locations detected. Temporal change analysis requires the same geographic tile. Before location: ${
          resolveLocation(before) || "unknown"
        }. After location: ${resolveLocation(after) || "unknown"}.`
      );
      return false;
    }
    return true;
  };

  const compareTracked = () => {
    if (!before || !after || !before.s1 || !before.s2 || !after.s1 || !after.s2 || !validateTracked()) return;
    return run({ before_s1: before.s1, before_s2: before.s2, after_s1: after.s1, after_s2: after.s2 }, [
      observationLabel(before),
      observationLabel(after),
    ]);
  };

  const compareManual = () => {
    if (manualKeys.some((key) => !manual[key])) return setError("Select all four before/after TIFF files.");
    return run(manual, ["Manual before", "Manual after"]);
  };

  const field = (name: (typeof manualKeys)[number]) => (
    <input
      className="mt-1.5 block w-full text-xs text-[var(--muted)] file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[var(--cyan-dim)] file:text-[var(--cyan)] hover:file:bg-[rgba(56,189,248,0.2)] cursor-pointer"
      type="file"
      accept=".tif,.tiff"
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) setManual((files) => ({ ...files, [name]: file }));
      }}
    />
  );

  return (
    <section>
      <p className="eyebrow">Temporal comparison</p>
      <h2 className="mt-2 text-3xl font-semibold text-[var(--ink)] tracking-tight">Changes over time</h2>
      {complete.length === 0 && (
        <p className="panel mt-6 text-sm text-[var(--muted)]">Upload a complete S1 + S2 observation in Analyze imagery to begin.</p>
      )}
      {complete.length === 1 && (
        <p className="panel mt-6 text-sm text-[var(--muted)]">Add another observation from a different date to analyze changes over time.</p>
      )}
      {complete.length > 0 && (
        <>
          <h3 className="mt-7 text-sm font-semibold text-[var(--ink)]">Tracked observations</h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {complete.map((item, index) => (
              <ObservationCard key={item.key} item={item} index={index} />
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <label className="text-xs text-[var(--muted)]">
              Before
              <select
                value={beforeKey}
                onChange={(event) => setBeforeKey(event.target.value)}
                className="mt-1 block rounded-lg border border-[var(--line)] bg-[var(--surface-2)] p-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--cyan)]"
              >
                {complete.map((item) => (
                  <option key={item.key} value={item.key}>
                    {observationLabel(item)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[var(--muted)]">
              After
              <select
                value={afterKey}
                onChange={(event) => setAfterKey(event.target.value)}
                className="mt-1 block rounded-lg border border-[var(--line)] bg-[var(--surface-2)] p-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--cyan)]"
              >
                {complete.map((item) => (
                  <option key={item.key} value={item.key}>
                    {observationLabel(item)}
                  </option>
                ))}
              </select>
            </label>
            <button
              disabled={loading}
              onClick={compareTracked}
              className="btn-glow-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Comparing..." : "Compare changes"}
            </button>
          </div>
        </>
      )}
      {complete.length >= 2 && (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {questions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={compareTracked}
                className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--cyan)] hover:bg-[var(--cyan-dim)] hover:text-[var(--cyan)]"
              >
                {question}
              </button>
            ))}
          </div>
          <h3 className="mt-8 text-sm font-semibold text-[var(--ink)]">Consecutive comparisons</h3>
          <div className="mt-3 space-y-2">
            {complete.slice(0, -1).map((item, index) => {
              const next = complete[index + 1];
              const sameLocation = locationsMatch(item, next);
              return (
                <div key={`${item.key}-${next.key}`} className="flex justify-between items-center border-b border-[var(--line)] py-2.5 text-sm">
                  <span className="text-[var(--ink)]">
                    {observationLabel(item)} → {observationLabel(next)}
                  </span>
                  {sameLocation ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.s1 || !item.s2 || !next.s1 || !next.s2) return;
                        setBeforeKey(item.key);
                        setAfterKey(next.key);
                        run({ before_s1: item.s1, before_s2: item.s2, after_s1: next.s1, after_s2: next.s2 }, [
                          observationLabel(item),
                          observationLabel(next),
                        ]);
                      }}
                      className="text-xs font-semibold text-[var(--cyan)] hover:underline"
                    >
                      View changes
                    </button>
                  ) : (
                    <span className="text-xs text-red-400">Different location — cannot compare</span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}
      <details className="mt-8 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 backdrop-blur-xl">
        <summary className="cursor-pointer text-sm font-semibold text-[var(--cyan)] hover:text-[var(--cyan-glow)]">
          Manual comparison fallback
        </summary>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3.5">
            <b className="text-sm text-[var(--ink)]">Before</b>
            <label className="mt-3 block text-xs text-[var(--muted)]">
              Sentinel-1 SAR{field("before_s1")}
            </label>
            <label className="mt-3 block text-xs text-[var(--muted)]">
              Sentinel-2 optical{field("before_s2")}
            </label>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3.5">
            <b className="text-sm text-[var(--ink)]">After</b>
            <label className="mt-3 block text-xs text-[var(--muted)]">
              Sentinel-1 SAR{field("after_s1")}
            </label>
            <label className="mt-3 block text-xs text-[var(--muted)]">
              Sentinel-2 optical{field("after_s2")}
            </label>
          </div>
        </div>
        <button
          disabled={loading}
          onClick={compareManual}
          className="btn-glow-primary mt-5 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Compare manual observations
        </button>
      </details>
      {result && <ComparisonResult result={result.payload} labels={result.labels} />}
    </section>
  );
}
