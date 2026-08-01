import { randomUUID } from "crypto";
import { getDb } from "./db";

export interface CalendarFeedRecord {
  id: string;
  name: string;
  icsUrl: string;
  lastSync: string | null;
  createdAt: string;
}

interface CalendarFeedRow {
  id: string;
  name: string;
  ics_url: string;
  last_sync: string | null;
  created_at: string;
}

function rowToFeed(row: CalendarFeedRow): CalendarFeedRecord {
  return {
    id: row.id,
    name: row.name,
    icsUrl: row.ics_url,
    lastSync: row.last_sync,
    createdAt: row.created_at,
  };
}

export function listCalendarFeeds(): CalendarFeedRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM calendar_feeds ORDER BY created_at ASC")
    .all() as CalendarFeedRow[];
  return rows.map(rowToFeed);
}

export function getCalendarFeed(id: string): CalendarFeedRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM calendar_feeds WHERE id = ?")
    .get(id) as CalendarFeedRow | undefined;
  return row ? rowToFeed(row) : null;
}

export function createCalendarFeed(
  name: string,
  icsUrl: string
): CalendarFeedRecord {
  const db = getDb();
  const id = randomUUID();
  db.prepare(
    "INSERT INTO calendar_feeds (id, name, ics_url) VALUES (?, ?, ?)"
  ).run(id, name, icsUrl);
  return getCalendarFeed(id)!;
}

export function deleteCalendarFeed(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM calendar_feeds WHERE id = ?").run(id);
  return result.changes > 0;
}

export function markCalendarFeedSynced(id: string): void {
  const db = getDb();
  db.prepare(
    "UPDATE calendar_feeds SET last_sync = datetime('now') WHERE id = ?"
  ).run(id);
}
