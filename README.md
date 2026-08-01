# Meg's Concierge

A personal event aggregator dashboard — one place for manually added events
and events pulled in from calendar (ICS) feeds.

## Features (v1)

- Add, edit, and delete events by hand.
- Subscribe to any ICS calendar feed URL (iCloud, Google, Outlook all support
  exporting a "subscribe" link with no OAuth setup required) and sync its
  events in, including recurring events.
- Unified, date-grouped view of everything, tagged by source.
- "Local happenings" is stubbed in the UI for a future integration with a
  public events API (e.g. Ticketmaster/Eventbrite) — not wired up yet.

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- SQLite via `better-sqlite3` — data lives in `data/app.db`, created
  automatically on first run
- `node-ical` for parsing ICS calendar feeds

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The SQLite database file is created at `data/app.db` on first run and is
gitignored.

## Adding a calendar

Any of the major calendar providers let you get a subscribable ICS link
without registering an API app:

- **iCloud**: Calendar app → Share Calendar → Public Calendar → copy the
  `webcal://` link.
- **Google Calendar**: Calendar settings → "Secret address in iCal format".
- **Outlook**: Calendar settings → Shared calendars → publish, then copy the
  ICS link.

Paste that URL into the "Calendars" panel in the app.
