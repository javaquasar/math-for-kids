import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { base } from "./site.mjs";

export default defineConfig({ base, plugins: [reactRouter()] });
