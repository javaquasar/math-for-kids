export function gradeWorkshopSet(expected: readonly number[], answers: readonly number[], none: boolean) {
  const distinct = new Set(answers);
  const extra = answers.filter(answer => !expected.includes(answer));
  const missing = expected.filter(answer => !distinct.has(answer));
  const kind = none && answers.length ? "conflicting"
    : !none && !answers.length ? "blank"
    : distinct.size !== answers.length ? "duplicate"
    : extra.length ? "extra" : missing.length ? "missing" : "right";
  return { kind, extra, missing } as const;
}
