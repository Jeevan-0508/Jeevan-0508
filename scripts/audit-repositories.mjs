#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';

import { pathToFileURL } from 'node:url';
import { setTimeout as sleepDefault } from 'node:timers/promises';

const MAX_RETRY_WAIT_MS = 120_000;

export async function request(url, { token = '', fetchImpl = fetch, sleep = sleepDefault, now = Date.now } = {}) {
  const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
  if (token) headers.authorization = 'Bearer ' + token;
  let waited = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetchImpl(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30_000) });
    if (response.ok) return response.json();
    const retryAfter = response.headers.get('retry-after');
    const exhausted = response.headers.get('x-ratelimit-remaining') === '0';
    let secondary = false;
    if (response.status === 403 && !exhausted && retryAfter === null) {
      try { secondary = /secondary rate limit/i.test((await response.json()).message || ''); } catch { /* do not log API bodies */ }
    }
    const limited = response.status === 429 || response.status === 403 && (exhausted || retryAfter !== null || secondary);
    if (!limited) throw new Error('GitHub API ' + response.status + ' for repository listing; ' + (token ? 'authenticated request' : 'unauthenticated request (set GITHUB_TOKEN)'));
    let delay = 60_000 * (2 ** attempt);
    if (retryAfter !== null && /^\d+$/.test(retryAfter)) delay = Number(retryAfter) * 1000;
    if (exhausted) {
      const reset = response.headers.get('x-ratelimit-reset');
      if (reset && /^\d+$/.test(reset)) delay = Math.max(retryAfter !== null ? delay : 0, Number(reset) * 1000 - now() + 1000);
    }
    delay = Math.max(1000, delay);
    if (attempt === 2 || !Number.isFinite(delay) || waited + delay > MAX_RETRY_WAIT_MS) throw new Error('GitHub API ' + response.status + ' rate limit; retry budget exhausted (refresh not written)');
    waited += delay;
    await sleep(delay);
  }
}

export async function collectRepositories(owner, options = {}) {
  const repositories = [];
  for (let page = 1; page <= 10; page += 1) {
    const pageItems = await request('https://api.github.com/users/' + encodeURIComponent(owner) + '/repos?per_page=100&page=' + page + '&sort=updated', options);
    if (!Array.isArray(pageItems) || pageItems.length > 100) throw new Error('GitHub API returned invalid repository list');
    repositories.push(...pageItems);
    if (pageItems.length < 100) return repositories;
  }
  throw new Error('GitHub API repository pagination exceeds limit; refresh not written');
}

async function main() {
  const owner = process.env.GITHUB_OWNER || 'Jeevan-0508';
  const token = process.env.GITHUB_TOKEN || '';
  if (process.env.GITHUB_ACTIONS === 'true' && !token) throw new Error('GITHUB_TOKEN is required for scheduled profile evidence refresh');
  const outputIndex = process.argv.indexOf('--output');
  const output = outputIndex >= 0 ? (process.argv[outputIndex + 1] || 'data/repository-audit.json') : 'data/repository-audit.json';
  const repositories = await collectRepositories(owner, { token });
const document = {
  generated_at: new Date().toISOString(),
  owner,
  source: 'GitHub REST API /users/{owner}/repos',
  repositories: repositories.map((repo) => ({
    name: repo.name, full_name: repo.full_name, html_url: repo.html_url, visibility: repo.visibility,
    archived: repo.archived, default_branch: repo.default_branch, description: repo.description,
    homepage: repo.homepage, language: repo.language, size_kb: repo.size, updated_at: repo.updated_at,
    pushed_at: repo.pushed_at, topics: repo.topics || [], license: repo.license?.spdx_id || null,
    profile_candidate: repo.visibility === 'public' && !repo.archived
  }))
};
await writeFile(output, JSON.stringify(document, null, 2) + '\n', 'utf8');
console.log('Wrote ' + document.repositories.length + ' repositories to ' + output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
