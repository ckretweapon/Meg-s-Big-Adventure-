"use client";

import { useState } from "react";

export interface NewEventInput {
  title: string;
  startTime: string;
  endTime?: string | null;
  location?: string | null;
  description?: string | null;
}

export default function AddEventForm({
  onSubmit,
}: {
  onSubmit: (input: NewEventInput) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !start) {
      setError("Title and start time are required.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        startTime: new Date(start).toISOString(),
        endTime: end ? new Date(end).toISOString() : null,
        location: location.trim() || null,
        description: description.trim() || null,
      });
      setTitle("");
      setStart("");
      setEnd("");
      setLocation("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Dinner with Sam"
        />
      </div>
      <div className="form-row form-row-split">
        <div>
          <label htmlFor="start">Starts</label>
          <input
            id="start"
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="end">Ends (optional)</label>
          <input
            id="end"
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
      </div>
      <div className="form-row">
        <label htmlFor="location">Location (optional)</label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
      <div className="form-row">
        <label htmlFor="description">Notes (optional)</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="button" disabled={submitting}>
        {submitting ? "Adding…" : "Add event"}
      </button>
    </form>
  );
}
