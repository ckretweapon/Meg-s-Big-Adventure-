export interface LocalHappening {
  externalId: string;
  title: string;
  description: string | null;
  location: string | null;
  startTime: string;
  url: string | null;
}

interface TicketmasterVenue {
  name?: string;
  city?: { name?: string };
  state?: { stateCode?: string };
}

interface TicketmasterEvent {
  id: string;
  name: string;
  url?: string;
  dates?: {
    start?: {
      dateTime?: string;
      localDate?: string;
      localTime?: string;
    };
  };
  classifications?: Array<{
    segment?: { name?: string };
    genre?: { name?: string };
  }>;
  _embedded?: {
    venues?: TicketmasterVenue[];
  };
}

interface TicketmasterResponse {
  _embedded?: {
    events?: TicketmasterEvent[];
  };
}

function resolveStartTime(event: TicketmasterEvent): string | null {
  const start = event.dates?.start;
  if (!start) return null;
  if (start.dateTime) return start.dateTime;
  if (start.localDate) {
    return new Date(`${start.localDate}T${start.localTime ?? "00:00:00"}`).toISOString();
  }
  return null;
}

function resolveLocation(event: TicketmasterEvent): string | null {
  const venue = event._embedded?.venues?.[0];
  if (!venue) return null;
  const parts = [venue.name, venue.city?.name, venue.state?.stateCode].filter(
    Boolean
  );
  return parts.length > 0 ? parts.join(", ") : null;
}

function resolveDescription(event: TicketmasterEvent): string | null {
  const classification = event.classifications?.[0];
  const parts = [
    classification?.segment?.name,
    classification?.genre?.name,
  ].filter((part) => part && part !== "Undefined");
  return parts.length > 0 ? parts.join(" · ") : null;
}

export class TicketmasterNotConfiguredError extends Error {
  constructor() {
    super("TICKETMASTER_API_KEY is not set");
    this.name = "TicketmasterNotConfiguredError";
  }
}

export async function fetchLocalHappenings(
  postalCode: string,
  radiusMiles: number
): Promise<LocalHappening[]> {
  const apiKey = process.env.TICKETMASTER_API_KEY;
  if (!apiKey) {
    throw new TicketmasterNotConfiguredError();
  }

  const url = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("postalCode", postalCode);
  url.searchParams.set("radius", String(radiusMiles));
  url.searchParams.set("unit", "miles");
  url.searchParams.set("sort", "date,asc");
  url.searchParams.set("size", "20");

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Ticketmaster request failed: ${res.status}`);
  }

  const data: TicketmasterResponse = await res.json();
  const events = data._embedded?.events ?? [];

  const happenings: LocalHappening[] = [];
  for (const event of events) {
    const startTime = resolveStartTime(event);
    if (!startTime) continue;
    happenings.push({
      externalId: event.id,
      title: event.name,
      description: resolveDescription(event),
      location: resolveLocation(event),
      startTime,
      url: event.url ?? null,
    });
  }
  return happenings;
}
