import { NextRequest, NextResponse } from "next/server";
import { getCalendarFeed } from "@/lib/calendarFeeds";
import { syncCalendarFeed } from "@/lib/icalSync";

export async function POST(
_request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const feed = getCalendarFeed(id);
  if (!feed) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  try {
    const result = await syncCalendarFeed(feed.id, feed.icsUrl);
    return NextResponse.json({ ok: true, imported: result.imported });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "sync failed" },
      { status: 502 }
    );
  }
}
