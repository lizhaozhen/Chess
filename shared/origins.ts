// Which web pages may connect to the game server.
// "https://example.com" allows exactly that site; "http://localhost:*" allows any port.
export function isAllowedOrigin(origin: string | null, allowList: string): boolean {
  if (!origin) return false;
  return allowList
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .some((entry) => (entry.endsWith(':*') ? origin.startsWith(entry.slice(0, -1)) && /^\d+$/.test(origin.slice(entry.length - 1)) : origin === entry));
}
