# Content Hub

Личный сайт-картотека для контента (посты, reels, YouTube-сценарии, видео-промпты).
Заполняешь на ноутбуке, читаешь и копируешь текст с телефона.

## Ежедневный workflow

### 1. Создать новую единицу контента

```
npm run new -- post
npm run new -- reels
npm run new -- youtube
npm run new -- video-prompt
```

Команда создаст файл-шаблон в нужной папке (`content/posts`, `content/reels`, `content/youtube`, `content/video-prompts`) и попробует открыть его в VS Code. Если не открылось — открой вручную, файл лежит в выведенном пути.

Вставь в шаблон текст от Клода, заполни поля (`title`, `status`, `image_prompt` и т.д.), сохрани файл.

Статусы: `draft` (черновик) → `ready` (готово) → `published` (опубликовано). Меняешь вручную в файле по мере готовности.

### 2. Опубликовать на сайт

```
npm run publish
```

Это одна команда, которая:
1. Пересобирает `site/data.json` из всех файлов в `content/`
2. Делает `git add`, `git commit`, `git push`

Через ~30 секунд после пуша Cloudflare Pages сам пересоберёт и обновит сайт.

Если нужно только пересобрать `data.json` без публикации — `npm run build`.

## Первоначальная настройка (один раз)

### GitHub

```
git remote add origin <ссылка на твой пустой репозиторий>
git add -A
git commit -m "init content hub"
git push -u origin main
```

(Репозиторий на GitHub создай заранее как **приватный** — просто для порядка, реальную защиту даёт Cloudflare Access ниже.)

### Cloudflare Pages

1. Зарегистрируйся на [cloudflare.com](https://cloudflare.com) (бесплатно, карта не нужна).
2. В дашборде: **Workers & Pages → Create → Pages → Connect to Git** → выбери этот репозиторий.
3. Настройки сборки:
   - **Build command**: оставить пустым (сайт уже статический, ничего собирать не надо)
   - **Build output directory**: `site`
4. Deploy. Через минуту получишь ссылку вида `content-hub-xxx.pages.dev`.

### Cloudflare Access (приватность)

1. В дашборде Cloudflare: **Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. Указываешь домен своего Pages-сайта (`content-hub-xxx.pages.dev`).
3. Создаёшь политику: **Allow**, Include → **Emails** → вписываешь свой email (можно несколько — свой рабочий и личный, чтобы заходить и с телефона, и с ноутбука).
4. Сохраняешь.

Теперь при заходе на сайт будет запрос email → код на почту → доступ. Посторонним ссылка бесполезна.

## Структура проекта

```
content/
  posts/            — посты для Telegram/Instagram
  reels/            — сценарии Reels/Shorts с таймкодами
  youtube/          — сценарии длинных видео с таймкодами
  video-prompts/    — промпты для видео-генераторов (Higgsfield и т.п.)
scripts/
  new.js            — создание нового файла-шаблона
  build.js          — сборка content/*.md → site/data.json
site/
  index.html, style.css, app.js, data.json  — сам сайт (это и деплоится на Cloudflare)
```

## Формат файла контента

Пример (`content/posts/...md`):

```markdown
---
title: "Заголовок для себя (не публикуется)"
category: post
platform: telegram
status: draft
date: 2026-07-10
image_prompt: "Промпт для генерации картинки к посту"
---

Сам текст поста — то, что будешь копировать и вставлять.
```

Для `reels`/`youtube` вместо `image_prompt` используется `timeline` — список таймкодов:

```yaml
timeline:
  - time: "0:00-0:03"
    text: "Что говорится/происходит"
    visual: "Что в кадре"
    effect: "Эффект/переход"
    music: "Музыка/звук"
```

Можно добавлять сколько угодно строк.
