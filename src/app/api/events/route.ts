import { NextRequest, NextResponse } from "next/server";
import { createManualEvent, listEvents } from "@/lib/events";

export async function GET() {
  const events = listEvents();
  return NextResponse.json({ events });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  if (!body.startTime || typeof body.startTime !== "string") {
    return NextResponse.json(
      { error: "startTime is required" },
      { status: 400 }
    );
  }

  const event = createManualEvent({
    title: body.title,
    description: body.description ?? null,
    location: body.location ?? null,
    startTime: body.startTime,
    endTime: body.endTime ?? null,
  });

  return NextResponse.json({ event }, { status: 201 });
}
