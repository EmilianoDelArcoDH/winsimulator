import {
  getActivityById,
  trackActivityEvent,
  validateActivity,
} from "utils/activityRuntime";

describe("Spanish activity copy", () => {
  beforeEach(() => window.localStorage.clear());

  test.each([
    ["sch_publish_c01_a05", "checklist-previo.txt"],
    ["sch_pages_c01_a04", "checklist-post-publicacion.txt"],
  ])("the corrected checklist in %s remains valid", (activityId, filename) => {
    const activity = getActivityById(activityId, "es");
    const workspace = activity?.data.workspace as {
      files: { content: string; path: string }[];
    };
    const file = workspace.files.find(({ path }) => path.endsWith(filename));

    expect(file).toBeDefined();
    trackActivityEvent({
      activityId,
      content: file?.content.replaceAll("[ ]", "[x]") || "",
      path: file?.path || "",
      type: "fileSaved",
    });
    if (activityId === "sch_pages_c01_a04") {
      trackActivityEvent({
        activityId,
        type: "pagesPublished",
        url: "https://estudiante.pages.dev/pages-c01-a04",
      });
      trackActivityEvent({ activityId, type: "browserInteraction", kind: "loaded", url: "https://estudiante.pages.dev/pages-c01-a04", path: "/Users/Public/Pages/pages-c01-a04/index.html", imagesLoaded: true, stylesApplied: true });
      trackActivityEvent({ activityId, type: "browserInteraction", kind: "linked", url: "https://estudiante.pages.dev/pages-c01-a04", path: "/Users/Public/Pages/pages-c01-a04/index.html" });
    }

    expect(validateActivity(activityId, "es").completed).toBe(true);
  });
});
