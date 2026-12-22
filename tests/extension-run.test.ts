import { beforeEach, describe, expect, it, vi } from "vitest";

// A pretend browser: one tab whose pages are plain data.
type FakePage = { path: string; items: string[]; lines?: string[] };
const area = () => {
  const data: Record<string, unknown> = {};
  return {
    data,
    get: async (key: string) => (key in data ? { [key]: structuredClone(data[key]) } : {}),
    set: async (values: object) => void Object.assign(data, structuredClone(values)),
    remove: async (key: string) => void delete data[key],
  };
};

function browser(pages: Record<string, FakePage>, start: string, goTo: Record<string, string>) {
  let current = start;
  const session = area();
  const local = area();
  const clicked: string[] = [];
  const removed: string[][] = [];
  vi.stubGlobal("chrome", {
    storage: { session, local },
    permissions: { remove: async ({ origins }: { origins: string[] }) => void removed.push(origins) },
    tabs: { get: async () => ({ status: "complete", url: `https://x.com${current}` }) },
    scripting: {
      executeScript: async ({ args }: { args?: [string, unknown[]] }) => {
        if (!args) return [{}];
        const [name, params] = args;
        if (name === "read") {
          const p = pages[current];
          const items = p.items.map((label, i) => ({ i, label, kind: "button", sameSite: true }));
          return [{ result: { host: "x.com", path: p.path, items, lines: p.lines ?? [], traps: [], asksSecret: false } }];
        }
        if (name === "click") {
          clicked.push(params[1] as string);
          current = goTo[params[1] as string] ?? current;
        }
        return [{ result: true }];
      },
    },
  });
  return { session, local, clicked, removed };
}

const status = (b: ReturnType<typeof browser>) => (b.session.data.run as { status: string }).status;

describe("a run in the person's own browser", () => {
  beforeEach(() => vi.resetModules());
  const pages = {
    "/a": { path: "https://x.com/a", items: ["Keep plan", "Cancel plan"] },
    "/b": { path: "https://x.com/b", items: [], lines: ["Your plan has been cancelled"] },
  };
  const opts = { tabId: 1, service: "X", accountId: null, temporary: ["https://x.com/*"] };

  it("clicks nothing before the yes, then finishes once and gives the site access back", async () => {
    const b = browser(pages, "/a", { "Cancel plan": "/b" });
    const agent = await import("../extension/lib/agent.js");
    const done = vi.fn(async () => {});
    await agent.startRun(opts, done);
    await vi.waitFor(() => expect(status(b)).toBe("approval"), 5000);
    expect(b.clicked).toEqual([]);
    expect(b.removed).toEqual([]);
    await expect(agent.startRun(opts, done)).rejects.toThrow("already open");

    // Two presses in the same instant are still one yes.
    await Promise.allSettled([agent.approve(done), agent.approve(done)]);
    await vi.waitFor(() => expect(status(b)).toBe("done"), 8000);
    expect(b.clicked).toEqual(["Cancel plan"]);
    expect(done).toHaveBeenCalledTimes(1);
    expect(b.removed).toEqual([["https://x.com/*"]]);
    expect(b.local.data.temporaryOrigins).toBeUndefined();
  }, 15000);

  it("gives access back when stopped, and after a crash", async () => {
    const b = browser(pages, "/a", {});
    const agent = await import("../extension/lib/agent.js");
    await agent.startRun(opts, async () => {});
    await vi.waitFor(() => expect(status(b)).toBe("approval"), 5000);
    await agent.stopRun();
    expect(b.removed).toHaveLength(1);
    expect(b.clicked).toEqual([]);

    b.local.data.temporaryOrigins = ["https://y.com/*"];
    delete b.session.data.run;
    await agent.recover();
    expect(b.removed[1]).toEqual(["https://y.com/*"]);
  }, 10000);
});
