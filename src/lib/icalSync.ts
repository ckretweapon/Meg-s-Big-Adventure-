import * as ical from "node-ical";
import {
  deleteEventsForFeedNotIn,
  upsertIcalEvent,
} from "./events";
import { markCalendarFeedSynced } from "./calendarFeeds";

const RECURRENCE_WINDOW_PAST_DAYS = 30;
const RECURRENCE_WINDOW_FUTURE_DAYS = 180;

function valueOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "val" in value) {
    return String((value as { val: unknown }).val);
  }
  return String(value ?? "");
}

export async function syncCalendarFeed(
  feedId: string,
  icsUrl: string
): Promise<{ imported: number }> {
  const data = await ical.async.fromURL(icsUrl);
  const externalIds: string[] = [];
  let imported = 0;

  const now = new Date();
  const windowStart = new Date(
    now.getTime() - RECURRENCE_WINDOW_PAST_DAYS * 24 * 60 * 60 * 1000
  );
  const windowEnd = new Date(
    now.getTime() + RECURRENCE_WINDOW_FUTURE_DAYS * 24 * 60 * 60 * 1000
  );

  for (const component of Object.values(data)) {
    if (!component || component.type !== "VEVENT") continue;
    const event = component;
    const title = valueOf(event.summary) || "(untitled event)";
    const description = event.description ? valueOf(event.description) : null;
    const location = event.location ? valueOf(event.location) : null;

    if (event.rrule) {
      const durationMs =
        event.end && event.start
          ? event.end.getTime() - event.start.getTime()
          : 0;
      const occurrences = event.rrule.between(windowStart, windowEnd, true);
      for (const occStart of occurrences) {
        const externalId = `${event.uid}::${occStart.toISOString()}`;
        const occEnd = durationMs
          ? new Date(occStart.getTime() + durationMs)
          : null;
        externalIds.push(externalId);
        upsertIcalEvent({
          externalId,
          calendarFeedId: feedId,
          title,
          description,
          location,
          startTime: occStart.toISOString(),
          endTime: occEnd ? occEnd.toISOString() : null,
        });
        imported++;
      }
      continue;
    }

    if (!event.start) continue;
    const externalId = event.uid;
    externalIds.push(externalId);
    upsertIcalEvent({
      externalId,
      calendarFeedId: feedId,
      title,
      description,
      location,
      startTime: event.start.toISOString(),
      endTime: event.end ? event.end.toISOString() : null,
    });
    imported++;
  }

  deleteEventsForFeedNotIn(feedId, externalIds);
  markCalendarFeedSynced(feedId);

  return { imported };
}
