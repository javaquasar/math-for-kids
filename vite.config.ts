import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { base, buildRevision } from "./site.mjs";
import { editions } from "./src/content/editions.ts";

const { media, generatedMedia, steps, workbook, resources } = editions();

export default defineConfig({
  base,
  define: {
    __EDITIONS__: JSON.stringify(resources),
    __WORKBOOK__: JSON.stringify(workbook),
    __BUILD_REVISION__: JSON.stringify(buildRevision()),
  },
  plugins: [
    tailwindcss(),
    reactRouter(),
    {
      name: "reviewed-workbook-media",
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          const path = request.url?.split("?")[0];
          if (!path?.startsWith(base)) return next();
          const name = path.slice(base.length);
          if (!Object.hasOwn(steps, name)) return next();
          response.writeHead(200, { "Content-Type": "application/json" }).end(steps[name]);
        });
        for (const file of media) {
          const image = generatedMedia[file] ?? readFileSync("content/" + file);
          server.middlewares.use((request, response, next) => {
            if (request.url?.split("?")[0] !== base + file) return next();
            response.writeHead(200, { "Content-Type": "image/svg+xml" }).end(image);
          });
        }
      },
    },
  ],
});
