#!/usr/bin/env node
// Validate course-catalog.json (schema, i18n fields, localized link targets).
// Usage: node tools/check-course-catalog.mjs [catalog-file]
//   catalog-file defaults to course-catalog.json at the repo root.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const langs = ['zh', 'en', 'de'];
const tones = new Set(['blue', 'red', 'gold', 'ink', 'teal', 'violet']);
const statuses = new Set(['live', 'planned']);
const args = process.argv.slice(2);
if (args[0] === '--help' || args[0] === '-h') {
  console.log('Usage: node tools/check-course-catalog.mjs [catalog-file]');
  console.log('Validates the course catalog against docs/courses/README.md.');
  process.exit(0);
}
const file = path.resolve(ROOT, args[0] || 'course-catalog.json');
const rel = path.relative(ROOT, file).split(path.sep).join('/');
const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);
const isText = value => typeof value === 'string' && value.trim().length > 0;

let catalog;
try {
  catalog = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`FAILED ${rel}: cannot read/parse JSON: ${error.message}`);
  process.exit(1);
}
if (!catalog || typeof catalog !== 'object' || Array.isArray(catalog)) fail(rel, 'top level must be an object');
else {
  if (catalog.schemaVersion !== 1) fail(rel, 'schemaVersion must be 1');
  if (!Array.isArray(catalog.courses)) fail(rel, 'courses must be an array');
}

const seen = new Set();
const counts = { live: 0, planned: 0 };
for (const course of Array.isArray(catalog && catalog.courses) ? catalog.courses : []) {
  if (!course || typeof course !== 'object' || Array.isArray(course)) { fail('courses[]', 'entry must be an object'); continue; }
  const id = isText(course.id) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(course.id) ? course.id : null;
  const at = `courses[${id || JSON.stringify(course.id)}]`;
  if (!id) fail(at, 'id must be lowercase kebab-case (a-z, 0-9, single hyphens)');
  if (id && seen.has(id)) fail(at, 'duplicate id'); else if (id) seen.add(id);
  if (!statuses.has(course.status)) fail(at, 'status must be "live" or "planned"'); else counts[course.status]++;
  if (course.order !== undefined && (typeof course.order !== 'number' || !Number.isFinite(course.order))) fail(at, 'order must be a finite number');
  if (course.tone !== undefined && !tones.has(course.tone)) fail(at, `tone must be one of ${[...tones].join(', ')}`);

  // links: web paths relative to the repo root, used as "../" + link from a landing page.
  if (!course.links || typeof course.links !== 'object' || Array.isArray(course.links)) fail(at, 'links must be an object keyed by zh/en/de');
  else {
    for (const key of Object.keys(course.links)) if (!langs.includes(key)) fail(at, `links.${key}: unknown language (supported: ${langs.join(', ')})`);
    for (const lang of langs) {
      const link = course.links[lang];
      if (link === undefined || link === '') {
        if (course.status === 'live') fail(at, `links.${lang} is required for a live course`);
        continue;
      }
      if (!isText(link)) { fail(at, `links.${lang} must be a non-empty string`); continue; }
      if (link.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(link)) fail(at, `links.${lang} must be repo-root-relative, not absolute or external`);
      if (link.includes('\\') || link.includes('?') || link.includes('#') || link.split('/').includes('..')) fail(at, `links.${lang} must be a plain path without backslashes, .., ? or #`);
      if (course.status === 'live') {
        const target = path.resolve(ROOT, link);
        if (!target.startsWith(ROOT + path.sep) && target !== ROOT) fail(at, `links.${lang} escapes the repo: ${link}`);
        else if (!fs.existsSync(target) || !fs.statSync(target).isFile()) fail(at, `links.${lang} target not found: ${link}`);
        else if (!/\.html?$/i.test(link)) fail(at, `links.${lang} should point to an HTML entry page: ${link}`);
      }
    }
  }

  // text: every catalog entry carries a title in all three languages; a live entry needs all visible fields.
  if (!course.text || typeof course.text !== 'object' || Array.isArray(course.text)) fail(at, 'text must be an object keyed by zh/en/de');
  else {
    for (const key of Object.keys(course.text)) if (!langs.includes(key)) fail(at, `text.${key}: unknown language (supported: ${langs.join(', ')})`);
    for (const lang of langs) {
      const text = course.text[lang];
      if (text === undefined) { fail(at, `text.${lang} is required`); continue; }
      if (!text || typeof text !== 'object' || Array.isArray(text)) { fail(at, `text.${lang} must be an object`); continue; }
      if (!isText(text.title)) fail(at, `text.${lang}.title is required`);
      if (course.status !== 'live') continue;
      if (!isText(text.desc)) fail(at, `text.${lang}.desc is required for a live course`);
      if (!isText(text.cta)) fail(at, `text.${lang}.cta is required for a live course`);
      if (!Array.isArray(text.tags) || !text.tags.length || !text.tags.every(isText)) fail(at, `text.${lang}.tags must be a non-empty array of strings`);
      if (!Array.isArray(text.bullets) || !text.bullets.length || !text.bullets.every(isText)) fail(at, `text.${lang}.bullets must be a non-empty array of strings`);
    }
  }
}

if (errors.length) {
  console.error(`FAILED ${rel}: ${errors.length} problem(s)`);
  for (const error of errors) console.error('  - ' + error);
  process.exit(1);
}
console.log(`OK ${rel}: schemaVersion ${catalog.schemaVersion}, ${catalog.courses.length} course(s) (${counts.live} live, ${counts.planned} planned).`);
