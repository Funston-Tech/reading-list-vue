# Shelf

Shelf is a small personal reading list built with Vue 3 and Vite. It lists books by title and author, supports adding, editing, and removing books, and moves each book between **To read**, **Reading**, and **Finished**.

The interface works on desktop and mobile, includes status filters and reading totals, and saves changes in the browser's local storage. There is no account, application API, or remote data storage.

## Run locally

Use Node.js 22.22.2 or newer on a supported release line (see `package.json`) and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To create and serve a production build:

```sh
npm run build
npm run preview
```

## Browser storage

The first visit seeds three fictional books and saves them under `shelf.reading-list.v1`. After that, the saved list is used as-is. Removing the last book saves an empty list, so reloading does not bring the starter books back. Clearing this site's browser data resets that first-visit state.

All reading list data stays in the current browser on the current device. It is not synchronized between browsers.

## Checks

Install exactly the dependency versions recorded in `package-lock.json` with `npm ci`, then run:

```sh
npm test
npm run build
npm audit
```

The test suite covers first-use seeding, saved changes, malformed storage, filtering, and an add/edit/status/reload round trip. It also removes every book and verifies that the empty list survives a reload.

Checks run for this project with Node.js 22.23.4 and npm 10.9.8:

- `npm test` — 7 tests passed.
- `npm run build` — production build completed successfully.
- `npm audit` — no known vulnerabilities reported.
