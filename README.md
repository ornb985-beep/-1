# Guestbook

A small, self-contained full-stack demo app used to exercise the Cloud Agent
development environment end to end. It is an [Express](https://expressjs.com/)
server that hosts a JSON API and a modern static frontend. Guestbook entries are
kept in memory (no database or external services required).

## Requirements

- Node.js >= 20 (the repo is developed against Node 22)

## Getting started

```bash
npm install
npm run dev      # start with auto-reload on http://localhost:3000
# or
npm start        # start without watch mode
```

Then open http://localhost:3000 and sign the guestbook.

## API

| Method | Path            | Description                          |
| ------ | --------------- | ------------------------------------ |
| GET    | `/api/health`   | Health check (`{ status: "ok" }`)    |
| GET    | `/api/messages` | List guestbook entries               |
| POST   | `/api/messages` | Create an entry (`{ name, text }`)   |

Example:

```bash
curl -s localhost:3000/api/health
curl -s -X POST localhost:3000/api/messages \
  -H 'content-type: application/json' \
  -d '{"name":"Ada","text":"Hello world"}'
curl -s localhost:3000/api/messages
```

## Tests

```bash
npm test
```

Runs the built-in Node.js test runner against the API.

## Configuration

| Variable | Default   | Description            |
| -------- | --------- | ---------------------- |
| `PORT`   | `3000`    | Port the server binds  |
| `HOST`   | `0.0.0.0` | Interface to bind      |

## Cloud Agent environment

This repository is configured for Cursor Cloud Agents via
[`.cursor/environment.json`](./.cursor/environment.json): `install` runs
`npm install`, and a `web` terminal runs the dev server so the app is available
while an agent works.
