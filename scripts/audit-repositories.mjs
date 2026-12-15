#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';

const owner = process.env.GITHUB_OWNER || 'Jeevan-0508';
const token = process.env.GITHUB_TOKEN || '';
const outputIndex = process.argv.indexOf('--output');
const output = outputIndex >= 0 ? (process.argv[outputIndex + 1] || 'data/repository-audit.json') : 'data/repository-audit.json';
const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
if (token) headers.authorization = 'Bearer ' + token;

async function request(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error('GitHub API ' + response.status + ' for ' + url);
  return response.json();
}

const repositories = [];
for (let page = 1; page <= 10; page += 1) {
  const pageItems = await request('https://api.github.com/users/' + encodeURIComponent(owner) + '/repos?per_page=100&page=' + page + '&sort=updated');
  repositories.push(...pageItems);
  if (pageItems.length < 100) break;
}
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