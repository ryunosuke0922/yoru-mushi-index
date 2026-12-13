import { DEFAULT_AREA_ID } from "./constants";
import { todayKey } from "./format";

const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;

export function forecastSearchParams(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? todayKey();

  return {
    areaId: url.searchParams.get("areaId") ?? DEFAULT_AREA_ID,
    date: isDateKey(date) ? date : null,
  };
}

function isDateKey(value: string) {
  if (!dateKeyPattern.test(value)) {
    return false;
  }

  // Date rolls 2026-02-30 over to 2026-03-02, so require the round trip to match.
  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
