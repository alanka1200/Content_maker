#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CATEGORIES = {
  post: {
    dir: 'posts',
    label: 'Пост',
    template: () => `---
title: "Новый пост"
category: post
platform: telegram
status: draft
date: ${today()}
image_prompt: ""
---

Текст поста здесь.
`,
  },
  reels: {
    dir: 'reels',
    label: 'Reels/Shorts',
    template: () => `---
title: "Новый reels-сценарий"
category: reels
platform: instagram
status: draft
date: ${today()}
timeline:
  - time: "0:00-0:03"
    text: ""
    visual: ""
    effect: ""
    music: ""
  - time: "0:03-0:08"
    text: ""
    visual: ""
    effect: ""
    music: ""
---

Общее описание сценария (по желанию).
`,
  },
  youtube: {
    dir: 'youtube',
    label: 'YouTube (длинное видео)',
    template: () => `---
title: "Новый YouTube-сценарий"
category: youtube
platform: youtube
status: draft
date: ${today()}
timeline:
  - time: "0:00-0:30"
    text: ""
    visual: ""
    effect: ""
    music: ""
---

Общее описание сценария (по желанию).
`,
  },
  'video-prompt': {
    dir: 'video-prompts',
    label: 'Промпт для видео-генерации',
    template: () => `---
title: "Новый видео-промпт"
category: video-prompt
status: draft
date: ${today()}
related: ""
---

Текст промпта здесь.
`,
  },
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'untitled';
}

const category = process.argv[2];

if (!category || !CATEGORIES[category]) {
  console.log('Использование: npm run new -- <category>');
  console.log('Доступные категории:', Object.keys(CATEGORIES).join(', '));
  process.exit(1);
}

const conf = CATEGORIES[category];
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content', conf.dir);
const filename = `${today()}-${slugify(process.argv[3] || 'untitled')}.md`;
const filepath = path.join(dir, filename);

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(filepath, conf.template(), 'utf8');

console.log(`Создан файл: ${path.relative(root, filepath)}`);

try {
  execSync(`code "${filepath}"`, { stdio: 'ignore' });
  console.log('Открыт в VS Code.');
} catch {
  console.log('Не удалось открыть в VS Code автоматически — открой файл вручную.');
}
