# CHANGELOG

## 1.1.0

This release has 1 new feature, 2 fixes and 10 documentation changes. 18 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **commands:** add `Request a feature` and `Start a discussion`

### Fixed

- **settings:** never save the defaults over settings that could not be read
- **manifest:** give manifest.json and the README one description

### Documentation

- add .env.example with every key of .env
- **changelog:** rewrite the 1.0.0 entry in user terms
- **readme:** keep the shared hotkeys tour entry to three sentences
- **readme:** move to the four-audience shape with the shared-hotkey film as hero
- build the documentation site from the demo vault
- show the Obsidian downloads badge in the README
- **readme:** add the missing comma to the Debugging section
- **readme:** say the plugin is in the community directory
- write command names as one code span
- **readme:** refresh the See also section with Command Shortcuts and Hotkey Cleaner

## 1.0.0

Released 2026-11-24. First stable release: the plugin works as in 0.1.0 and now needs Obsidian 1.15.1 or later. 7 maintenance commits (tests, build, refactoring, dependencies) are not listed.

### Changed

- The minimum Obsidian version is now 1.15.1.

### Documentation

- A changelog now records every release, and the README links it.
- The README shows the minimum Obsidian version and the build status, and a Buy Me a Coffee button under Support.

## 0.1.0

Released 2026-11-03. First release of `Hotkey Fallback`.

- When several commands share one hotkey, the first one that is available now runs, instead of an unavailable first command swallowing the key.
- Conditional editor commands are checked through Obsidian's own availability check, so a command that would do nothing in the current context is skipped.
- Hotkeys are still bound in Obsidian's Hotkeys settings, and their native order decides which command is tried first. The plugin has no settings of its own.
- Works in the main window and in popout windows. Desktop only.
- Disabling the plugin restores Obsidian's native hotkey dispatch.
