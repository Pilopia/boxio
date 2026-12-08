/** Deterministic local-only fixtures. They never call the public API. */
export const guestSessionFixture = {
  accessToken: "synthetic-access-token",
  expiresIn: 900,
  guest: { id: "guest-1", name: "Invitado" },
  sessionId: "session-1",
} as const;

export const wsTicketFixture = {
  ticket: "synthetic-ws-ticket",
  expiresIn: 30,
  resource: "/api/v1/games/boxio/public/matches/match-1",
} as const;

export const privateSnapshotFixture = {
  protocolVersion: 1,
  roomId: "room-1",
  invitationCode: "invite-1",
  status: "active",
  version: 4,
  eventSequence: 7,
  participants: [{ id: "participant-1", name: "Invitado", score: 0 }],
} as const;

export const publicSearchFixture = {
  searchId: "search-1",
  participantId: "participant-1",
  status: "searching",
  version: 1,
  createdAt: "2026-12-08T00:00:00.000Z",
  timedOut: false,
} as const;
