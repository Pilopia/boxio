export const PRODUCTION_API_ORIGIN = "https://api.pilopia.com";
export const PRODUCTION_SOCKET_ORIGIN = "wss://api.pilopia.com";

export type BackendOrigins = Readonly<{
  apiOrigin?: string;
  socketOrigin?: string;
}>;

function origin(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Resolves the common API explicitly. Tests may inject a port-free origin. */
export function backendOrigins(overrides: BackendOrigins = {}): Required<BackendOrigins> {
  return {
    apiOrigin: origin(overrides.apiOrigin ?? PRODUCTION_API_ORIGIN),
    socketOrigin: origin(overrides.socketOrigin ?? PRODUCTION_SOCKET_ORIGIN),
  };
}

export function apiUrl(path: string, overrides: BackendOrigins = {}): string {
  return `${backendOrigins(overrides).apiOrigin}/${path.replace(/^\/+/, "")}`;
}

export function socketUrl(path: string, overrides: BackendOrigins = {}): string {
  return `${backendOrigins(overrides).socketOrigin}/${path.replace(/^\/+/, "")}`;
}
