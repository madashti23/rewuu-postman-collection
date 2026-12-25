#!/usr/bin/env node
// Validates the rewuu Postman package before it is pushed or published.
//
// Checks:
//   1. The collection is valid JSON and declares Postman Collection v2.1.0.
//   2. Required info, variables and the three API requests are present and
//      match the OpenAPI spec (base URL, bearer auth, paths, methods).
//   3. The environment is a clean template: baseUrl set, rewuuApiKey empty.
//   4. Required docs exist and README has the required public links/strings.
//   5. No secret or credential is committed anywhere in the repo.
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

// --- 1 & 2. collection ------------------------------------------------------
let collection = null;
try {
  collection = JSON.parse(await readFile(join(root, 'rewuu-feedback-forms.postman_collection.json'), 'utf8'));
} catch (error) {
  failures.push(`collection: invalid JSON: ${error.message}`);
}

if (collection) {
  check(
    collection?.info?.schema === 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    'collection: info.schema must be the Postman Collection v2.1.0 schema URL',
  );
  check(collection?.info?.name === 'Rewuu Feedback Forms API', 'collection: info.name must be "Rewuu Feedback Forms API"');
  check(typeof collection?.info?.description === 'string' && collection.info.description.includes('Rewuu Feedback Forms'), 'collection: info.description must mention Rewuu Feedback Forms');
  check(typeof collection?.info?._postman_id === 'string' && /^[0-9a-f-]{36}$/i.test(collection.info._postman_id), 'collection: info._postman_id must be a UUID');
  check(collection?.auth?.type === 'bearer', 'collection: auth.type must be bearer');
  const bearer = collection?.auth?.bearer?.find?.((entry) => entry.key === 'token');
  check(bearer?.value === '{{rewuuApiKey}}', 'collection: bearer token must be {{rewuuApiKey}}');

  const vars = Object.fromEntries((collection.variable ?? []).map((v) => [v.key, v.value]));
  check(vars.baseUrl === 'https://rewuu.com/api/rest/v1', 'collection: variable baseUrl must be https://rewuu.com/api/rest/v1');
  check(vars.rewuuApiKey === '', 'collection: variable rewuuApiKey must be an empty placeholder');

  const requests = [];
  const walk = (items) => {
    for (const item of items ?? []) {
      if (Array.isArray(item.item)) walk(item.item);
      if (item.request) requests.push(item);
    }
  };
  walk(collection.item);

  const find = (name) => requests.find((r) => r.name === name);
  const list = find('List conversations');
  const getOne = find('Get one conversation');
  const sendEvent = find('Send an event');

  check(Boolean(list), 'collection: missing request "List conversations"');
  check(Boolean(getOne), 'collection: missing request "Get one conversation"');
  check(Boolean(sendEvent), 'collection: missing request "Send an event"');

  if (list) {
    check(list.request.method === 'GET', 'List conversations: method must be GET');
    check(list.request.url?.raw === '{{baseUrl}}/conversations', 'List conversations: url.raw must be {{baseUrl}}/conversations');
    check(Array.isArray(list.request.url?.query), 'List conversations: query parameters must be present');
    const q = (list.request.url?.query ?? []).map((p) => p.key);
    for (const key of ['form_id', 'since', 'limit', 'cursor']) check(q.includes(key), `List conversations: query parameter "${key}" must be present`);
  }
  if (getOne) {
    check(getOne.request.method === 'GET', 'Get one conversation: method must be GET');
    check(/^\{\{baseUrl\}\}\/conversations\/\{\{[A-Za-z0-9_]+\}\}$/.test(getOne.request.url?.raw ?? ''), 'Get one conversation: url.raw must be {{baseUrl}}/conversations/{{conversationId}}');
  }
  if (sendEvent) {
    check(sendEvent.request.method === 'POST', 'Send an event: method must be POST');
    check(sendEvent.request.url?.raw === '{{baseUrl}}/events', 'Send an event: url.raw must be {{baseUrl}}/events');
    check(sendEvent.request.body?.mode === 'raw', 'Send an event: body.mode must be raw');
    let body = null;
    try {
      body = JSON.parse(sendEvent.request.body?.raw ?? '');
    } catch {
      failures.push('Send an event: body.raw must be valid JSON');
    }
    if (body) {
      for (const key of ['form_id', 'type', 'details']) check(Object.hasOwn(body, key), `Send an event: body must include "${key}"`);
    }
    const headers = (sendEvent.request.header ?? []).map((h) => h.key);
    check(headers.includes('Content-Type'), 'Send an event: Content-Type header must be present');
    check(headers.includes('Idempotency-Key'), 'Send an event: Idempotency-Key header must be present');
  }
}

// --- 3. environment ---------------------------------------------------------
try {
  const env = JSON.parse(await readFile(join(root, 'rewuu-production.postman_environment.json'), 'utf8'));
  check(typeof env?.id === 'string' && /^[0-9a-f-]{36}$/i.test(env.id), 'environment: id must be a UUID');
  check(env?.name === 'Rewuu Production', 'environment: name must be "Rewuu Production"');
  check(env?._postman_variable_scope === 'environment', 'environment: _postman_variable_scope must be "environment"');
  const values = Object.fromEntries((env.values ?? []).map((v) => [v.key, v]));
  check(values.baseUrl?.value === 'https://rewuu.com/api/rest/v1', 'environment: baseUrl must be https://rewuu.com/api/rest/v1');
  check(values.rewuuApiKey?.value === '', 'environment: rewuuApiKey must be an empty placeholder');
  check(values.rewuuApiKey?.type === 'secret', 'environment: rewuuApiKey must be type secret');
  check(values.formId?.value === '', 'environment: formId must be an empty placeholder');
} catch (error) {
  failures.push(`environment: invalid JSON: ${error.message}`);
}

// --- 4. required files ------------------------------------------------------
for (const file of [
  'README.md',
  'WORKSPACE_FIELDS.md',
  'LICENSE',
  'scripts/wording-scan.mjs',
  'rewuu-feedback-forms.postman_collection.json',
  'rewuu-production.postman_environment.json',
]) {
  try {
    const info = await stat(join(root, file));
    check(info.isFile() && info.size > 0, `${file} must be a non-empty file`);
  } catch {
    failures.push(`missing required file: ${file}`);
  }
}
try {
  const readme = await readFile(join(root, 'README.md'), 'utf8');
  const required = [
    'Rewuu',
    'Rewuu Feedback Forms',
    'AI customer feedback software',
    'https://rewuu.com',
    'https://rewuu.com/docs/api',
    'https://rewuu.com/privacy',
    'https://rewuu.com/terms',
    'https://rewuu.com/api/rest/v1',
  ];
  for (const phrase of required) check(readme.includes(phrase), `README.md must contain "${phrase}"`);
} catch {
  // already reported above
}
try {
  const fields = await readFile(join(root, 'WORKSPACE_FIELDS.md'), 'utf8');
  for (const phrase of ['Team Name', 'Rewuu', 'rewuu', 'https://rewuu.com', 'Rewuu Feedback Forms API', 'Public']) {
    check(fields.includes(phrase), `WORKSPACE_FIELDS.md must contain "${phrase}"`);
  }
} catch {
  // already reported above
}
try {
  const license = await readFile(join(root, 'LICENSE'), 'utf8');
  check(license.startsWith('MIT License'), 'LICENSE must be MIT');
} catch {
  // already reported above
}

// --- 5. zero secrets --------------------------------------------------------
const secretPatterns = [
  ['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['rewuu API key', /\brwu_[A-Za-z0-9]{20,}\b/],
  ['Postman API key', /\bPMAK-[A-Za-z0-9-]{20,}\b/],
  ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/],
  ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{20,}\b/],
  ['npm token', /\bnpm_[A-Za-z0-9]{30,}\b/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['generic assignment', /\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["']?[A-Za-z0-9_\-./+]{16,}["']?/i],
];

const skipDirs = new Set(['.git', 'node_modules', 'dist', 'build']);
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const files = await walk(root);
for (const file of files) {
  const rel = relative(root, file);
  if (rel === 'scripts/validate.mjs') continue; // contains the secret patterns themselves
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\u0000')) continue; // binary
  const lines = text.split('\n');
  lines.forEach((line, index) => {
    for (const [label, pattern] of secretPatterns) {
      const match = line.match(pattern);
      if (match) failures.push(`${rel}:${index + 1}: possible ${label} — "${match[0].slice(0, 24)}"`);
    }
  });
}

// --- report -----------------------------------------------------------------
if (failures.length > 0) {
  console.error(`validate: ${failures.length} problem(s)`);
  for (const message of failures) console.error(`  ✗ ${message}`);
  process.exit(1);
}

console.log('validate: OK — Collection v2.1.0 parsed, 3 requests + env template valid, 0 secrets');
console.log(`  files checked: ${files.length}`);
console.log('  collection: Rewuu Feedback Forms API · base https://rewuu.com/api/rest/v1 · bearer {{rewuuApiKey}}');
