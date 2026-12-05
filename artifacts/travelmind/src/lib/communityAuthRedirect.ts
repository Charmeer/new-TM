/**
 * In-memory return-path store for sending logged-out Community visitors to /auth
 * and returning them to their exact Community page right after signing in.
 * Uses memory only (never localStorage or sessionStorage).
 */

let pendingReturnPath: string | null = null;

export function setCommunityAuthReturnPath(path: string): void {
  if (path.startsWith("/") && !path.startsWith("//")) {
    pendingReturnPath = path;
  }
}

export function peekCommunityAuthReturnPath(): string | null {
  return pendingReturnPath;
}

export function consumeCommunityAuthReturnPath(): string | null {
  const target = pendingReturnPath;
  pendingReturnPath = null;
  return target;
}
