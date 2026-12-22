// Runs a real Chromium against a local page. Skipped where no browser is installed.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { executeAction } from "@/server/browser/actions";
import { assertNavigationAllowed, installNavigationGuard } from "@/server/browser/navigation-guard";
import { perceive } from "@/server/browser/perception";
import { privateScreenshot } from "@/server/browser/private-screenshot";

let browser: Browser | null = null;
try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
} catch {
  // No browser on this machine.
}

const ACCOUNT = `<!doctype html><title>Account of asha@example.com</title>
<body style="margin:0;background:#fff;font:20px/40px Arial;color:#000">
<div id="mail">Signed in as <b>asha@example.com</b></div>
<div id="card">Visa <span>••••</span> <b>4291</b></div>
<div id="plain">Your plan renews monthly</div>
<input id="field" value="hunter2 secret">
<button onclick="document.title='clicked'">Continue as asha@example.com</button>
<dialog id="d" style="top:300px"><span id="inside">asha@example.com</span></dialog>
<script>d.showModal()</script>`;

describe.skipIf(!browser)("browser privacy", () => {
  let server: Server;
  let base = "";
  let context: BrowserContext;
  let page: Page;
  const hits: string[] = [];

  beforeAll(async () => {
    server = createServer((req, res) => {
      hits.push(req.url!);
      const go = (to: string) => res.writeHead(302, { location: to }).end();
      if (req.url === "/hop1") return go("/hop2");
      if (req.url === "/hop2") return go("/internal");
      if (req.url === "/meta") return go("http://169.254.169.254/latest/meta-data/");
      if (req.url === "/ok") return go("/account");
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(req.url === "/frame" ? `<h1>Host page</h1><iframe src="/internal"></iframe>` : ACCOUNT);
    });
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await browser?.close();
    server?.close();
  });

  const open = async (validate?: (url: string) => Promise<unknown>) => {
    await context?.close();
    hits.length = 0;
    context = await browser!.newContext({ viewport: { width: 800, height: 600 } });
    page = await context.newPage();
    await installNavigationGuard(context, page, { validate });
  };
  const noInternal = async (url: string) => {
    if (url.endsWith("/internal")) throw new Error("private");
  };

  it("blocks a private address on a later redirect hop, before it is requested", async () => {
    await open(noInternal);
    await page.goto(`${base}/hop1`).catch(() => {});
    expect(hits).toEqual(["/hop1", "/hop2"]);
    expect(() => assertNavigationAllowed(page)).toThrow(/private address/);
    await expect(perceive(page)).rejects.toThrow(/private address/);
    await expect(executeAction(page, { type: "scroll", reason: "test" })).rejects.toThrow(/private address/);
    await expect(privateScreenshot(page, { type: "png" })).rejects.toThrow(/private address/);
  });

  it("blocks the cloud metadata address with the real rules, even in development", async () => {
    await open();
    await page.goto(`${base}/meta`).catch(() => {});
    expect(() => assertNavigationAllowed(page)).toThrow(/private address/);
  });

  it("refuses a private frame without ending the run", async () => {
    await open(noInternal);
    await page.goto(`${base}/frame`);
    expect(hits).not.toContain("/internal");
    expect(() => assertNavigationAllowed(page)).not.toThrow();
  });

  it("follows ordinary redirects, and what the agent reads holds no personal details", async () => {
    await open(noInternal);
    await page.goto(`${base}/ok`);
    const seen = await perceive(page);
    expect(seen.visibleText).toContain("Your plan renews monthly");
    expect(JSON.stringify(seen)).not.toMatch(/asha|4291|hunter2/);
  });

  it("can still press a button whose label was redacted", async () => {
    await open(noInternal);
    await page.goto(`${base}/account`);
    await page.evaluate(() => document.querySelector("dialog")!.close());
    await executeAction(page, { type: "click", target: "Continue as [email]", reason: "test" });
    expect(await page.title()).toBe("clicked");
  });

  it("covers personal details in screenshots, including in an open dialog, then cleans up", async () => {
    await open(noInternal);
    await page.goto(`${base}/account`);
    // Everything except the masks is painted white, so dark pixels are masks.
    const png = await privateScreenshot(page, { type: "png" });
    const dark = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const covered = (el: Element) => {
        const r = el.getBoundingClientRect();
        const { data } = ctx.getImageData(r.x + 1, r.y + r.height / 2 - 3, Math.max(1, r.width - 2), 6);
        let n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i] === 0x1a && data[i + 1] === 0x1b) n++;
        return n / (data.length / 4);
      };
      const at = (q: string) => covered(document.querySelector(q)!);
      return { mail: at("#mail b"), card: at("#card b"), field: at("#field"), dialog: at("#inside"), plain: at("#plain") };
    }, png.toString("base64"));
    expect(dark.mail).toBeGreaterThan(0.98);
    expect(dark.card).toBeGreaterThan(0.98);
    expect(dark.field).toBeGreaterThan(0.98);
    expect(dark.dialog).toBeGreaterThan(0.98);
    expect(dark.plain).toBe(0);
    expect(await page.locator("[data-tk-private-mask]").count()).toBe(0);
  });
});
