import { NextRequest, NextResponse } from "next/server";
import { deleteEvent, getEvent, updateManualEvent } from "@/lib/events";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = getEvent(id);
  if (!existing) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  if (existing.source !== "manual") {
    return NextResponse.json(
      { error: "only manual events can be edited" },
      { status: 400 }
    );
  }

  const body = await request.json();
  const event = updateManualEvent(id, {
    title: body.title,
    description: body.description,
    location: body.location,
    startTime: body.startTime,
    endTime: body.endTime,
  });

  return NextResponse.json({ event });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = getEvent(id);
  if (!existing) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  if (existing.source !== "manual") {
    return NextResponse.json(
      { error: "only manual events can be deleted" },
      { status: 400 }
    );
  }

  deleteEvent(id);
  return NextResponse.json({ ok: true });
}
