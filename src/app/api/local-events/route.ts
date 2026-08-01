import { NextResponse } from "next/server";
import { getLocalEventsSettings } from "@/lib/settings";
import {
  fetchLocalHappenings,
  TicketmasterNotConfiguredError,
} from "@/lib/ticketmaster";

export async function GET() {
  const settings = getLocalEventsSettings();
  if (!settings) {
    return NextResponse.json({ configured: false, events: [] });
  }

  try {
    const events = await fetchLocalHappenings(
      settings.postalCode,
      settings.radiusMiles
    );
    return NextResponse.json({ configured: true, events });
  } catch (err) {
    if (err instanceof TicketmasterNotConfiguredError) {
      return NextResponse.json({
        configured: false,
        events: [],
        error: "TICKETMASTER_API_KEY is not set on the server",
      });
    }
    return NextResponse.json(
      {
        configured: true,
        events: [],
        error: err instanceof Error ? err.message : "Failed to fetch local events",
      },
      { status: 502 }
    );
  }
}
