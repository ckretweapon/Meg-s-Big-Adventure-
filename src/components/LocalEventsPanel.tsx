"use client";

import { useEffect, useState } from "react";
import type { LocalEventsSettings } from "@/lib/settings";

export default function LocalEventsPanel({
  onSaved,
}: {
  onSaved: () => void;
}) {
  const [settings, setSettings] = useState<LocalEventsSettings | null>(null);
  const [apiKeyConfigured, setApiKeyConfigured] = useState(true);
  const [postalCode, setPostalCode] = useState("");
  const [radiusMiles, setRadiusMiles] = useState("25");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings/local-events")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setSettings(data.settings);
        setApiKeyConfigured(data.apiKeyConfigured);
        if (data.settings) {
          setPostalCode(data.settings.postalCode);
          setRadiusMiles(String(data.settings.radiusMiles));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!postalCode.trim()) {
      setError("Postal code is required.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/settings/local-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postalCode: postalCode.trim(),
          radiusMiles: Number(radiusMiles) || 25,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save.");
      }
      setSettings({ postalCode: postalCode.trim(), radiusMiles: Number(radiusMiles) || 25 });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="empty-state">Loading…</p>;
  }

  return (
    <div>
      {!apiKeyConfigured && (
        <p className="empty-state local-events-note">
          Set <code>TICKETMASTER_API_KEY</code> in your environment (see
          README) to start pulling in local events.
        </p>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row-split">
          <div>
            <label htmlFor="postal-code">Postal code</label>
            <input
              id="postal-code"
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="94103"
            />
          </div>
          <div>
            <label htmlFor="radius">Radius (miles)</label>
            <input
              id="radius"
              type="number"
              min={1}
              value={radiusMiles}
              onChange={(e) => setRadiusMiles(e.target.value)}
            />
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="button" disabled={saving}>
          {saving ? "Saving…" : settings ? "Update" : "Save"}
        </button>
      </form>
    </div>
  );
}
