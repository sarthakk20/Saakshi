/**
 * Only allow same-site relative paths as post-auth redirect targets,
 * to prevent open-redirect abuse via the `next` query parameter.
 */
export function safeNextPath(next: string | null | undefined, fallback = "/households") {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
