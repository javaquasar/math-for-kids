import type { LibraryLevel, LibraryProblem, LibraryTopic } from "./library";
import type { Locale } from "./publication";
import { isInteractiveLibraryProblem } from "./library-models";
import { libraryQuestionPreview } from "./library-recall-words";
import { isFoundationLibraryProblem } from "./library-related";
import { hasLibrarySubject, readLibrarySubject, type LibrarySubject } from "./library-subjects";

export type LibraryFilters = {
  queries: Partial<Record<Locale, string>>;
  topic: LibraryTopic | "";
  level: LibraryLevel | "";
  pictures: "" | "with" | "without";
  activity?: "" | "interactive" | "foundation";
  subject?: LibrarySubject | "";
};

export const blankLibraryFilters: LibraryFilters = { queries: {}, topic: "", level: "", pictures: "" };

export function clearLibraryFilters(filters: LibraryFilters, locale: Locale): LibraryFilters {
  return {
    ...filters, ...blankLibraryFilters, activity: "", subject: "",
    queries: { ...filters.queries, [locale]: "" },
  };
}

export function findLibraryProblems(
  problems: LibraryProblem[], filters: LibraryFilters, topics: Record<LibraryTopic, string>, locale: Locale,
) {
  return searchLibraryCatalogue(problems, filters, topics, locale).results;
}

export function searchLibraryCatalogue(
  problems: LibraryProblem[], filters: LibraryFilters, topics: Record<LibraryTopic, string>, locale: Locale,
) {
  const clean = (value: string) => value.normalize("NFC").toLocaleLowerCase(locale).replace(/[\u2019\u02BC]/gu, "'");
  const query = clean(filters.queries[locale]?.trim() ?? "");
  const number = /^m?0*([0-9]+)$/.exec(query)?.[1];
  const tokens = query.split(/\s+/);
  const subject = readLibrarySubject(filters.subject);
  function matchesQuery(item: LibraryProblem, question: string | undefined) {
    if (!query) return true;
    if (number) return item.id === "M" + number.padStart(3, "0");
    const text = clean([item.id, topics[item.topic], question].join(" "));
    return tokens.every(token => text.includes(token));
  }
  const available = problems.filter(item => {
    if (filters.topic && filters.topic !== item.topic) return false;
    if (subject && !hasLibrarySubject(item.id, subject)) return false;
    if (filters.level && filters.level !== item.level) return false;
    if (filters.pictures && Boolean(item.figure) !== (filters.pictures === "with")) return false;
    return matchesQuery(item, item.question);
  });
  const interactive = filters.activity === "interactive";
  const results = interactive ? available.filter(isInteractiveLibraryProblem)
    : filters.activity === "foundation" ? available.filter(item => isFoundationLibraryProblem(item.id)) : available;
  // The advice itself must not confirm a match found only in a protected question.
  const canShowAllActivities = interactive && !results.length && available.some(item =>
    matchesQuery(item, libraryQuestionPreview(item.id, locale, item.question)));
  return { results, firstWithoutActivity: canShowAllActivities ? available[0] : undefined };
}
