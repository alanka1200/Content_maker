#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const root = path.join(__dirname, '..');
const contentDir = path.join(root, 'content');
const outFile = path.join(root, 'site', 'data.json');

function formatDate(value) {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value);
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(walk(full));
    } else if (entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files;
}

const files = walk(contentDir);
const items = files.map((file) => {
  const raw = fs.readFileSync(file, 'utf8');
  const { data, content } = matter(raw);
  const rel = path.relative(contentDir, file).replace(/\\/g, '/');
  return {
    id: rel.replace(/\.md$/, ''),
    file: rel,
    title: data.title || 'Без названия',
    category: data.category || 'post',
    platform: data.platform || '',
    status: data.status || 'draft',
    date: formatDate(data.date),
    image_prompt: data.image_prompt || '',
    related: data.related || '',
    timeline: data.timeline || null,
    body: content.trim(),
  };
});

items.sort((a, b) => (a.date < b.date ? 1 : -1));

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(items, null, 2), 'utf8');

console.log(`Собрано ${items.length} единиц контента → ${path.relative(root, outFile)}`);
