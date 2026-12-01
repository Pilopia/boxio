import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl, socketUrl } from "./backend-url";

afterEach(() => vi.unstubAllGlobals());
describe("deployment routing", () => {
  it.each(["pilopia.com", "www.pilopia.com", "pilopia.github.io"])("uses the existing API proxy from %s", hostname => {
    vi.stubGlobal("window", { location: { hostname, host: hostname, protocol: "https:" } });
    expect(apiUrl("/api/public/search")).toBe("https://boxio.silverman.pro/api/public/search");
    expect(socketUrl("/api/rooms/room/ws")).toBe("wss://boxio.silverman.pro/api/rooms/room/ws");
  });
  it("keeps same-origin local and legacy routing", () => {
    vi.stubGlobal("window", { location: { hostname: "localhost", host: "localhost:4200", protocol: "http:" } });
    expect(apiUrl("/api/rooms")).toBe("/api/rooms");
    expect(socketUrl("/api/rooms/room/ws")).toBe("ws://localhost:4200/api/rooms/room/ws");
  });
});
