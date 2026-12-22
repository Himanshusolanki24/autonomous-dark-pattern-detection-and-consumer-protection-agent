// =============================================================================
// server/browser/navigation-guard.ts
// Stops a page from being taken to a private address after the first check.
//
// Playwright's own routing never sees the later hops of a redirect, so this uses
// the browser's Fetch domain, which pauses every hop before it is requested. A
// refused hop in the main frame also marks the page: perceiving it, acting on it
// or photographing it then throws, which ends the run.
// =============================================================================

import type { BrowserContext, CDPSession, Page } from "playwright";
import { BrowserAutomationError } from "@/server/security/errors";
import { isPrivateAddress, privateTargetsAllowed, validateTargetUrl } from "@/server/security/ssrf";

const blocked = new WeakSet<object>();

export function assertNavigationAllowed(page: Page): void {
  if (blocked.has(page)) {
    throw new BrowserAutomationError(
      "Stopped for safety: the site tried to send the browser to a private address."
    );
  }
}

export interface GuardOptions {
  validate?: (url: string) => Promise<unknown>;
  /** The browser runs here, so the address it connected to can be checked too. */
  local?: boolean;
}

export async function installNavigationGuard(
  context: BrowserContext,
  page: Page,
  { validate = validateTargetUrl, local = false }: GuardOptions = {}
): Promise<void> {
  const refuse = (where: string) => {
    if (!blocked.has(page)) console.warn(`[security] run stopped: ${where} points at a private address`);
    blocked.add(page);
  };

  // The agent works in one tab. A second one would be outside this guard.
  context.on("page", (other) => {
    if (other !== page) void other.close().catch(() => {});
  });

  const cdp: CDPSession = await context.newCDPSession(page);
  const { frameTree } = await cdp.send("Page.getFrameTree");
  const mainFrame = frameTree.frame.id;

  cdp.on("Fetch.requestPaused", (event) => {
    void (async () => {
      const { requestId, frameId, request } = event;
      try {
        await validate(request.url);
      } catch {
        if (frameId === mainFrame) refuse("a redirect");
        await cdp.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
        return;
      }
      await cdp.send("Fetch.continueRequest", { requestId });
    })().catch(() => {
      // The page or browser closed while the check was running.
    });
  });
  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*", resourceType: "Document" }] });

  // DNS can answer differently for the browser than it did for the check above, so
  // look at the address actually used. Behind a proxy that is the proxy's address.
  const proxied = Boolean(process.env.HTTPS_PROXY ?? process.env.https_proxy ?? process.env.HTTP_PROXY ?? process.env.http_proxy);
  if (local && !proxied) {
    page.on("response", (response) => {
      if (!response.request().isNavigationRequest() || response.frame() !== page.mainFrame()) return;
      void response
        .serverAddr()
        .then((addr) => {
          if (addr && isPrivateAddress(addr.ipAddress) && !privateTargetsAllowed()) refuse("the site's address");
        })
        .catch(() => {});
    });
  }
}
