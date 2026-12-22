import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { originOf, whyUnreadable } from "../extension/lib/sites.js";

describe("extension access", () => {
  const manifest = JSON.parse(readFileSync("extension/manifest.json", "utf8"));

  it("cannot read any site at install", () => {
    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.content_scripts).toBeUndefined();
    expect(manifest.permissions).toEqual(["storage", "sidePanel", "activeTab", "scripting"]);
  });

  it("asks for one site at a time", () => {
    expect(originOf("https://shop.example.com:8443/pay?x=1")).toBe("https://shop.example.com/*");
    expect(originOf("chrome://extensions")).toBeNull();
    expect(originOf("file:///etc/hosts")).toBeNull();
    expect(originOf(undefined)).toBeNull();
  });

  it("says why a page cannot be read", () => {
    expect(whyUnreadable(new Error("Frame with ID 0 is showing error page"))).toContain("did not load");
    expect(whyUnreadable(new Error("The extensions gallery cannot be scripted."))).toContain("protects this page");
    expect(whyUnreadable(new Error("Cannot access contents of the page."))).toContain("click the TrapKiller icon again");
  });
});
