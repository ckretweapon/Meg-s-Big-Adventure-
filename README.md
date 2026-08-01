# Meg's Concierge

A personal event aggregator dashboard — one place for manually added events
and events pulled in from calendar (ICS) feeds.

## Features (v1)

- Add, edit, and delete events by hand.
- Subscribe to any ICS calendar feed URL (iCloud, Google, Outlook all support
  exporting a "subscribe" link with no OAuth setup required) and sync its
  events in, including recurring events.
- Unified, date-grouped view of everything, tagged by source.
- "Local happenings" pulls nearby events (concerts, sports, shows) from the
  Ticketmaster Discovery API for a saved postal code + radius.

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

## Enabling local happenings

1. Sign up for a free API key at
   [developer.ticketmaster.com](https://developer.ticketmaster.com/).
2. Copy `.env.example` to `.env.local` and set:
   ```
   TICKETMASTER_API_KEY=your-key-here
   ```
3. Restart the dev server, then set your postal code and search radius in
   the "Local happenings" panel.

`.env.local` is gitignored — your key never gets committed.
