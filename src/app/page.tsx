"use client";

import { useEffect, useState } from "react";
import type { EventRecord } from "@/lib/events";
import type { CalendarFeedRecord } from "@/lib/calendarFeeds";
import EventList from "@/components/EventList";
import AddEventForm, { NewEventInput } from "@/components/AddEventForm";
import FeedsPanel from "@/components/FeedsPanel";

export default function Home() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [feeds, setFeeds] = useState<CalendarFeedRecord[]>([]);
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load on mount
    Promise.all([loadEvents(), loadFeeds()]).finally(() => setLoading(false));
  }, []);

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
            <EventList events={events} onDelete={handleDeleteEvent} />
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
            <p className="empty-state">
              Coming soon — connect a local events provider to surface
              nearby happenings here.
            </p>
          </section>
        </aside>
      </main>
    </div>
  );
}
