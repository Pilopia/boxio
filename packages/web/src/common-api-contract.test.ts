import { describe, expect, it, afterEach, vi } from "vitest";
import "@angular/compiler";
import { AppComponent } from "./app";
import { guestSessionFixture, publicSearchFixture, wsTicketFixture } from "./common-api-fixtures";

class FakeSocket {
  static last: FakeSocket | undefined;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  constructor() { FakeSocket.last = this; }
  close() { this.onclose?.(); }
  emitOpen() { this.onopen?.(); }
  emit(value: unknown) { this.onmessage?.({ data: JSON.stringify(value) }); }
}

const guest = guestSessionFixture;
function component() { return new AppComponent({ isEnabled: false } as never, { detectChanges: vi.fn() } as never); }

afterEach(() => { vi.restoreAllMocks(); delete (globalThis as { window?: unknown }).window; delete (globalThis as { WebSocket?: unknown }).WebSocket; });

describe("common API synthetic contract", () => {
  it("creates ephemeral guest auth and sends bearer to public search", async () => {
    const app = component(); app.onlineName = "Ada";
    const calls = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify(guest), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ search: publicSearchFixture, participantId: "participant-1", reconnectCredential: "credential-1" }), { status: 201 }));
    await app.startPublicSearch();
    expect(calls.mock.calls[0][0]).toContain("/api/v1/auth/guest");
    expect(calls.mock.calls[1][0]).toContain("/api/v1/games/boxio/public/search");
    expect((calls.mock.calls[1][1] as RequestInit).headers).toMatchObject({ Authorization: "Bearer synthetic-access-token" });
  });

  it("uses a fresh ticket and ignores an older socket snapshot", async () => {
    const app = component();
    app.publicGuest = guest; app.publicMatchId = "m1"; app.publicParticipantId = "p1";
    vi.stubGlobal("window", { location: { protocol: "https:", host: "boxio.test" } }); vi.stubGlobal("WebSocket", FakeSocket);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ ...wsTicketFixture, resource: "/api/v1/games/boxio/public/matches/m1" }), { status: 200 }));
    app.connectPublicSocket(); await vi.waitFor(() => expect(FakeSocket.last).toBeDefined());
    const socket = FakeSocket.last!; socket.emitOpen();
    socket.emit({ snapshot: { matchId: "m1", version: 4, eventSequence: 4, participants: [], game: {} } });
    socket.emit({ snapshot: { matchId: "m1", version: 3, eventSequence: 8, participants: [], game: {} } });
    expect(app.publicMatch.version).toBe(4);
  });

  it("sanitizes auth failures and leaves local mode available", async () => {
    const app = component();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ error: "Bearer secret" }), { status: 403 }));
    await app.startPublicSearch();
    expect(app.publicError).toBe("La sesión online no está autorizada.");
    expect(app.publicError).not.toContain("secret");
    expect(app.screen).toBe("home");
  });
});
