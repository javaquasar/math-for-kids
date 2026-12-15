import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import Home from "../../src/routes/home";

test("the shell renders a single main heading and an initially closed topic preview", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter basename="/math-for-kids" initialEntries={["/math-for-kids/"]}>
      <Home />
    </MemoryRouter>,
  );

  expect(html.match(/<main\b/g)).toHaveLength(1);
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  const mainContent = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  const heading = mainContent?.match(/<h1\b[^>]*>(.*?)<\/h1>/)?.[1];
  expect(heading?.replace(/<[^>]+>/g, "")).toBe("Math for Kids");

  const previewButton = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g)
    ?.find((button) => button.includes("Preview topics"));
  expect(previewButton).toMatch(/\baria-expanded="false"/);
  const panelId = previewButton?.match(/\baria-controls="([^"]+)"/)?.[1];
  expect(panelId).toBeTruthy();

  const panel = html.match(/<[\w-]+\b[^>]*>/g)?.find((tag) => tag.includes(`id="${panelId}"`));
  expect(panel).toMatch(/\shidden(?=[\s=>])/);
});
