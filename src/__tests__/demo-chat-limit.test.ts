/**
 * The try-chat counts messages across browser sessions: per connection and
 * for the whole site. A full window answers before a chat is created.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimits } from "@/lib/rate-limit";

const createDemoChat = vi.fn();
const fetchMessagesStream = vi.fn();

vi.mock("@/lib/synaplan-demo-api", () => ({
  isDemoChatConfigured: () => true,
  createDemoChat: (...args: unknown[]) => createDemoChat(...args),
  fetchMessagesStream: (...args: unknown[]) => fetchMessagesStream(...args),
}));
// No cookie is ever sent back: every request looks like a new browser.
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: vi.fn(), delete: vi.fn() }),
}));

async function send(address: string) {
  const { POST } = await import("@/app/api/demo-chat/send/route");
  return POST(
    new Request("https://site.example/api/demo-chat/send", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": address },
      body: JSON.stringify({ message: "hello" }),
    }),
  );
}

describe("POST /api/demo-chat/send", () => {
  beforeEach(() => {
    resetRateLimits();
    createDemoChat.mockReset();
    fetchMessagesStream.mockReset();
    process.env.DEMO_CHAT_SESSION_SECRET = "b".repeat(32);
    process.env.DEMO_CHAT_IP_LIMIT = "3";
    process.env.DEMO_CHAT_SITE_LIMIT = "5";
    createDemoChat.mockResolvedValue(42);
    fetchMessagesStream.mockImplementation(
      async () => new Response("data: hi\n\n", { status: 200 }),
    );
  });

  it("stops a connection that keeps coming back without its cookie", async () => {
    for (let i = 0; i < 3; i++) {
      expect((await send("203.0.113.9")).status).toBe(200);
    }

    const refused = await send("203.0.113.9");

    expect(refused.status).toBe(429);
    expect((await refused.json()).error).toBe("limit");
    expect(Number(refused.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(createDemoChat).toHaveBeenCalledTimes(3);
    expect(fetchMessagesStream).toHaveBeenCalledTimes(3);
  });

  it("leaves another connection alone", async () => {
    for (let i = 0; i < 4; i++) await send("203.0.113.9");

    expect((await send("203.0.113.10")).status).toBe(200);
  });

  it("has a ceiling for the whole site", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await send(`198.51.100.${i}`)).status).toBe(200);
    }

    expect((await send("198.51.100.200")).status).toBe(429);
    expect(createDemoChat).toHaveBeenCalledTimes(5);
  });

  it("holds the limit per connection against requests that arrive together", async () => {
    const answers = await Promise.all(
      Array.from({ length: 12 }, () => send("203.0.113.9")),
    );

    expect(answers.filter((res) => res.status === 200)).toHaveLength(3);
    expect(answers.filter((res) => res.status === 429)).toHaveLength(9);
    expect(createDemoChat).toHaveBeenCalledTimes(3);
    expect(fetchMessagesStream).toHaveBeenCalledTimes(3);
  });

  it("holds the ceiling for the site against requests that arrive together", async () => {
    const answers = await Promise.all(
      Array.from({ length: 20 }, (_, i) => send(`198.51.100.${i}`)),
    );

    expect(answers.filter((res) => res.status === 200)).toHaveLength(5);
    expect(createDemoChat).toHaveBeenCalledTimes(5);
    expect(fetchMessagesStream).toHaveBeenCalledTimes(5);
  });

  it("gives the place back when no chat could be created", async () => {
    createDemoChat.mockRejectedValue(new Error("upstream is down"));
    for (let i = 0; i < 6; i++) {
      expect((await send("203.0.113.9")).status).toBe(502);
    }

    createDemoChat.mockResolvedValue(42);

    for (let i = 0; i < 3; i++) {
      expect((await send("203.0.113.9")).status).toBe(200);
    }
    expect((await send("203.0.113.9")).status).toBe(429);
  });

  it("keeps the place of a message that went upstream and failed there", async () => {
    fetchMessagesStream.mockRejectedValue(new Error("stream is down"));
    for (let i = 0; i < 3; i++) {
      expect((await send("203.0.113.9")).status).toBe(502);
    }

    expect((await send("203.0.113.9")).status).toBe(429);
    expect(fetchMessagesStream).toHaveBeenCalledTimes(3);
  });

  it("counts nothing with both limits switched off", async () => {
    process.env.DEMO_CHAT_IP_LIMIT = "0";
    process.env.DEMO_CHAT_SITE_LIMIT = "0";
    for (let i = 0; i < 12; i++) {
      expect((await send("203.0.113.9")).status).toBe(200);
    }
  });

  it("has defaults far above one visitor's demo", async () => {
    delete process.env.DEMO_CHAT_IP_LIMIT;
    delete process.env.DEMO_CHAT_SITE_LIMIT;
    const { demoChatConnectionLimit, demoChatSiteLimit } = await import(
      "@/lib/demo-chat-limits"
    );
    expect(demoChatConnectionLimit()).toBe(100);
    expect(demoChatSiteLimit()).toBe(600);
  });
});
