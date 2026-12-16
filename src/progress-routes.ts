// Opaque public keys are independent of lesson order, translations and answer text.
export const skillPaths = {
  C01: "/progress/skills/s01", C02: "/progress/skills/s02", C03: "/progress/skills/s03",
  C04: "/progress/skills/s04", C05: "/progress/skills/s05", C06: "/progress/skills/s06",
  C07: "/progress/skills/s07", C08: "/progress/skills/s08", C09: "/progress/skills/s09",
  C10: "/progress/skills/s10", C11: "/progress/skills/s11", C12: "/progress/skills/s12",
  C13: "/progress/skills/s13", C14: "/progress/skills/s14", C15: "/progress/skills/s15",
} as const;

export const progressRoutes = ["/progress", ...Object.values(skillPaths)];
export function skillPath(id: string) {
  return Object.hasOwn(skillPaths, id) ? skillPaths[id as keyof typeof skillPaths] : "/progress";
}
