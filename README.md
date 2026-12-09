# pi-auto-title

An opening prompt can be several paragraphs long. Instead of copying its first line, this extension asks the active pi model to summarize the goal in a few words, giving you a tab like `π - Debug pagination retries - api`.

## Install

```sh
pi install git:github.com/ianpittwood/pi-auto-title
```

Start pi or run `/reload`. To try the checkout without installing, run `pi -e ./index.ts`. Requires pi 1.8 or later in the 1.x series.

After the first npm release, you can also install with `pi install npm:@ianpittwood/pi-auto-title`.

## How it works

On the first text prompt in an unnamed interactive session, the extension sends that prompt (not attachments or chat history) to the active model in a separate background request. The chat starts immediately; the agent doesn't need to call a tool. This request uses your configured provider and may incur additional cost. If it fails or produces no title, the next text prompt can retry. An unnamed resumed session is named on its next text prompt, not when opened.

Pi saves the title as the session name, so it also appears in the session picker. Later turns leave it alone; use `/name My topic` to override it. Existing names (including titles from earlier versions of this extension) are preserved. Print, JSON, and RPC sessions are not named.

Titles are limited to 48 Unicode code points. The model is instructed to omit secrets, but titles are visible to anyone who can see the tab or session list.

## Publish a release (maintainers)

**One-time bootstrap:** npm configures trusted publishing in the settings of an existing package. From a clean checkout of `main` with Node 24, run `npm ci`, `npm test`, and `npm pack --dry-run`. Log in to npm as `ianpittwood` with 2FA and run `npm publish --access public` to publish the initial version. Don't push a release tag for that same version: npm won't accept it twice.

**Connect GitHub Actions:** In the npm settings for `@ianpittwood/pi-auto-title`, add a [trusted publisher](https://docs.npmjs.com/trusted-publishers/) for GitHub Actions. Set owner to `ianpittwood`, repository to `pi-auto-title`, and workflow filename to `publish.yml`. Leave environment blank and allow direct `npm publish`. No GitHub secret or npm token is needed. Configure this shortly before the next release: npm currently expires an unused new connection after two days.

**Subsequent releases:** On up-to-date `main`, run:

```sh
npm version patch          # or minor / major; commits the bump and creates vX.Y.Z
git push origin main --follow-tags
```

The [publish workflow](.github/workflows/publish.yml) checks the tag against the package version, runs tests, and publishes with provenance. Pushing a branch without a version tag does not publish. Limit who can create `v*` tags with a GitHub tag ruleset: creating one authorizes a release.
