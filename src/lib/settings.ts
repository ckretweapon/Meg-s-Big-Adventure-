import { getDb } from "./db";

export function getSetting(key: string): string | null {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM app_settings WHERE key = ?")
    .get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO app_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, value);
}

export interface LocalEventsSettings {
  postalCode: string;
  radiusMiles: number;
}

const POSTAL_CODE_KEY = "localEvents.postalCode";
const RADIUS_KEY = "localEvents.radiusMiles";

export function getLocalEventsSettings(): LocalEventsSettings | null {
  const postalCode = getSetting(POSTAL_CODE_KEY);
  if (!postalCode) return null;
  const radiusRaw = getSetting(RADIUS_KEY);
  const radiusMiles = radiusRaw ? Number(radiusRaw) : 25;
  return { postalCode, radiusMiles: Number.isFinite(radiusMiles) ? radiusMiles : 25 };
}

export function setLocalEventsSettings(settings: LocalEventsSettings): void {
  setSetting(POSTAL_CODE_KEY, settings.postalCode);
  setSetting(RADIUS_KEY, String(settings.radiusMiles));
}
