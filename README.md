# pi-auto-title

Turn `π - api` into `π - Fix flaky pagination tests - api`. This pi extension names an interactive session from its first user message with text. Pi displays the name before the directory in the terminal tab and uses it in the session picker.

## Install

```sh
pi install git:github.com/ianpittwood/pi-auto-title
```

Start a new pi process or run `/reload`. To try the checkout without installing, run `pi -e ./index.ts`.

Empty sessions keep the default title. Unnamed sessions resumed from disk use the first user text on the active branch. Later messages don't change the title; use `/name My topic` to override it. Existing names are left alone.

Titles are generated locally, without a model call. Whitespace is collapsed and excerpts are limited to 48 Unicode code points. Avoid putting secrets in opening prompts: the excerpt is visible in the terminal title and saved as session metadata. Your terminal or multiplexer must allow applications to set tab titles.
