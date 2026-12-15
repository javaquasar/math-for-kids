import { copyFile, writeFile } from "node:fs/promises";
import { base, output } from "../site.mjs";

const revision = process.env.GITHUB_SHA ?? "local";
if (!/^(local|[0-9a-f]{40})$/.test(revision)) throw new Error("Invalid build revision");
await copyFile("node_modules/@fontsource-variable/nunito/LICENSE", output + "/nunito-license.txt");
await writeFile(output + "/revision.txt", revision + "\n");
// W01 publishes the root route only. Keep the 404 independent from hydration.
await writeFile(output + "/404.html", `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · Math for Kids</title>
<style>
body{background:#fffefb;color:#192e48;font:1.2rem/1.6 system-ui;margin:0;padding:12vh 8vw}
main{max-width:32rem;margin:auto} h1{line-height:1.2} a{display:inline-block;background:#3e45ae;color:white;padding:.8em 1.2em;border-radius:1em;font-weight:700}
a:focus-visible{outline:3px solid #207180;outline-offset:5px}
</style></head>
<body><main><strong>404</strong><h1>We can’t find that page.</h1>
<p>Check the link or start again from the cover.</p>
<a href="${base}">Back to Math for Kids</a></main></body></html>\n`);
