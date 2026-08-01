import { NextRequest, NextResponse } from "next/server";
import { createCalendarFeed, listCalendarFeeds } from "@/lib/calendarFeeds";
import { syncCalendarFeed } from "@/lib/icalSync";

export async function GET() {
  const feeds = listCalendarFeeds();
  return NextResponse.json({ feeds });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string") {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  if (!body.icsUrl || typeof body.icsUrl !== "string") {
    return NextResponse.json(
      { error: "icsUrl is required" },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(body.icsUrl);
  } catch {
    return NextResponse.json({ error: "icsUrl is invalid" }, { status: 400 });
  }
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "webcal:") {
    return NextResponse.json(
      { error: "icsUrl must be http(s) or webcal" },
      { status: 400 }
    );
  }
  const fetchUrl = parsedUrl.protocol === "webcal:" ? body.icsUrl.replace(/^webcal:/, "https:") : body.icsUrl;

  const feed = createCalendarFeed(body.name, fetchUrl);

  try {
    await syncCalendarFeed(feed.id, feed.icsUrl);
  } catch (err) {
    return NextResponse.json(
      { feed, syncError: err instanceof Error ? err.message : "sync failed" },
      { status: 201 }
    );
  }

  return NextResponse.json({ feed }, { status: 201 });
}
