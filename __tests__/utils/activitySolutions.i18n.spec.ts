import catalog from "utils/activitiesCatalog.json";
import translations from "utils/activitySolutionTranslations.json";
import solutions from "utils/activitySolutions.json";

const activityIds = catalog.classes.flatMap(({ activities }) =>
  activities.map(({ id }) => id)
);

describe("localized activity solutions", () => {
  test.each(["en", "pt"] as const)(
    "every activity has a complete %s solution",
    (language) => {
      expect(Object.keys(translations[language]).sort()).toEqual(
        [...activityIds].sort()
      );
      activityIds.forEach((activityId) => {
        const steps =
          translations[language][
            activityId as keyof (typeof translations)["en"]
          ];

        expect(steps.length).toBeGreaterThan(0);
        expect(steps.every((step) => step.trim().length > 0)).toBe(true);
      });
    }
  );

  test("Spanish solutions cover the same activities", () => {
    expect(Object.keys(solutions).sort()).toEqual([...activityIds].sort());
  });

  test.each(["es", "en", "pt"] as const)(
    "the %s Pages solution follows the current publish and push sequence",
    (language) => {
      const steps =
        language === "es"
          ? solutions.sch_pages_c02_a03
          : translations[language].sch_pages_c02_a03;
      const instructions = steps.join(" ");

      expect(instructions).toContain("pages publish ciclo-pages");
      expect(instructions).toContain("git add index.html");
      expect(instructions).toContain("git push");
      expect(instructions).not.toContain("git init");
    }
  );
});
