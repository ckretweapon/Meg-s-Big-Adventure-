"use client";

import { useState } from "react";
import type { CalendarFeedRecord } from "@/lib/calendarFeeds";

export default function FeedsPanel({
  feeds,
  onAdd,
  onDelete,
  onSync,
}: {
  feeds: CalendarFeedRecord[];
  onAdd: (name: string, icsUrl: string) => Promise<void>;
  onDelete: (id: string) => void;
  onSync: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [icsUrl, setIcsUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !icsUrl.trim()) {
      setError("Name and calendar URL are required.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAdd(name.trim(), icsUrl.trim());
      setName("");
      setIcsUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add feed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {feeds.length > 0 && (
        <ul className="feed-list">
          {feeds.map((feed) => (
            <li key={feed.id} className="feed-item">
              <div className="feed-item-main">
                <span className="feed-item-name">{feed.name}</span>
                <span className="feed-item-meta">
                  {feed.lastSync
                    ? `Synced ${new Date(feed.lastSync).toLocaleString()}`
                    : "Not synced yet"}
                </span>
              </div>
              <div className="feed-item-actions">
                <button
                  type="button"
                  className="button-small"
                  onClick={() => onSync(feed.id)}
                >
                  Sync
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Remove ${feed.name}`}
                  onClick={() => onDelete(feed.id)}
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="feed-name">Calendar name</label>
          <input
            id="feed-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="iCloud Calendar"
          />
        </div>
        <div className="form-row">
          <label htmlFor="feed-url">ICS feed URL</label>
          <input
            id="feed-url"
            type="text"
            value={icsUrl}
            onChange={(e) => setIcsUrl(e.target.value)}
            placeholder="webcal://p123-caldav.icloud.com/published/..."
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Adding…" : "Add calendar"}
        </button>
      </form>
    </div>
  );
}
