# pi-auto-title

An opening prompt can be several paragraphs long. Instead of copying its first line, this extension asks the active pi model to summarize the goal in a few words, giving you a tab like `π - Debug pagination retries - api`.

## Install

```sh
pi install git:github.com/ianpittwood/pi-auto-title
```

Start pi or run `/reload`. To try the checkout without installing, run `pi -e ./index.ts`. Requires pi 1.8 or later in the 1.x series.

## How it works

At the start of an unnamed interactive turn, the extension adds a short system instruction and offers the model a `set_session_title` tool. No skill invocation, second model, or API key beyond the one you use for pi is needed. A tool call can add a model round trip. If the model skips it, the tab keeps its default title and the next turn offers another chance; an unnamed resumed session is named on its next turn, not when opened.

Pi saves the title as the session name, so it also appears in the session picker. Later turns leave it alone; use `/name My topic` to override it. Existing names (including titles from earlier versions of this extension) are preserved. Print, JSON, and RPC sessions are not named.

Titles are limited to 48 Unicode code points. The model is instructed to omit secrets, but titles are visible to anyone who can see the tab or session list.
