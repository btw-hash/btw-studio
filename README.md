# BTW Studio site

The studio's website: one desk whose screens play recordings of live demos, a page per project, and a form that asks for a written brief instead of a "book a call" button. English and Ukrainian.

## Run it

```bash
npm install
npm run dev        # http://localhost:3480
```

`npm run verify` runs the typecheck and the tests.

## How it is built

```
src/
  content.ts   every project, the text pages, the form messages and the bot's words
  layout.ts    head, menu and footer of every page, and the {{українською|in English}} marks
  render.ts    the pages: home, terms, project, privacy, sample proposal, 404
  brief.ts     brief validation, Telegram delivery, rate limiter
  bot.ts       the same brief taken as a Telegram conversation
  app.ts       Express routes
  server.ts    entry point, reads the environment
views/
  home.html    the home page, both languages side by side
  terms.html   terms, questions and the rest of the work
public/
  site.css     one stylesheet, no framework
  site.js      every page: the menu, the picked language, recordings that play while in view
  home.js      the home page: places the recordings on the drawn screens, the path of a task, the form
  img/         the desk, drawn in Blender, for wide and for tall screens
  v/           recordings for the desk and the project pages, with posters
  media/       recordings and pictures of the projects
  film/        the film about the watch: a page of its own with everything it needs
```

In `views`, `{{українською|in English}}` picks a language, `~/` is a path inside it and `[[name]]` is filled in by `render.ts`. A project page is made from its object in `content.ts`.

The corners of every screen on the desk are in `home.js` (`Q` for the first screen, `D5` for the long desk) and belong to the pictures in `img/`: change them together.

The film about the watch is a separate page, `WATCH_FILM` in `content.ts`. It loads its frames one by one as the visitor scrolls. Browsers keep them for a year, so a new cut goes into a folder with a new number.

The studio's mail address is `MAIL` in `content.ts`. While it is empty, the page offers the form and Telegram only.

## The brief form

`POST /api/brief` validates the brief, drops honeypot submissions, limits each address to five briefs per ten minutes, and sends the brief to a Telegram chat.

| Variable | Purpose |
|---|---|
| `BRIEF_TG_BOT_TOKEN` | Token of the bot that delivers briefs |
| `BRIEF_TG_CHAT_ID` | Chat that receives them |
| `BRIEF_LOG_DIR` | Optional folder for a JSONL copy of every brief |

Without the first two the endpoint answers `503` and the page tells the visitor the form is not connected. It never reports success for a brief that went nowhere.

## The brief bot

The same bot also takes briefs in Telegram. `/start` asks who the client is, what to build, by when and where to reply, shows the brief back and sends it to the same chat only after the client confirms. It runs inside this service by long polling, so there is no webhook to register. The page links to `BOT` from `content.ts` until the running bot has told its own name.

`/id` in any chat answers with that chat's id, which is the value for `BRIEF_TG_CHAT_ID`. Outside private chats the bot answers nothing else. One chat can send three briefs an hour.

## Deploy

```bash
docker build -t btw-studio .
docker run -p 3480:3480 -e BRIEF_TG_BOT_TOKEN=... -e BRIEF_TG_CHAT_ID=... btw-studio
```
