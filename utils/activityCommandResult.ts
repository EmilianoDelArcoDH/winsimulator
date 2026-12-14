const FAILURE_OUTPUT =
  /^(?:fatal:|error:|usage:|Uso:|Could not find HEAD\.|git is not available:|(?:cd|cat|ls|rm|cp|mv):.*(?:No such file|Not a directory)|.*: comando no encontrado)/i;

export const activityCommandSucceeded = (
  command: string,
  output: string[]
): boolean => {
  const isCommit = /^\s*git commit\b/i.test(command);
  const isDiff = /^\s*git diff\b/i.test(command);

  return !output.some((line) => {
    const normalizedLine = line?.trim() || "";

    return (
      FAILURE_OUTPUT.test(normalizedLine) ||
      (isCommit && /^nothing to commit\b/i.test(normalizedLine)) ||
      (isDiff &&
        (normalizedLine === "No unstaged changes to show." ||
          normalizedLine === "No differences"))
    );
  });
};
