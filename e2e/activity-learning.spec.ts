import { expect, test } from "@playwright/test";

test.setTimeout(90_000);

type BrowserEvent = { after?: string; before?: string; kind: string };
type CommandEvent = { command: string; output?: string[] };

test("the published review site loads its assets and records a tested link", async ({ page }) => {
  const id = "sch_pages_c01_a04";
  await page.goto(`/?app=Activities&activityId=${id}&lang=es`);
  await page.getByText("Verificar que la URL publicada funciona").first().waitFor();
  await page.goto(`/?app=GitBash&activityId=${id}&lang=es`);
  const terminal = page.locator('[data-tour="gitbash-input"]');
  await terminal.fill("pages publish pages-c01-a04");
  await terminal.press("Enter");
  const publishedPage = page.frameLocator("iframe");
  await expect(publishedPage.getByRole("link", { name: "Inicio" })).toBeVisible();
  await expect.poll(() => publishedPage.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(publishedPage.locator("body")).toHaveCSS("background-color", "rgb(250, 250, 250)");
  await publishedPage.getByRole("link", { name: "Inicio" }).click();
  await expect.poll(() => page.evaluate((activityId) => {
    const telemetry = JSON.parse(localStorage.getItem(`winsim_activity_telemetry_${activityId}`) || "{}") as { browserEvents?: BrowserEvent[] };
    return telemetry.browserEvents?.map(({ kind }) => kind) || [];
  }, id)).toContain("linked");
});

test("the final demo records a real local button interaction", async ({ page }) => {
  const id = "sch_pages_c03_a01";
  await page.goto(`/?app=Activities&activityId=${id}&lang=es`);
  await page.getByText("Crear, publicar y actualizar una web funcional").first().waitFor();
  await page.goto(`/?app=Browser&activityId=${id}&lang=es&url=${encodeURIComponent("/Users/Public/Desktop/demo-final/index.html")}`);
  const preview = page.frameLocator("iframe");
  await expect(preview.locator("#action-button")).toBeVisible();
  await preview.locator("#action-button").click();
  await expect(preview.locator("#status-message")).toHaveText("La interacción funciona correctamente.");
  await expect.poll(() => page.evaluate((activityId) => {
    const telemetry = JSON.parse(localStorage.getItem(`winsim_activity_telemetry_${activityId}`) || "{}") as { browserEvents?: BrowserEvent[] };
    return telemetry.browserEvents?.some(({ kind, before, after }) => kind === "clicked" && before !== after) || false;
  }, id)).toBe(true);
});

test("the pull lab shows the downloaded CSS and records its inspection", async ({ page }) => {
  const id = "sch_git_c04_a06";
  await page.goto(`/?app=Activities&activityId=${id}&lang=es`);
  await page.getByText("Lab: solo pull").first().waitFor();
  await page.goto(`/?app=GitBash&activityId=${id}&lang=es`);
  const terminal = page.locator('[data-tour="gitbash-input"]');
  await terminal.fill("git pull");
  await terminal.press("Enter");
  await expect(page.getByText(/Fast-forward/)).toBeVisible();
  await terminal.fill("cat styles.css");
  await terminal.press("Enter");
  await expect(page.getByText(/backdrop-filter/)).toBeVisible();
  const commands = await page.evaluate((activityId) => {
    const telemetry = JSON.parse(localStorage.getItem(`winsim_activity_telemetry_${activityId}`) || "{}") as { commands?: CommandEvent[] };
    return telemetry.commands || [];
  }, id);
  expect(commands.some(({ command, output }) => command === "git pull" && output?.some((line) => line?.includes("styles.css")))).toBe(true);
  expect(commands.some(({ command, output }) => command === "cat styles.css" && output?.some((line) => line?.includes("backdrop-filter")))).toBe(true);
});

test("the clone and pull lab updates CSS in the cloned repository", async ({ page }) => {
  const id = "sch_git_c04_a07";
  await page.goto(`/?app=Activities&activityId=${id}&lang=es`);
  await page.getByText("Lab: clone + pull").first().waitFor();
  await page.goto(`/?app=GitBash&activityId=${id}&lang=es`);
  const terminal = page.locator('[data-tour="gitbash-input"]');
  await terminal.fill("git clone https://github.com/winsim-labs/css-pull-lab.git");
  await terminal.press("Enter");
  await expect(page.getByText("Cloning into 'css-pull-lab'...")).toBeVisible();
  await terminal.fill("cd css-pull-lab");
  await terminal.press("Enter");
  await expect(page.getByText(/MINGW64 \/git-labs\/css-pull-lab\$/).last()).toBeVisible();
  await terminal.fill("git pull");
  await terminal.press("Enter");
  await expect(page.getByText("Fast-forward")).toBeVisible();
  await terminal.fill("cat styles.css");
  await terminal.press("Enter");
  await expect(page.getByText(/backdrop-filter/)).toBeVisible();
  const commands = await page.evaluate((activityId) => {
    const telemetry = JSON.parse(localStorage.getItem(`winsim_activity_telemetry_${activityId}`) || "{}") as { commands?: CommandEvent[] };
    return telemetry.commands || [];
  }, id);
  expect(commands.some(({ command, output }) => command === "git pull" && output?.some((line) => line?.includes("Fast-forward")))).toBe(true);
});

test("the remote workflow starts with its configured origin", async ({ page }) => {
  const id = "sch_git_c04_a04";
  await page.goto(`/?app=Activities&activityId=${id}&lang=es`);
  await page.getByText("Flujo completo con remoto").first().waitFor();
  await page.goto(`/?app=GitBash&activityId=${id}&lang=es`);
  const terminal = page.locator('[data-tour="gitbash-input"]');
  await terminal.fill("git remote -v");
  await terminal.press("Enter");
  await expect(page.getByText(/remote-workflow\.git/).first()).toBeVisible();
  await terminal.fill("git pull");
  await terminal.press("Enter");
  await expect(page.getByText("Already up to date.")).toBeVisible();
});
