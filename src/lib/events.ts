import { randomUUID } from "crypto";
import { getDb } from "./db";

export type EventSource = "manual" | "ical" | "local";

export interface EventRecord {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startTime: string;
  endTime: string | null;
  source: EventSource;
  externalId: string | null;
  calendarFeedId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface EventRow {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string | null;
  source: EventSource;
  external_id: string | null;
  calendar_feed_id: string | null;
  created_at: string;
  updated_at: string;
}

function rowToEvent(row: EventRow): EventRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    startTime: row.start_time,
    endTime: row.end_time,
    source: row.source,
    externalId: row.external_id,
    calendarFeedId: row.calendar_feed_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listEvents(): EventRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM events ORDER BY start_time ASC")
    .all() as EventRow[];
  return rows.map(rowToEvent);
}

export interface CreateEventInput {
  title: string;
  description?: string | null;
  location?: string | null;
  startTime: string;
  endTime?: string | null;
}

export function createManualEvent(input: CreateEventInput): EventRecord {
  const db = getDb();
  const id = randomUUID();
  db.prepare(
    `INSERT INTO events (id, title, description, location, start_time, end_time, source)
     VALUES (?, ?, ?, ?, ?, ?, 'manual')`
  ).run(
    id,
    input.title,
    input.description ?? null,
    input.location ?? null,
    input.startTime,
    input.endTime ?? null
  );
  return getEvent(id)!;
}

export function updateManualEvent(
  id: string,
  input: Partial<CreateEventInput>
): EventRecord | null {
  const db = getDb();
  const existing = getEvent(id);
  if (!existing || existing.source !== "manual") return null;

  db.prepare(
    `UPDATE events SET
       title = ?, description = ?, location = ?, start_time = ?, end_time = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    input.title ?? existing.title,
    input.description !== undefined ? input.description : existing.description,
    input.location !== undefined ? input.location : existing.location,
    input.startTime ?? existing.startTime,
    input.endTime !== undefined ? input.endTime : existing.endTime,
    id
  );
  return getEvent(id);
}

export function getEvent(id: string): EventRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM events WHERE id = ?").get(id) as
    | EventRow
    | undefined;
  return row ? rowToEvent(row) : null;
}

export function deleteEvent(id: string): boolean {
  const db = getDb();
  const existing = getEvent(id);
  if (!existing || existing.source !== "manual") return false;
  const result = db.prepare("DELETE FROM events WHERE id = ?").run(id);
  return result.changes > 0;
}

export interface UpsertIcalEventInput {
  externalId: string;
  calendarFeedId: string;
  title: string;
  description?: string | null;
  location?: string | null;
  startTime: string;
  endTime?: string | null;
}

export function upsertIcalEvent(input: UpsertIcalEventInput): void {
  const db = getDb();
  const existing = db
    .prepare(
      "SELECT id FROM events WHERE calendar_feed_id = ? AND external_id = ?"
    )
    .get(input.calendarFeedId, input.externalId) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE events SET title = ?, description = ?, location = ?, start_time = ?, end_time = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      input.title,
      input.description ?? null,
      input.location ?? null,
      input.startTime,
      input.endTime ?? null,
      existing.id
    );
  } else {
    db.prepare(
      `INSERT INTO events (id, title, description, location, start_time, end_time, source, external_id, calendar_feed_id)
       VALUES (?, ?, ?, ?, ?, ?, 'ical', ?, ?)`
    ).run(
      randomUUID(),
      input.title,
      input.description ?? null,
      input.location ?? null,
      input.startTime,
      input.endTime ?? null,
      input.externalId,
      input.calendarFeedId
    );
  }
}

export function deleteEventsForFeedNotIn(
  calendarFeedId: string,
  externalIdsToKeep: string[]
): void {
  const db = getDb();
  if (externalIdsToKeep.length === 0) {
    db.prepare("DELETE FROM events WHERE calendar_feed_id = ?").run(
      calendarFeedId
    );
    return;
  }
  const placeholders = externalIdsToKeep.map(() => "?").join(",");
  db.prepare(
    `DELETE FROM events WHERE calendar_feed_id = ? AND external_id NOT IN (${placeholders})`
  ).run(calendarFeedId, ...externalIdsToKeep);
}
