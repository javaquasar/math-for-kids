import { LearnerSession } from "../../src/learner";
import { editions, type Edition } from "../../src/content/editions";
import { ActiveEdition } from "../../src/language";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import Home from "../../src/routes/home";

const publication = editions();
test.each(["en", "uk", "ru"] as const)("the %s shell renders a single primary heading and an initially closed topic preview", locale => {
  const edition: Edition = JSON.parse(publication.steps[publication.resources[locale].path]);
  const html = renderToStaticMarkup(
    <MemoryRouter basename="/math-for-kids" initialEntries={["/math-for-kids/"]}>
      <ActiveEdition edition={edition} open={() => undefined} cases={new Map()}><LearnerSession><Home /></LearnerSession></ActiveEdition>
    </MemoryRouter>,
  );

  expect(html.match(/<main\b/g)).toHaveLength(1);
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  const mainContent = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  const heading = mainContent?.match(/<h1\b[^>]*>(.*?)<\/h1>/)?.[1];
  expect(heading?.replace(/<[^>]+>/g, "")).toBe(edition.messages["Math for Kids"]);

  const previewButton = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g)
    ?.find((button) => button.includes(edition.messages["Preview topics"]));
  expect(previewButton).toMatch(/\baria-expanded="false"/);
  const panelId = previewButton?.match(/\baria-controls="([^"]+)"/)?.[1];
  expect(panelId).toBeTruthy();

  const panel = html.match(/<[\w-]+\b[^>]*>/g)?.find((tag) => tag.includes(`id="${panelId}"`));
  expect(panel).toMatch(/\shidden(?=[\s=>])/);
});
