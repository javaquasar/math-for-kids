import type { Config } from "@react-router/dev/config";
import { base } from "./site.mjs";

export default {
  appDirectory: "src",
  basename: base,
  ssr: false,
} satisfies Config;
