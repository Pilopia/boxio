import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";

describe("public online routing contract", () => {
  it("uses the API proxy for every public REST operation and websocket", async () => {
    const source = await readFile(new URL("./app.ts", import.meta.url), "utf8");
    for (const path of [
      "/api/v1/games/boxio/public/search",
      "/api/v1/games/boxio/public/search/${this.publicSearchId}",
      "/api/v1/games/boxio/public/search/${this.publicSearchId}/cancel",
      "/api/v1/games/boxio/public/search/${this.publicSearchId}/continue",
      "/api/v1/games/boxio/public/search/${this.publicSearchId}/machine",
      "/api/v1/games/boxio/public/matches/${this.publicMatchId}",
      "/api/v1/games/boxio/public/matches/${this.publicMatchId}/commands",
    ]) expect(source).toContain(path);
    expect(source).toContain("/api/v1/games/boxio/public/matches/${this.publicMatchId}");
    expect(source).not.toContain('fetch("/public/search"');
    expect(source).not.toContain("fetch(`/public/");
    expect(source).not.toContain("window.location.host}/public/matches/");
  });

  it("keeps the online boundary in the retained client without a local proxy", async () => {
    const source = await readFile(new URL("./app.ts", import.meta.url), "utf8");
    expect(source).toContain("apiUrl(");
    expect(source).toContain("socketUrl(");
    expect(source).not.toContain("proxy_pass");
    expect(source).not.toContain("localhost:8100");
  });
});
