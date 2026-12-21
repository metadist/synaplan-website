/**
 * The blog admin login refuses further tries after too many wrong passwords:
 * from one connection, and for one account from any connection.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimits } from "@/lib/rate-limit";

const findUnique = vi.fn();
const compare = vi.fn();
const setCookie = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: { adminUser: { findUnique: (...args: unknown[]) => findUnique(...args) } },
}));
vi.mock("bcryptjs", () => ({
  default: { compare: (...args: unknown[]) => compare(...args) },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ set: setCookie, delete: vi.fn(), get: vi.fn() }),
}));

const EDITOR = { id: 1, email: "editor@example.com", name: "Editor", password: "hash" };

async function login(email: string, password: string, address: string) {
  const { POST } = await import("@/app/api/admin/auth/route");
  return POST(
    new Request("https://site.example/api/admin/auth", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": address },
      body: JSON.stringify({ email, password }),
    }),
  );
}

describe("POST /api/admin/auth", () => {
  beforeEach(() => {
    resetRateLimits();
    findUnique.mockReset();
    compare.mockReset();
    setCookie.mockReset();
    process.env.ADMIN_SESSION_SECRET = "a".repeat(32);
    delete process.env.ADMIN_LOGIN_IP_LIMIT;
    delete process.env.ADMIN_LOGIN_EMAIL_LIMIT;
    findUnique.mockImplementation(async ({ where }: { where: { email: string } }) =>
      where.email === EDITOR.email ? EDITOR : null,
    );
    compare.mockImplementation(async (password: string) => password === "right");
  });

  it("closes one account after ten wrong passwords, whatever address they come from", async () => {
    for (let i = 0; i < 10; i++) {
      const res = await login(EDITOR.email, "wrong", `203.0.113.${i}`);
      expect(res.status).toBe(401);
    }

    const refused = await login("Editor@Example.com ", "right", "198.51.100.1");

    expect(refused.status).toBe(429);
    expect(Number(refused.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await refused.json()).code).toBe("rate_limited");
    expect(compare).toHaveBeenCalledTimes(10);
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("closes one connection after twenty wrong passwords over many accounts", async () => {
    for (let i = 0; i < 20; i++) {
      const res = await login(`nobody${i}@example.com`, "wrong", "203.0.113.50");
      expect(res.status).toBe(401);
    }

    expect((await login(EDITOR.email, "right", "203.0.113.50")).status).toBe(429);
    expect((await login(EDITOR.email, "right", "203.0.113.51")).status).toBe(200);
  });

  it("lets no more wrong passwords through when they arrive together", async () => {
    const answers = await Promise.all(
      Array.from({ length: 40 }, (_, i) =>
        login(EDITOR.email, "wrong", `203.0.113.${i}`),
      ),
    );

    const statuses = answers.map((res) => res.status);
    expect(statuses.filter((status) => status === 401)).toHaveLength(10);
    expect(statuses.filter((status) => status === 429)).toHaveLength(30);
    expect(compare).toHaveBeenCalledTimes(10);
  });

  it("holds the limit per connection against tries that arrive together", async () => {
    const answers = await Promise.all(
      Array.from({ length: 50 }, (_, i) =>
        login(`nobody${i}@example.com`, "wrong", "203.0.113.50"),
      ),
    );

    expect(answers.filter((res) => res.status === 401)).toHaveLength(20);
    expect(compare).toHaveBeenCalledTimes(20);
  });

  it("gives the place back when the password is correct, also for sign-ins that arrive together", async () => {
    const answers = await Promise.all(
      Array.from({ length: 8 }, () => login(EDITOR.email, "right", "203.0.113.61")),
    );
    expect(answers.every((res) => res.status === 200)).toBe(true);

    // Nothing was counted: the whole allowance of wrong passwords is still there.
    for (let i = 0; i < 10; i++) {
      expect((await login(EDITOR.email, "wrong", `198.51.100.${i}`)).status).toBe(401);
    }
    expect((await login(EDITOR.email, "right", "198.51.100.99")).status).toBe(429);
  });

  it("counts nothing while the database does not answer, so an outage locks nobody out", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    findUnique.mockRejectedValue(new Error("database is down"));
    for (let i = 0; i < 30; i++) {
      const res = await login(EDITOR.email, "right", "203.0.113.80");
      expect(res.status).toBe(503);
      expect((await res.json()).code).toBe("unavailable");
    }
    expect(compare).not.toHaveBeenCalled();
    expect(logged).toHaveBeenCalledTimes(30);
    logged.mockRestore();

    // The database is back: the same person signs in at once.
    findUnique.mockImplementation(async () => EDITOR);

    expect((await login(EDITOR.email, "right", "203.0.113.80")).status).toBe(200);
  });

  it("does not count a correct password", async () => {
    for (let i = 0; i < 30; i++) {
      expect((await login(EDITOR.email, "right", "203.0.113.60")).status).toBe(200);
    }
  });

  it("follows the limits from the environment, and 0 switches one off", async () => {
    process.env.ADMIN_LOGIN_EMAIL_LIMIT = "2";
    process.env.ADMIN_LOGIN_IP_LIMIT = "0";
    await login(EDITOR.email, "wrong", "203.0.113.70");
    await login(EDITOR.email, "wrong", "203.0.113.70");
    expect((await login(EDITOR.email, "right", "203.0.113.70")).status).toBe(429);

    for (let i = 0; i < 30; i++) {
      expect((await login(`nobody${i}@example.com`, "wrong", "203.0.113.71")).status).toBe(401);
    }
  });
});
