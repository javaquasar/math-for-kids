import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("learn", "routes/workbook.tsx", { id: "learn" }),
  route("topics/:topicId", "routes/workbook.tsx", { id: "topic" }),
  route("learn/:lessonId/:stepId", "routes/workbook.tsx", { id: "lesson" }),
  route("review", "routes/workbook.tsx", { id: "review" }),
  route("review/:cardId", "routes/workbook.tsx", { id: "card" }),
  route("reference/rule/:ruleId", "routes/workbook.tsx", { id: "rule" }),
  route("reference", "routes/workbook.tsx", { id: "reference" }),
  route("reference/term/:termId", "routes/workbook.tsx", { id: "term" }),
  route("progress", "routes/workbook.tsx", { id: "progress" }),
  route("progress/skills/:key", "routes/workbook.tsx", { id: "skill" }),
  route("practice", "routes/workbook.tsx", { id: "practice" }),
  route("practice/divisibility", "routes/workbook.tsx", { id: "divisibility" }),
  route("practice/puzzles", "routes/workbook.tsx", { id: "puzzles" }),
  route("practice/library", "routes/workbook.tsx", { id: "library" }),
  route("collections/:collectionId", "routes/workbook.tsx", { id: "collection" }),
  route("problems/:problemId", "routes/workbook.tsx", { id: "problem" }),
  route("challenges", "routes/workbook.tsx", { id: "challenges" }),
  route("*", "routes/workbook.tsx", { id: "missing" }),
] satisfies RouteConfig;
