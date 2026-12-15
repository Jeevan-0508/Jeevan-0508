#!/usr/bin/env node
import { readFile } from "node:fs/promises";

const readme = process.argv[process.argv.indexOf("--readme") + 1] || "README.md";
const content = await readFile(readme, "utf8");
const urls = [...content.matchAll(/https?:\\/\\/[^\\s)>"']+/g)].map((match) => match[0].replace(/[.,;]+$/, ""));
const unique = [...new Set(urls)];
const failures = [];
for (const url of unique) {
  const response = await fetch(url, { method: "GET", redirect: "follow" });
  if (!response.ok) failures.push({ url, status: response.status });
  console.log(\`\${response.status} \${url}\`);
}
if (failures.length) {
  console.error(JSON.stringify({ failures }, null, 2));
  process.exit(1);
}
console.log(\`Checked \${unique.length} links.\`);
