"use client";

import { useEffect, useMemo, useState } from "react";
import type { EventRecord } from "@/lib/events";
import type { CalendarFeedRecord } from "@/lib/calendarFeeds";
import type { LocalHappening } from "@/lib/ticketmaster";
import EventList, { DisplayEvent } from "@/components/EventList";
import AddEventForm, { NewEventInput } from "@/components/AddEventForm";
import FeedsPanel from "@/components/FeedsPanel";
import LocalEventsPanel from "@/components/LocalEventsPanel";

function toDisplayEvent(happening: LocalHappening): DisplayEvent {
  return {
    id: `local-${happening.externalId}`,
    title: happening.title,
    description: happening.description,
    location: happening.location,
    startTime: happening.startTime,
    endTime: null,
    source: "local",
    externalId: happening.externalId,
    calendarFeedId: null,
    createdAt: happening.startTime,
    updatedAt: happening.startTime,
    url: happening.url,
  };
}

export default function Home() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [feeds, setFeeds] = useState<CalendarFeedRecord[]>([]);
  const [localEvents, setLocalEvents] = useState<DisplayEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  async function loadEvents() {
    const res = await fetch("/api/events");
    const data = await res.json();
    setEvents(data.events ?? []);
  }

  async function loadFeeds() {
    const res = await fetch("/api/feeds");
    const data = await res.json();
    setFeeds(data.feeds ?? []);
  }

  async function loadLocalEvents() {
    const res = await fetch("/api/local-events");
    const data = await res.json();
    setLocalEvents((data.events ?? []).map(toDisplayEvent));
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load on mount
    Promise.all([loadEvents(), loadFeeds(), loadLocalEvents()]).finally(() =>
      setLoading(false)
    );
  }, []);

  const displayEvents = useMemo(() => {
    return [...events, ...localEvents].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }, [events, localEvents]);

  async function handleAddEvent(input: NewEventInput) {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Failed to add event.");
    }
    await loadEvents();
  }

  async function handleDeleteEvent(id: string) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    await fetch(`/api/events/${id}`, { method: "DELETE" });
  }

  async function handleAddFeed(name: string, icsUrl: string) {
    const res = await fetch("/api/feeds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, icsUrl }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Failed to add calendar.");
    }
    await Promise.all([loadFeeds(), loadEvents()]);
  }

  async function handleDeleteFeed(id: string) {
    setFeeds((prev) => prev.filter((f) => f.id !== id));
    await fetch(`/api/feeds/${id}`, { method: "DELETE" });
    await loadEvents();
  }

  async function handleSyncFeed(id: string) {
    setSyncMessage("Syncing…");
    const res = await fetch(`/api/feeds/${id}/sync`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setSyncMessage(`Imported ${data.imported} events.`);
    } else {
      setSyncMessage(data.error ?? "Sync failed.");
    }
    await Promise.all([loadFeeds(), loadEvents()]);
    setTimeout(() => setSyncMessage(null), 4000);
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Meg&rsquo;s Concierge</h1>
        <p className="page-subtitle">All your events, in one place.</p>
      </header>

      <main className="layout">
        <section className="card card-main">
          <h2>Upcoming</h2>
          {loading ? (
            <p className="empty-state">Loading…</p>
          ) : (
            <EventList events={displayEvents} onDelete={handleDeleteEvent} />
          )}
        </section>

        <aside className="sidebar">
          <section className="card">
            <h2>Add an event</h2>
            <AddEventForm onSubmit={handleAddEvent} />
          </section>

          <section className="card">
            <h2>Calendars</h2>
            {syncMessage && <p className="sync-message">{syncMessage}</p>}
            <FeedsPanel
              feeds={feeds}
              onAdd={handleAddFeed}
              onDelete={handleDeleteFeed}
              onSync={handleSyncFeed}
            />
          </section>

          <section className="card">
            <h2>Local happenings</h2>
            <LocalEventsPanel onSaved={loadLocalEvents} />
          </section>
        </aside>
      </main>
    </div>
  );
}
