import { describe, expect, it, afterEach, vi } from "vitest";
import "@angular/compiler";
import { AppComponent } from "./app";
import { guestSessionFixture, publicSearchFixture, wsTicketFixture } from "./common-api-fixtures";
import { SILHOUETTE_CATALOG, silhouetteSelection } from "./local-game";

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
    app.publicDisconnected = true;
    vi.stubGlobal("window", { location: { protocol: "https:", host: "boxio.test" } }); vi.stubGlobal("WebSocket", FakeSocket);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ ...wsTicketFixture, resource: "/api/v1/games/boxio/public/matches/m1" }), { status: 200 }));
    app.connectPublicSocket(); await vi.waitFor(() => expect(FakeSocket.last).toBeDefined());
    const socket = FakeSocket.last!; socket.emitOpen();
    expect(app.publicDisconnected).toBe(false);
    socket.emit({ snapshot: { matchId: "m1", version: 4, eventSequence: 4, participants: [{ id: "p1", status: "disconnected", reservationExpiresAt: "2026-12-08T00:01:00Z" }], game: {} } });
    expect(app.publicDisconnected).toBe(true);
    expect(app.publicReservationExpiresAt).toBe("2026-12-08T00:01:00Z");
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

  it("keeps public fallback truthful when a move loses API connectivity", async () => {
    const app = component();
    app.publicMatch = { matchId: "m1", version: 2, game: { occupiedEdges: [] } } as never;
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new TypeError("network failure"));

    await app.publicMove("edge-1");

    expect(app.publicError).toBe("El servicio online no está disponible.");
    expect(app.publicError).not.toContain("network failure");
  });

  it("starts each online room and public match with fresh command identities", () => {
    const app = component() as any;
    app.onlineCommandIds.set("edge-1", "private-command");
    app.publicCommandIds.set("edge-1", "public-command");

    app.exitOnline();
    expect(app.onlineCommandIds.size).toBe(0);

    app.publicCommandIds.set("edge-1", "public-command");
    app.leavePublic();
    expect(app.publicCommandIds.size).toBe(0);
  });

  it("creates and joins private rooms with a separate participant credential", async () => {
    const app = component();
    const calls = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify(guest), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ snapshot: { roomId: "room-1", version: 1 }, participantId: "p1", reconnectCredential: "c1", invitationCode: "invite-1" }), { status: 201 }));
    await app.createPrivateRoom();
    expect(calls.mock.calls[1][0]).toContain("/api/v1/games/boxio/rooms");
    expect(JSON.parse(String((calls.mock.calls[1][1] as RequestInit).body))).toMatchObject({ selection: { kind: "classic" } });
    expect(app.onlineRoomId).toBe("room-1");
    expect(app.onlineCredential).toBe("c1");
    expect(app.onlineInvitation).toBe("invite-1");

    const joiner = component();
    joiner.onlineInvitation = "invite-1";
    const joinCalls = calls.mockReset()
      .mockResolvedValueOnce(new Response(JSON.stringify(guest), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ snapshot: { roomId: "room-1", version: 1 }, participantId: "p2", reconnectCredential: "c2" }), { status: 201 }));
    await joiner.joinPrivateRoom();
    expect(joinCalls.mock.calls[1][0]).toContain("/api/v1/games/boxio/rooms/join");
    expect(joiner.onlineParticipantId).toBe("p2");
    expect(joiner.onlineCredential).toBe("c2");
  });

  it("sends private commands and lifecycle with stable command and idempotency keys", async () => {
    const app = component();
    app.onlineGuest = guest;
    app.onlineRoomId = "room-1"; app.onlineParticipantId = "p1"; app.onlineCredential = "c1";
    app.onlineSnapshot = { roomId: "room-1", version: 2, game: { currentPlayerId: "p1", occupiedEdges: [] }, participants: [{ id: "p1" }] };
    const calls = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ snapshot: { ...app.onlineSnapshot, version: 3 } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: "disconnected" }), { status: 200 }));
    await app.onlineMove("edge-1");
    const command = JSON.parse(String((calls.mock.calls[0][1] as RequestInit).body));
    expect(command).toMatchObject({ protocolVersion: 1, participantId: "p1", credential: "c1", edgeId: "edge-1" });
    expect(command.commandId).toBeTruthy();
    await (app as any).lifecycle("private", "disconnect", "/api/v1/games/boxio/rooms/room-1", { participantId: "p1", reconnectCredential: "c1" }, "fixed-key");
    expect((calls.mock.calls[1][1] as RequestInit).headers).toMatchObject({ "Idempotency-Key": "fixed-key", "X-Boxio-Credential": "c1" });
  });

  it("covers public search, cancellation and machine continuation with common headers", async () => {
    const app = component();
    app.publicGuest = guest; app.publicSearchId = "search-1"; app.publicParticipantId = "p1"; app.publicCredential = "c1";
    const calls = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...publicSearchFixture, status: "cancelled" }), { status: 200 }));
    await app.cancelPublicSearch();
    expect(calls.mock.calls[0][0]).toContain("/api/v1/games/boxio/public/search/search-1/cancel");
    expect((calls.mock.calls[0][1] as RequestInit).headers).toMatchObject({ Authorization: "Bearer synthetic-access-token", "X-Boxio-Participant-Id": "p1", "X-Boxio-Credential": "c1" });

    calls.mockReset();
    app.publicSearchId = "search-1";
    calls.mockResolvedValueOnce(new Response(JSON.stringify({ ...publicSearchFixture, status: "matched", matchId: "m1" }), { status: 200 }));
    await app.continuePublicSearch();
    expect(calls.mock.calls.some(([url]) => String(url).includes("/continue"))).toBe(true);

    app.publicSearchId = "search-1";
    calls.mockResolvedValueOnce(new Response(JSON.stringify({ search: { status: "machine" } }), { status: 200 }));
    await app.playPublicMachine();
    expect(calls.mock.calls.some(([url]) => String(url).includes("/machine"))).toBe(true);
    expect(app.machineMode).toBe(true);
  });

  it("refreshes the authoritative snapshot after private and public REST reconnection", async () => {
    const app = component();
    app.onlineGuest = guest; app.onlineRoomId = "room-1"; app.onlineParticipantId = "p1"; app.onlineCredential = "old";
    const calls = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ participantId: "p1-new", reconnectCredential: "new", snapshot: { roomId: "room-1", version: 1 } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ snapshot: { roomId: "room-1", version: 4 } }), { status: 200 }));
    (app as any).reconnectOnline();
    await vi.waitFor(() => expect(app.onlineSnapshot?.version).toBe(4));
    expect(calls.mock.calls[1][0]).toContain("/api/v1/games/boxio/rooms/room-1");
    expect((calls.mock.calls[1][1] as RequestInit).headers).toMatchObject({ "X-Boxio-Credential": "new" });

    calls.mockReset();
    const publicApp = component();
    publicApp.publicGuest = guest; publicApp.publicMatchId = "m1"; publicApp.publicParticipantId = "p1"; publicApp.publicCredential = "old";
    const publicCalls = calls
      .mockResolvedValueOnce(new Response(JSON.stringify({ participantId: "p1-new", reconnectCredential: "new", snapshot: { matchId: "m1", version: 1 } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ matchId: "m1", version: 5, participants: [{ id: "p1-new", status: "connected" }] }), { status: 200 }));
    (publicApp as any).reconnectPublic();
    await vi.waitFor(() => expect(publicApp.publicMatch?.version).toBe(5));
    expect(publicCalls.mock.calls[1][0]).toContain("/api/v1/games/boxio/public/matches/m1");
    expect((publicCalls.mock.calls[1][1] as RequestInit).headers).toMatchObject({ "X-Boxio-Credential": "new" });
  });

  it("keeps identity stable on reconnect 403/409 and preserves one idempotency key across 503", async () => {
    const app = component();
    app.onlineGuest = guest; app.onlineRoomId = "room-1"; app.onlineParticipantId = "p1"; app.onlineCredential = "old";
    const calls = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));
    (app as any).reconnectOnline();
    await vi.waitFor(() => expect(app.onlineError).toBe("La sesión online no está autorizada."));
    expect(app.onlineParticipantId).toBe("p1");
    expect(app.onlineCredential).toBe("old");

    calls.mockReset().mockResolvedValueOnce(new Response(JSON.stringify({ error: "conflict" }), { status: 409 }));
    (app as any).reconnectOnline();
    await vi.waitFor(() => expect(app.onlineError).toBe("La reconexión terminó."));
    expect(app.onlineParticipantId).toBe("p1");
    expect(app.onlineCredential).toBe("old");

    calls.mockReset()
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "unavailable" }), { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));
    const response = await (app as any).reconnectRequest("private", "/api/v1/games/boxio/rooms/room-1", { participantId: "p1", reconnectCredential: "old" }, "stable-key");
    expect(response.status).toBe(403);
    expect(calls.mock.calls).toHaveLength(2);
    expect((calls.mock.calls[0][1] as RequestInit).headers).toMatchObject({ "Idempotency-Key": "stable-key" });
    expect((calls.mock.calls[1][1] as RequestInit).headers).toMatchObject({ "Idempotency-Key": "stable-key" });
  });

  it("does not mutate the active public reservation from stale socket generations", async () => {
    FakeSocket.last = undefined;
    const app = component(); app.publicGuest = guest; app.publicMatchId = "m1"; app.publicParticipantId = "p1";
    vi.stubGlobal("window", { location: { protocol: "https:", host: "boxio.test" } }); vi.stubGlobal("WebSocket", FakeSocket);
    let resolveTicket!: (response: Response) => void;
    const ticket = new Promise<Response>(resolve => { resolveTicket = resolve; });
    vi.spyOn(globalThis, "fetch").mockReturnValueOnce(ticket);
    app.connectPublicSocket();
    app.leavePublic();
    resolveTicket(new Response(JSON.stringify(wsTicketFixture), { status: 200 }));
    await vi.waitFor(() => expect(FakeSocket.last).toBeUndefined());
    expect(FakeSocket.last).toBeUndefined();
  });

  it("serializes all approved silhouette masks into canonical cells", () => {
    expect(SILHOUETTE_CATALOG).toHaveLength(9);
    for (const template of SILHOUETTE_CATALOG) {
      const selection = silhouetteSelection(template.id);
      expect(selection).toMatchObject({ kind: "silhouette", id: template.id });
      expect(selection.cells).toEqual(template.rows.flatMap((row, r) => [...row].flatMap((cell, column) => cell === "#" ? [{ row: r, column }] : [])));
    }
  });
});
