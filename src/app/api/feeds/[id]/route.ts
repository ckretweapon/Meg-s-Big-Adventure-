import { NextRequest, NextResponse } from "next/server";
import { deleteCalendarFeed, getCalendarFeed } from "@/lib/calendarFeeds";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = getCalendarFeed(id);
  if (!existing) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  deleteCalendarFeed(id);
  return NextResponse.json({ ok: true });
}
