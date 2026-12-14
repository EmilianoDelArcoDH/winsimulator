export type SolutionInitMessage = {
  canViewSolution?: unknown;
  data?: unknown;
  type: "init";
};

export const getAllowedHostOrigins = (): Set<string> => {
  const origins = new Set<string>();

  if (typeof window === "undefined") return origins;

  origins.add(window.location.origin);

  for (const value of (process.env.NEXT_PUBLIC_ASGARD_ORIGINS || "").split(
    ","
  )) {
    try {
      const url = new URL(value);

      if (url.protocol === "https:" || url.protocol === "http:") {
        origins.add(url.origin);
      }
    } catch {
      // Ignore empty or invalid configuration entries.
    }
  }

  return origins;
};

export const isTrustedSolutionInit = (
  event: MessageEvent<unknown>,
  parent: Window,
  allowedOrigins: Set<string>
): event is MessageEvent<SolutionInitMessage> =>
  event.source === parent &&
  allowedOrigins.has(event.origin) &&
  event.data !== null &&
  typeof event.data === "object" &&
  !Array.isArray(event.data) &&
  "type" in event.data &&
  event.data.type === "init";

export const subscribeToSolutionPermission = (
  onPermissionChange: (canViewSolution: boolean) => void
): (() => void) => {
  if (typeof window === "undefined" || window.parent === window) {
    return () => {
      // No listener was installed.
    };
  }

  const allowedOrigins = getAllowedHostOrigins();
  const onMessage = (event: MessageEvent): void => {
    if (!isTrustedSolutionInit(event, window.parent, allowedOrigins)) return;

    onPermissionChange(event.data.canViewSolution === true);
  };

  window.addEventListener("message", onMessage);

  return () => window.removeEventListener("message", onMessage);
};
