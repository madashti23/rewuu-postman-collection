#!/usr/bin/env node
// Checks the public wording of the rewuu Postman package against the listing contract.
//
// Allowed public strings: Company "Rewuu", Product "Rewuu Feedback Forms",
// Category "AI customer feedback software".
//
// Banned: interview, AI survey generator, CSAT, NPS, ratings, feedback
// analytics, competitor names, internal model/architecture details, and any
// talk of backlinks, dofollow/nofollow, SEO, link building, rankings or
// traffic. Run before anything is published (GitHub repo, README,
// collection, environment, workspace fields).
import { readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const banned = [
  // Product-category words that are not ours.
  ['interview', /\binterview(?:s|ed|ing)?\b/i],
  ['AI survey generator', /\bAI survey generator\b/i],
  ['CSAT', /\bCSAT\b/i],
  ['NPS', /\bNPS\b/i],
  ['ratings', /\bratings?\b/i],
  ['feedback analytics', /\bfeedback analytics?\b/i],
  ['survey wording', /\bsurvey (?:tool|platform|software|maker|builder)\b/i],

  // Competing products.
  [
    'competitor name',
    /\b(?:Typeform|SurveyMonkey|Qualtrics|Google Forms|Jotform|Hotjar|Medallia|Delighted|AskNicely|Survicate|Formbricks|Fillout|Nicereply|Zonka|GetFeedback|Alchemer|SoGoSurvey|LimeSurvey|RapidAPI)\b/i,
  ],

  // Internal model / architecture detail.
  ['model or provider name', /\b(?:GPT(?:-[0-9A-Za-z.]+)?|ChatGPT|OpenAI|Anthropic|Claude|Gemini|Llama|Mistral|DeepSeek|LLM|prompt(?:s|ing)?|embedding(?:s)?|transformer|fine-tun(?:e|ed|ing)|vector (?:store|database)|inference)\b/i],

  // Link / visibility talk.
  ['backlink talk', /\b(?:backlinks?|dofollow|nofollow|do-follow|no-follow|link building|link-building|off-page)\b/i],
  ['SEO', /\bSEO\b/i],
  ['rankings', /\brank(?:ing|ings)\b/i],
  ['traffic', /\btraffic\b/i],
  ['domain authority', /\b(?:domain authority|page ?rank|DR|DA)\b/],

  // A real API key must never be committed.
  ['hardcoded API key', /\brwu_[A-Za-z0-9]{20,}\b/],
];

// Every public-copy file that must exist and be scanned.
const targets = [
  'README.md',
  'WORKSPACE_FIELDS.md',
  'LICENSE',
  'rewuu-feedback-forms.postman_collection.json',
  'rewuu-production.postman_environment.json',
];

const failures = [];
const scanned = [];

for (const target of targets) {
  let text;
  try {
    text = await readFile(join(root, target), 'utf8');
  } catch {
    failures.push(`missing public-copy file: ${target}`);
    continue;
  }
  scanned.push(target);

  const lines = text.split('\n');
  lines.forEach((line, index) => {
    for (const [label, pattern] of banned) {
      const match = line.match(pattern);
      if (match) failures.push(`${target}:${index + 1}: ${label} — "${match[0]}"`);
    }
  });
}

// Required public strings in the README.
const readme = scanned.includes('README.md') ? await readFile(join(root, 'README.md'), 'utf8') : '';
const required = [
  'Rewuu',
  'Rewuu Feedback Forms',
  'AI customer feedback software',
  'https://rewuu.com',
  'https://rewuu.com/docs/api',
  'https://rewuu.com/privacy',
  'https://rewuu.com/terms',
  'https://github.com/madashti23/rewuu-postman-collection',
];
for (const phrase of required) {
  if (!readme.includes(phrase)) failures.push(`README.md must contain "${phrase}"`);
}

// The collection must keep the promised metadata and placeholder variables.
const collection = scanned.includes('rewuu-feedback-forms.postman_collection.json')
  ? await readFile(join(root, 'rewuu-feedback-forms.postman_collection.json'), 'utf8')
  : '';
for (const phrase of [
  'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  'Rewuu Feedback Forms API',
  '{{baseUrl}}/conversations',
  '{{baseUrl}}/conversations/{{conversationId}}',
  '{{baseUrl}}/events',
  '{{rewuuApiKey}}',
  'https://rewuu.com/api/rest/v1',
]) {
  if (!collection.includes(phrase)) failures.push(`collection must contain "${phrase}"`);
}

// The environment template must keep an empty API key.
const env = scanned.includes('rewuu-production.postman_environment.json')
  ? await readFile(join(root, 'rewuu-production.postman_environment.json'), 'utf8')
  : '';
for (const phrase of ['Rewuu Production', 'https://rewuu.com/api/rest/v1', '"key": "rewuuApiKey"', '"value": ""']) {
  if (!env.includes(phrase)) failures.push(`environment must contain "${phrase}"`);
}

// The workspace fields must keep the paste-ready values.
const fields = scanned.includes('WORKSPACE_FIELDS.md') ? await readFile(join(root, 'WORKSPACE_FIELDS.md'), 'utf8') : '';
for (const phrase of [
  'Rewuu',
  'rewuu',
  'https://rewuu.com',
  'Rewuu Feedback Forms API',
  'Public',
]) {
  if (!fields.includes(phrase)) failures.push(`WORKSPACE_FIELDS.md must contain "${phrase}"`);
}

// No other public-copy file may slip past the scan.
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const name = entry.name;
  if (/\.(md|json|yaml|yml)$/i.test(name) && !targets.includes(name)) {
    failures.push(`${name}: public-copy file not covered by the wording scan — add it to scripts/wording-scan.mjs`);
  }
}

if (failures.length > 0) {
  console.error(`wording-scan: ${failures.length} problem(s)`);
  for (const message of failures) console.error(`  ✗ ${message}`);
  process.exit(1);
}

console.log(`wording-scan: OK — ${scanned.length} files, ${banned.length} patterns, 0 matches`);
console.log(`  scanned: ${scanned.join(', ')}`);
console.log('  public strings: Rewuu · Rewuu Feedback Forms · AI customer feedback software');
