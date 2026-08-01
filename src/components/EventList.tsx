"use client";

import type { EventRecord } from "@/lib/events";

export type DisplayEvent = EventRecord & { url?: string | null };

const SOURCE_LABELS: Record<string, string> = {
  manual: "Manual",
  ical: "Calendar",
  local: "Local",
};

function formatDateHeading(date: Date): string {
  const today = new Date();
  const isSameDay =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();
  if (isSameDay) return "Today";

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const isTomorrow =
    date.getFullYear() === tomorrow.getFullYear() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getDate() === tomorrow.getDate();
  if (isTomorrow) return "Tomorrow";

  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function EventList({
  events,
  onDelete,
}: {
  events: DisplayEvent[];
  onDelete: (id: string) => void;
}) {
  if (events.length === 0) {
    return <p className="empty-state">No events yet. Add one below.</p>;
  }

  const groups = new Map<string, DisplayEvent[]>();
  for (const event of events) {
    const heading = formatDateHeading(new Date(event.startTime));
    if (!groups.has(heading)) groups.set(heading, []);
    groups.get(heading)!.push(event);
  }

  return (
    <div className="event-groups">
      {Array.from(groups.entries()).map(([heading, groupEvents]) => (
        <section key={heading} className="event-group">
          <h3 className="event-group-heading">{heading}</h3>
          <ul className="event-list">
            {groupEvents.map((event) => (
              <li key={event.id} className="event-item">
                <div className="event-item-time">
                  {formatTime(event.startTime)}
                </div>
                <div className="event-item-body">
                  <div className="event-item-title-row">
                    <span className="event-item-title">{event.title}</span>
                    <span className={`badge badge-${event.source}`}>
                      {SOURCE_LABELS[event.source] ?? event.source}
                    </span>
                  </div>
                  {event.location && (
                    <div className="event-item-meta">{event.location}</div>
                  )}
                  {event.description && (
                    <div className="event-item-meta">{event.description}</div>
                  )}
                  {event.url && (
                    <a
                      className="event-item-link"
                      href={event.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View details
                    </a>
                  )}
                </div>
                {event.source === "manual" && (
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Delete ${event.title}`}
                    onClick={() => onDelete(event.id)}
                  >
                    ×
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
