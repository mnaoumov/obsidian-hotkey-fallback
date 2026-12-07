# Hotkey Fallback

Follow the shared Obsidian workspace conventions.

## Architecture

`HotkeyFallbackComponent` patches `app.scope.handleKey` and `Commands.executeCommand` through `MonkeyAroundComponent`. Availability checks apply only to a direct hotkey candidate. Nested commands, palette commands and programmatic execution retain native behavior. Obsidian normalizes editor commands into `checkCallback` during registration.

This plugin has no settings. Bind commands through Obsidian's Hotkeys settings; native binding order determines priority. It initially targets desktop, including popout windows. All patches unload with the plugin.

## The documentation site is the demo vault

`https://mnaoumov.dev/obsidian-hotkey-fallback/` is built from `demo-vault/` by `npm run docs:build` (`buildPluginDocsSite` from `@mnaoumov/obsidian-dev-toolkit/docs-site/plugin-docs-site`, configured in `scripts/docs-site-config.ts`), and deployed by `.github/workflows/build-pages.yml` on each release or a dispatch on `main`. A numbered vault-root note becomes `guides/<slug>/` with its number dropped (`01 Shared hotkeys.md` is `guides/shared-hotkeys/`), `00 Start.md` is the home page, and other notes are pages under `vault/`. Renaming a numbered note therefore moves its URL, which the README links to. The generated pages under `docs/src/content/docs/` are gitignored.

## The README hero film

`src/showcase/shared-hotkey.desktop-capture.integration.test.ts` records the README's hero film (two commands bound to `Alt+1` in the Hotkeys settings, then the shortcut pressed where the first is unavailable, so the second runs) into `demo-films/`, and `npm run capture:films` (run `npm run build` first) encodes it into `images/films/shared-hotkey.{gif,mp4,png}`, which are committed. `scripts/vitest-config.ts` routes the screenshot and film projects by FILE name, so a screenshot refresh never re-records the film. The film resets its note by writing the file and opening it in a fresh tab, so its last frame equals its first, as `encode-demo-films --loop=fail` requires. Re-record it in any change that alters what it shows.

## Validation

Run the standard workspace gate and the desktop behavioral integration suite with one worker. Verify the internals patch against both public-latest and catalyst-latest. The desktop suite must drive trusted key presses and prove unload restores native dispatch.

The local `dprint` override requires control-flow braces, matching `ESLint`'s `curly` rule. The shared formatter otherwise removes short braces that the linter requires.
