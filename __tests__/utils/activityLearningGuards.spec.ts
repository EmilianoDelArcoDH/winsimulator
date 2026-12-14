import {
  saveActivityAnswers,
  trackActivityEvent,
  validateActivity,
} from "utils/activityRuntime";

jest.mock("utils/pg-events", () => ({ sendActivityPgEvent: jest.fn() }));

const check = (activityId: string, checkId: string): boolean =>
  validateActivity(activityId, "es").results.find((result) => result.checkId === checkId)?.passed || false;

const command = (activityId: string, value: string, output?: string[], cwd = "/repo"): void => {
  trackActivityEvent({ activityId, command: value, cwd, output, type: "commandExecuted" });
};

describe("guards against superficial activity completion", () => {
  beforeEach(() => window.localStorage.clear());

  test("remote workflow rejects commands out of order or an unchanged save", () => {
    const id = "sch_git_c04_a04";
    command(id, "git pull");
    command(id, "git status");
    trackActivityEvent({ activityId: id, content: "<!doctype html>\n<html><body><h1>Flujo remoto completo</h1></body></html>\n", path: "/repo/index.html", type: "fileSaved" });
    command(id, "git add index.html");
    command(id, 'git commit -m "Update remote workflow"');
    command(id, "git push");
    expect(check(id, "c04_a04_pull_before_push")).toBe(false);
  });

  test.each(["sch_git_c04_a06", "sch_git_c04_a07"])("%s rejects a pull without inspecting the updated CSS", (id) => {
    const cwd = "/css-pull-lab";
    command(id, "git pull", ["Already up to date."], cwd);
    command(id, "cat styles.css", ["h1 { color: blue; }"], cwd);
    expect(check(id, id === "sch_git_c04_a06" ? "c04_a06_css_inspected" : "c04_a07_css_inspected")).toBe(false);
  });

  test("Pages checklist alone does not prove the site worked", () => {
    const id = "sch_pages_c01_a04";
    trackActivityEvent({ activityId: id, type: "pagesPublished", url: "https://estudiante.pages.dev/pages-c01-a04" });
    trackActivityEvent({ activityId: id, imagesLoaded: false, kind: "loaded", path: "/Users/Public/Pages/pages-c01-a04/index.html", stylesApplied: true, type: "browserInteraction", url: "https://estudiante.pages.dev/pages-c01-a04" });
    expect(check(id, "pages_c01_a04_site_inspected")).toBe(false);
  });

  test("a published URL does not prove that the demo button worked", () => {
    const id = "sch_pages_c03_a01";
    trackActivityEvent({ activityId: id, type: "pagesPublished", url: "https://estudiante.pages.dev/demo-final" });
    expect(check(id, "final_interaction_verified")).toBe(false);
  });

  test("a long but generic explanation is rejected", () => {
    const id = "sch_git_c03_a04";
    saveActivityAnswers(id, { queCambio: "This is a very long explanation that says absolutely nothing specific about the commit." });
    expect(check(id, "c03_a04_explanation_min")).toBe(false);
  });
});
