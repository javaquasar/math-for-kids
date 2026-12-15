import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { base } from "./site.mjs";
import { publication } from "./src/content/publication.ts";

const { media, workbook } = publication();

export default defineConfig({
  base,
  define: { __WORKBOOK__: JSON.stringify(workbook) },
  plugins: [
    tailwindcss(),
    reactRouter(),
    {
      name: "reviewed-workbook-media",
      configureServer(server) {
        for (const file of media) {
          const image = readFileSync("content/" + file);
          server.middlewares.use((request, response, next) => {
            if (request.url?.split("?")[0] !== base + file) return next();
            response.writeHead(200, { "Content-Type": "image/svg+xml" }).end(image);
          });
        }
      },
    },
  ],
});
