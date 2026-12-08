import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl, backendOrigins, PRODUCTION_API_ORIGIN, PRODUCTION_SOCKET_ORIGIN, socketUrl } from "./backend-url";

afterEach(() => vi.unstubAllGlobals());
describe("common API routing", () => {
  it("uses the canonical production origins regardless of hostname", () => {
    vi.stubGlobal("window", { location: { hostname: "pilopia.com", host: "pilopia.com", protocol: "https:" } });
    expect(apiUrl("/api/v1/auth/guest")).toBe(`${PRODUCTION_API_ORIGIN}/api/v1/auth/guest`);
    expect(socketUrl("/api/v1/games/boxio/rooms/room/ws")).toBe(`${PRODUCTION_SOCKET_ORIGIN}/api/v1/games/boxio/rooms/room/ws`);
  });
  it("allows a port-free local injection and never derives a legacy :8100 target", () => {
    const local = { apiOrigin: "http://127.0.0.1", socketOrigin: "ws://127.0.0.1" };
    expect(backendOrigins(local)).toEqual(local);
    expect(apiUrl("/api/v1/auth/guest", local)).toBe("http://127.0.0.1/api/v1/auth/guest");
    expect(socketUrl("/api/v1/auth/ws-ticket", local)).toBe("ws://127.0.0.1/api/v1/auth/ws-ticket");
    expect(apiUrl("/api/v1/auth/guest", local)).not.toContain(":8100");
  });
});
