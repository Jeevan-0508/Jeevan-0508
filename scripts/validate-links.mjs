#!/usr/bin/env node
import { readFile } from 'node:fs/promises';

const readmeIndex = process.argv.indexOf('--readme');
const readme = readmeIndex >= 0 ? (process.argv[readmeIndex + 1] || 'README.md') : 'README.md';
const content = await readFile(readme, 'utf8');
const urls = [...content.matchAll(/https?:\/\/[^\s)>"']+/g)].map((match) => match[0].replace(/[.,;]+$/, ''));
const unique = [...new Set(urls)];
const failures = [];
const deferred = [];
for (const url of unique) {
  const response = await fetch(url, { method: 'GET', redirect: 'follow' });
  const antiBot = url.includes('linkedin.com') && [405, 999].includes(response.status);
  if (!response.ok && !antiBot) failures.push({ url, status: response.status });
  if (antiBot) deferred.push({ url, status: response.status, reason: 'LinkedIn anti-bot response; browser verification required' });
  console.log(response.status + ' ' + url + (antiBot ? ' (deferred)' : ''));
}
if (failures.length) { console.error(JSON.stringify({ failures, deferred }, null, 2)); process.exit(1); }
console.log(JSON.stringify({ checked: unique.length, deferred }, null, 2));