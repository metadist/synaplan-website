import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  DEMO_CHAT_MAX_MESSAGE_CHARS,
  DEMO_CHAT_MESSAGE_LIMIT,
} from "@/lib/demo-chat-config";
import {
  DEMO_CHAT_COOKIE,
  decodeDemoSession,
  demoSessionCookieOptions,
  encodeDemoSession,
  type DemoChatSession,
} from "@/lib/demo-chat-session";
import {
  DEMO_CHAT_WINDOW_MS,
  demoChatConnectionLimit,
  demoChatSiteLimit,
} from "@/lib/demo-chat-limits";
import { giveBack, takePlaces, type Place } from "@/lib/rate-limit";
import {
  createDemoChat,
  fetchMessagesStream,
  isDemoChatConfigured,
} from "@/lib/synaplan-demo-api";
import { visitorAddress } from "@/lib/visitor-address";

const LOG_PREFIX = "[demo-chat/send]";
const CONNECTION_POOL = "demo-chat:connection";
/** A pool of its own, so no flood of addresses can crowd the ceiling out. */
const SITE_POOL = "demo-chat:site";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!isDemoChatConfigured()) {
    return NextResponse.json(
      { error: "not_configured", message: "Demo chat is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const message =
    body &&
    typeof body === "object" &&
    "message" in body &&
    typeof (body as { message: unknown }).message === "string"
      ? (body as { message: string }).message.trim()
      : "";

  if (!message) {
    return NextResponse.json({ error: "empty_message" }, { status: 400 });
  }
  if (message.length > DEMO_CHAT_MAX_MESSAGE_CHARS) {
    return NextResponse.json({ error: "message_too_long" }, { status: 400 });
  }

  // Before a chat is created upstream: a caller without a cookie would
  // otherwise get a new chat, and ten more messages, with every request.
  // The message takes its place here, before anything is awaited, so
  // requests that arrive together cannot all get past a window that has one
  // place left. A request that ends without sending a message upstream gives
  // the place back; a message that went upstream keeps it, whatever came
  // back.
  const places: Place[] = [
    {
      pool: CONNECTION_POOL,
      id: visitorAddress(req.headers),
      limit: demoChatConnectionLimit(),
    },
    { pool: SITE_POOL, id: "all", limit: demoChatSiteLimit() },
  ];
  const place = takePlaces(places, DEMO_CHAT_WINDOW_MS);
  if (!place.taken) {
    return NextResponse.json(
      { error: "limit", max: DEMO_CHAT_MESSAGE_LIMIT },
      {
        status: 429,
        headers: { "Retry-After": String(place.retryAfterSeconds) },
      },
    );
  }

  const jar = await cookies();
  const rawCookie = jar.get(DEMO_CHAT_COOKIE)?.value;
  let session = rawCookie ? decodeDemoSession(rawCookie) : null;

  if (!session) {
    try {
      const chatId = await createDemoChat("synaplan.com try-chat");
      session = { chatId, sent: 0 };
    } catch (err) {
      giveBack(places);
      console.error(`${LOG_PREFIX} createDemoChat failed`, err);
      const message =
        err instanceof Error ? err.message : "Failed to create chat session";
      return NextResponse.json(
        { error: "upstream", code: "create_chat", message },
        { status: 502 },
      );
    }
  }

  if (session.sent >= DEMO_CHAT_MESSAGE_LIMIT) {
    giveBack(places);
    return NextResponse.json(
      {
        error: "limit",
        max: DEMO_CHAT_MESSAGE_LIMIT,
      },
      { status: 429 },
    );
  }

  const nextSession: DemoChatSession = {
    chatId: session.chatId,
    sent: session.sent + 1,
  };

  const signed = encodeDemoSession(nextSession);
  if (!signed) {
    giveBack(places);
    return NextResponse.json(
      { error: "session_unavailable" },
      { status: 503 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetchMessagesStream(message, session.chatId);
  } catch (err) {
    console.error(`${LOG_PREFIX} fetchMessagesStream threw`, err);
    const message =
      err instanceof Error ? err.message : "Failed to reach AI stream";
    return NextResponse.json(
      { error: "upstream", code: "stream_fetch", message },
      { status: 502 },
    );
  }

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => "");
    let detail = errText.slice(0, 500);
    try {
      const parsed: unknown = JSON.parse(errText);
      if (parsed && typeof parsed === "object" && "message" in parsed) {
        const m = (parsed as { message?: unknown }).message;
        if (typeof m === "string") detail = m;
      }
    } catch {
      /* plain text error */
    }
    console.error(`${LOG_PREFIX} stream upstream not OK`, {
      status: upstream.status,
      statusText: upstream.statusText,
      detail: detail.slice(0, 800),
    });
    return NextResponse.json(
      {
        error: "upstream",
        code: "stream_response",
        status: upstream.status,
        message: detail || upstream.statusText,
      },
      { status: 502 },
    );
  }

  const res = new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
  res.cookies.set(DEMO_CHAT_COOKIE, signed, demoSessionCookieOptions());
  return res;
}
