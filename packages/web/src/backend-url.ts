// Pages uses the existing public reverse proxy. Local development and the legacy
// deployment keep their same-origin API contract.
export function apiUrl(path: string): string {
  if (typeof window === "undefined") return path;
  const host = window.location.hostname?.toLowerCase();
  return host === "pilopia.com" || host === "www.pilopia.com" || host === "pilopia.github.io"
    ? "https://boxio.silverman.pro" + path : path;
}

export function socketUrl(path: string): string {
  const endpoint = apiUrl(path);
  if (endpoint.startsWith("https://")) return endpoint.replace(/^https:/, "wss:");
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}${endpoint}`;
}
