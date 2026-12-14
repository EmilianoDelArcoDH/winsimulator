import { activityCommandSucceeded } from "utils/activityCommandResult";

describe("activity command results", () => {
  test("a failed push cannot count as successful", () => {
    expect(
      activityCommandSucceeded("git push", [
        "fatal: 'origin' does not appear to be a git repository",
      ])
    ).toBe(false);
  });

  test("a clean status remains a successful command", () => {
    expect(
      activityCommandSucceeded("git status", [
        "nothing to commit, working tree clean",
      ])
    ).toBe(true);
  });

  test("an empty commit or diff does not satisfy activity steps", () => {
    expect(
      activityCommandSucceeded("git commit -m test", ["nothing to commit"])
    ).toBe(false);
    expect(
      activityCommandSucceeded("git diff", ["No unstaged changes to show."])
    ).toBe(false);
  });
});
