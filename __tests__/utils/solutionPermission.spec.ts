import activitySolutions from "utils/activitySolutions.json";
import activitiesCatalog from "utils/activitiesCatalog.json";
import {
  getAllowedHostOrigins,
  isTrustedSolutionInit,
  subscribeToSolutionPermission,
} from "utils/solutionPermission";

describe("solution permission from Asgard", () => {
  const parent = {} as Window;
  const allowedOrigins = new Set(["https://asgard.example"]);

  const message = (
    data: unknown,
    origin = "https://asgard.example"
  ): MessageEvent => ({ data, origin, source: parent }) as MessageEvent;

  test("accepts only init messages from the allowed parent", () => {
    expect(
      isTrustedSolutionInit(
        message({ canViewSolution: true, type: "init" }),
        parent,
        allowedOrigins
      )
    ).toBe(true);
    expect(
      isTrustedSolutionInit(
        message(
          { canViewSolution: true, type: "init" },
          "https://evil.example"
        ),
        parent,
        allowedOrigins
      )
    ).toBe(false);
    expect(
      isTrustedSolutionInit(
        { ...message({ type: "init" }), source: {} } as MessageEvent,
        parent,
        allowedOrigins
      )
    ).toBe(false);
    expect(
      isTrustedSolutionInit(message({ type: "STATE" }), parent, allowedOrigins)
    ).toBe(false);
  });

  test("starts hidden and applies each permission update without touching progress", () => {
    const originalParent = window.parent;
    Object.defineProperty(window, "parent", {
      configurable: true,
      value: parent,
    });
    const changes: boolean[] = [];

    try {
      const unsubscribe = subscribeToSolutionPermission((value) => {
        changes.push(value);
      });
      const { origin } = window.location;

      window.dispatchEvent(
        new MessageEvent("message", {
          data: { data: { answer: "draft" }, type: "init" },
          origin,
          source: parent,
        })
      );
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { canViewSolution: true, data: "saved", type: "init" },
          origin,
          source: parent,
        })
      );
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { canViewSolution: "true", type: "init" },
          origin,
          source: parent,
        })
      );
      unsubscribe();

      expect(changes).toEqual([false, true, false]);
    } finally {
      Object.defineProperty(window, "parent", {
        configurable: true,
        value: originalParent,
      });
    }
  });

  test("includes a solution for every activity", () => {
    const activityIds = activitiesCatalog.classes.flatMap(({ activities }) =>
      activities.map(({ id }) => id)
    );

    expect(Object.keys(activitySolutions)).toHaveLength(activityIds.length);
    expect(activityIds.every((id) => id in activitySolutions)).toBe(true);
    expect(
      Object.values(activitySolutions).every((steps) => steps.length > 0)
    ).toBe(true);
    expect(getAllowedHostOrigins().has(window.location.origin)).toBe(true);
  });

  test("reads exact configured HTTP origins", () => {
    const previous = process.env.NEXT_PUBLIC_ASGARD_ORIGINS;
    process.env.NEXT_PUBLIC_ASGARD_ORIGINS =
      "https://asgard.example/path, http://localhost:3001, mailto:bad@example.com";

    try {
      const origins = getAllowedHostOrigins();

      expect(origins.has("https://asgard.example")).toBe(true);
      expect(origins.has("http://localhost:3001")).toBe(true);
      expect(origins.has("https://other.asgard.example")).toBe(false);
      expect(origins.has("mailto:bad@example.com")).toBe(false);
    } finally {
      if (previous === undefined) {
        delete process.env.NEXT_PUBLIC_ASGARD_ORIGINS;
      } else {
        process.env.NEXT_PUBLIC_ASGARD_ORIGINS = previous;
      }
    }
  });
});
