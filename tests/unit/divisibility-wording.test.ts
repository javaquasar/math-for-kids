import { expect, it } from "vitest";
import { groupWording } from "../../src/content/divisibility-groups-copy";
import { storyWording } from "../../src/content/divisibility-stories-copy";
import { wording } from "../../src/content/divisibility-copy";
import { labWording } from "../../src/content/divisibility-lab-copy";
import { mixedWording } from "../../src/content/divisibility-mixed-copy";

for (const [locale, minimum, all, looseLabel] of [
  ["en", /least|smallest/i, /all|every/i, "Loose counters"],
  ["uk", /щонайменше|найменш/i, /усі|всі/i, "Поза групами"],
  ["ru", /минимум|наименьш/i, /все/i, "Вне групп"],
] as const) {
  it(`D19 ${locale} keeps quantity, minimum and tile identity in stand-alone labels`, () => {
    const group = groupWording(locale);
    const story = storyWording(locale);
    const practice = wording(locale);
    for (const prompt of [group("add"), group("remove"), practice("addQ"), story("change"), story("buy"), story("save")]) {
      expect(prompt).toMatch(minimum);
    }
    for (const prompt of [practice("allQ"), practice("pickQ"), mixedWording(locale)("pick")]) {
      expect(prompt).toMatch(all);
    }
    for (const loose of [0, 1, 2, 5]) {
      const spaces = loose === 0 ? 0 : 6 - loose;
      const label = group("model", 8, 6, loose, spaces);
      expect(label).toContain(looseLabel + " · " + loose);
      expect(label.match(/\d+/g)?.map(Number)).toEqual([8, 6, loose, spaces]);
    }
    const lab = labWording(locale);
    expect(lab("mission", "4, 6")).toMatch(all);
    expect(lab("together")).toMatch(all);
    expect(lab("tile", 0, 1)).not.toBe(lab("tile", 0, 2));
    expect(lab("tile", 0, 2).match(/\d+/g)).toEqual(["2", "0"]);
  });
}
