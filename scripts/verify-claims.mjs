#!/usr/bin/env node
import { readFile } from "node:fs/promises";

const claims = JSON.parse(await readFile("data/verified-achievements.json", "utf8"));
const invalid = claims.claims.filter((claim) =>
  claim.publishable && !claim.source ||
  claim.publishable && !["verified", "verified-with-boundary"].includes(claim.status)
);
if (invalid.length) {
  console.error(JSON.stringify({ invalid }, null, 2));
  process.exit(1);
}
const forbidden = claims.claims.filter((claim) => claim.publishable && /innovator of the year/i.test(claim.claim));
if (forbidden.length) {
  console.error("Unverified award claim must not be publishable.");
  process.exit(1);
}
console.log(\`Verified \${claims.claims.length} claim records; publishable claims have sources and boundaries.\`);
