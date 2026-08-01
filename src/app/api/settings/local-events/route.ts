import { NextRequest, NextResponse } from "next/server";
import { getLocalEventsSettings, setLocalEventsSettings } from "@/lib/settings";

export async function GET() {
  const settings = getLocalEventsSettings();
  return NextResponse.json({
    settings,
    apiKeyConfigured: Boolean(process.env.TICKETMASTER_API_KEY),
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.postalCode || typeof body.postalCode !== "string") {
    return NextResponse.json(
      { error: "postalCode is required" },
      { status: 400 }
    );
  }
  const radiusMiles = Number(body.radiusMiles ?? 25);
  if (!Number.isFinite(radiusMiles) || radiusMiles <= 0) {
    return NextResponse.json(
      { error: "radiusMiles must be a positive number" },
      { status: 400 }
    );
  }

  setLocalEventsSettings({ postalCode: body.postalCode.trim(), radiusMiles });
  return NextResponse.json({ ok: true });
}
