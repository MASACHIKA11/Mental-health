import { Probabilities } from "./api";

export interface Observation {
  key: string;
  date: string | null;
  timestamp: string | null;
  s1: File | null;
  s2: File | null;
  s1Preview?: string;
  s2Preview?: string;
  probabilities?: Probabilities | null;
}

const DATE_PATTERN = /((?:19|20)\d{2})(\d{2})(\d{2})(?:T|[_-]?)(\d{2})(\d{2})(\d{2})?/;

export function parseAcquisition(file: File | null) {
  const match = file?.name?.match(DATE_PATTERN);
  if (!match) return { date: null, timestamp: null, key: file?.name ?? "unknown" };
  const [, year, month, day, hour = "00", minute = "00", second = "00"] = match;
  const date = `${year}${month}${day}`;
  return { date, timestamp: `${date}T${hour}${minute}${second}`, key: date };
}

function fileIdentity(file: File | null): string {
  return file ? `${file.name}|${file.size}|${file.lastModified}` : "";
}

export function upsertObservation(
  observations: Observation[],
  sensor: "s1" | "s2",
  file: File | null,
  preview: string = ""
): Observation[] {
  if (!file) return observations;
  const acquisition = parseAcquisition(file);
  const identity = fileIdentity(file);
  const index = observations.findIndex((observation) => {
    if (observation[sensor] && fileIdentity(observation[sensor]) === identity) return true;
    return !observation[sensor] && observation.date && acquisition.date && observation.date === acquisition.date;
  });
  const current: Observation =
    index >= 0
      ? observations[index]
      : {
          key: `${acquisition.key}|${identity}`,
          date: acquisition.date,
          timestamp: acquisition.timestamp,
          s1: null,
          s2: null,
          s1Preview: "",
          s2Preview: "",
          probabilities: null,
        };
  const next: Observation = {
    ...current,
    date: current.date || acquisition.date,
    timestamp: current.timestamp || acquisition.timestamp,
    [sensor]: file,
    [`${sensor}Preview`]: preview || current[`${sensor}Preview` as keyof Observation],
  };
  const result = index >= 0 ? observations.map((item, itemIndex) => (itemIndex === index ? next : item)) : [...observations, next];
  return result.sort((left, right) => (left.timestamp || left.key).localeCompare(right.timestamp || right.key));
}

export function attachProbabilities(
  observations: Observation[],
  s1File: File,
  s2File: File,
  probabilities: Probabilities
): Observation[] {
  return observations.map((observation) =>
    observation.s1 === s1File && observation.s2 === s2File
      ? { ...observation, probabilities }
      : observation
  );
}

export function completeObservations(observations: Observation[]): Observation[] {
  return observations.filter((observation) => Boolean(observation.s1 && observation.s2));
}

export function selectEarliestLatest(observations: Observation[]): { before: Observation; after: Observation } | null {
  const complete = completeObservations(observations);
  return complete.length ? { before: complete[0], after: complete[complete.length - 1] } : null;
}

export function observationLabel(observation: Observation | undefined | null): string {
  if (!observation?.date) return "Undated observation";
  const date = observation.date;
  return `${date.slice(6, 8)} ${new Date(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T00:00:00`).toLocaleString("en", { month: "short" })} ${date.slice(0, 4)}`;
}

export function resolveLocation(observation: Observation | undefined | null): string | null {
  const names = [observation?.s1?.name, observation?.s2?.name].filter(Boolean) as string[];
  for (const name of names) {
    const s2Tile = name.match(/_T([0-9]{2}[A-Z]{3})(?:_|\.)/i);
    if (s2Tile) return s2Tile[1].toUpperCase();
    const s1Tile = name.match(/_(\d{2}[A-Z]{3})_\d+_\d+(?:_|\.)/i);
    if (s1Tile) return s1Tile[1].toUpperCase();
  }
  return null;
}

export function locationsMatch(before: Observation | undefined | null, after: Observation | undefined | null): boolean {
  const beforeLocation = resolveLocation(before);
  const afterLocation = resolveLocation(after);
  return Boolean(beforeLocation && afterLocation && beforeLocation === afterLocation);
}
