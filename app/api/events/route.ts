import { auth } from "@/auth";
import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, location, startDateTime, endDateTime, allDay } =
    body;

  if (!title || !startDateTime || !endDateTime) {
    return NextResponse.json(
      { error: "제목, 시작 시간, 종료 시간은 필수입니다." },
      { status: 400 }
    );
  }

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: session.accessToken });

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const event = {
    summary: title,
    description,
    location,
    start: allDay
      ? { date: startDateTime.split("T")[0] }
      : { dateTime: startDateTime, timeZone: "Asia/Seoul" },
    end: allDay
      ? { date: endDateTime.split("T")[0] }
      : { dateTime: endDateTime, timeZone: "Asia/Seoul" },
  };

  try {
    const response = await calendar.events.insert({
      calendarId: "primary",
      requestBody: event,
    });

    return NextResponse.json({
      success: true,
      eventId: response.data.id,
      htmlLink: response.data.htmlLink,
    });
  } catch (err) {
    console.error("Calendar API error:", err);
    return NextResponse.json(
      { error: "일정 등록에 실패했습니다." },
      { status: 500 }
    );
  }
}
