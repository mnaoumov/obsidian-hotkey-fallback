# Hotkey Fallback

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-hotkey-fallback)](https://github.com/mnaoumov/obsidian-hotkey-fallback/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27hotkey-fallback%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/hotkey-fallback) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-hotkey-fallback?label=Obsidian)](https://github.com/mnaoumov/obsidian-hotkey-fallback/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-hotkey-fallback/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-hotkey-fallback/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-hotkey-fallback)

Runs the first available command when two commands share a shortcut, instead of stopping at an unavailable first match.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-hotkey-fallback/blob/HEAD/images/films/shared-hotkey.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-hotkey-fallback/HEAD/images/films/shared-hotkey.png"><img src="images/films/shared-hotkey.gif" alt="Two commands share Alt+1 in the Hotkeys settings; in a note where the first command is unavailable, pressing Alt+1 runs the second one, which adds a task" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- One shortcut for mutually exclusive actions: the first command whose availability check passes runs.
- Bind commands in Obsidian's own Hotkeys settings; their native order stays in charge.
- Conditional editor commands work through Obsidian's own availability check.
- No settings, no rewritten hotkeys; disabling the plugin restores native dispatch at once.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/hotkey-fallback) and enable it.
2. In Settings, Hotkeys, assign the same shortcut to two commands that are never available at the same time, and press it.

The documentation is an interactive demo vault, with a button that installs two commands on one shortcut and presses it. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-hotkey-fallback/), with nothing installed.
2. Running the `Hotkey Fallback: Open demo vault` command, on desktop.
3. Downloading `hotkey-fallback-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-hotkey-fallback/releases).

## Feature tour

### Shared hotkeys

Obsidian dispatches a shortcut to its first matching command, and stops there even when that command declines to run. With this plugin, the next matching command gets its turn, so an editor command and a navigation command can share one key. Palette and programmatic runs keep their native behavior, and it works on desktop only, popout windows included.

More: [Shared hotkeys](https://mnaoumov.dev/obsidian-hotkey-fallback/guides/shared-hotkeys/)

### Restore native behavior

The plugin has no settings and never rewrites your hotkeys. Turning it off removes its patches immediately, and the first matching command takes the shortcut again.

More: [Restore native behavior](https://mnaoumov.dev/obsidian-hotkey-fallback/guides/restore-native-behavior/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-hotkey-fallback/): the demo vault as a website, one guide per feature.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `hotkey-fallback`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-hotkey-fallback/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-hotkey-fallback/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-hotkey-fallback/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-hotkey-fallback).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin                                                                            | Features                                                       | How `Hotkey Fallback` differs                                                      |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [`Command Shortcuts`](https://community.obsidian.md/plugins/shortcuts)            | Key sequences, combos and shortcuts scoped to the editor or UI | Related scoping; uses Obsidian's own hotkeys and each command's availability check |
| [`Commander`](https://community.obsidian.md/plugins/cmdr)                         | Places commands in the interface                               | Related command access; uses existing shared hotkeys and availability checks       |
| [`Hotkey Cleaner`](https://community.obsidian.md/plugins/hotkey-cleaner)          | Finds and removes hotkeys of missing commands                  | Related hotkey upkeep; changes dispatch of shared bindings whose commands exist    |
| [`Hotkey Helper`](https://community.obsidian.md/plugins/hotkey-helper)            | Assignment and conflict management                             | Related hotkey management; changes dispatch of existing shared bindings            |
| [`Hotkeys Chords`](https://community.obsidian.md/plugins/obsidian-hotkeys-chords) | Key sequences invoke commands                                  | Related command shortcuts; tries candidates for one existing combination           |

Last searched for similar plugins on 2026-11-24.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-hotkey-fallback/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Hotkey Fallback: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Hotkey Fallback: Request a feature` opens the feature request form with the plugin version filled in, and `Hotkey Fallback: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-hotkey-fallback/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
