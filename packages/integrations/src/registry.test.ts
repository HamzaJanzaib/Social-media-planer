import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getAdapter } from "./registry";
import { createStubAdapter } from "./core/stub-adapter";

describe("getAdapter", () => {
  it("returns platform-specific adapters", () => {
    assert.equal(getAdapter("facebook").platform, "facebook");
    assert.equal(getAdapter("linkedin").platform, "linkedin");
    assert.equal(getAdapter("x").platform, "x");
    assert.equal(getAdapter("tiktok").platform, "tiktok");
    assert.equal(getAdapter("youtube").platform, "youtube");
  });

  it("falls back to stub for unknown platforms", () => {
    const adapter = getAdapter("unknown_network");
    const stub = createStubAdapter("unknown_network");
    assert.equal(adapter.platform, stub.platform);
  });
});
