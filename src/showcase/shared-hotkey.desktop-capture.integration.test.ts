/**
 * @file
 *
 * Records the README's hero film: two commands bound to the same `Alt+1`, shown in the Hotkeys settings with
 * Obsidian's own conflict marker, then the shortcut pressed in a note where the first command is unavailable,
 * so the second one runs.
 *
 * It writes PNG frames and a manifest into `demo-films/shared-hotkey/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are
 * ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step
 * puts the note's text back and shoots again. `encode-demo-films --loop=fail` refuses the film otherwise.
 *
 * **Every key is a trusted `pressKey`**: the plugin patches Obsidian's global key dispatch, so only a real
 * key event proves the frame shows what a user would see.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the
 * `capture-films:desktop` project in `scripts/vitest-config.ts`.
 */

import type { MarkdownView } from 'obsidian';

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'shared-hotkey';

const NOTE_PATH = 'Project plan.md';

// No H1: Obsidian's inline title already shows the note's name.
const NOTE_CONTENT = 'Both commands use **Alt+1**: `Toggle the task under the cursor` while a task is under the cursor, '
  + '`Add a task` everywhere else.\n\n'
  + '## Tasks\n\n'
  + '- [ ] Draft the outline\n';

const ADDED_TASK = '- [ ] New task, added by Alt+1\n';

const PRIMARY_COMMAND_ID = 'demo-film:toggle-task';
const PRIMARY_COMMAND_NAME = 'Toggle the task under the cursor';
const FALLBACK_COMMAND_ID = 'demo-film:add-task';
const FALLBACK_COMMAND_NAME = 'Add a task';

const HOTKEY_SEARCH = 'task';

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 900;

const WAIT_TIMEOUT_IN_MILLISECONDS = 60_000;

beforeAll(async () => {
  const vault = getTemporaryVault();

  vault.populate({
    [NOTE_PATH]: NOTE_CONTENT
  });
  await vault.syncToDevice();

  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });

  await pollInObsidian({
    input: {
      addedTask: ADDED_TASK,
      fallbackCommandId: FALLBACK_COMMAND_ID,
      fallbackCommandName: FALLBACK_COMMAND_NAME,
      notePath: NOTE_PATH,
      primaryCommandId: PRIMARY_COMMAND_ID,
      primaryCommandName: PRIMARY_COMMAND_NAME
    },
    poll({ app, notePath }): boolean {
      return app.vault.getFileByPath(notePath) !== null;
    },
    start({ addedTask, app, fallbackCommandId, fallbackCommandName, notePath, primaryCommandId, primaryCommandName }): void {
      // The note and the settings are the subject, so both sidebars give the frame to them.
      app.workspace.leftSplit.collapse();
      app.workspace.rightSplit.collapse();

      // Unavailable here: the film's note is in reading view, so no task is ever under a cursor.
      app.commands.addCommand({
        checkCallback(isChecking: boolean): boolean {
          if (isChecking) {
            return false;
          }
          throw new Error('The unavailable command must never run.');
        },
        id: primaryCommandId,
        name: primaryCommandName
      });
      app.commands.addCommand({
        callback: async (): Promise<void> => {
          const note = app.vault.getFileByPath(notePath);
          if (note) {
            await app.vault.append(note, addedTask);
          }
        },
        id: fallbackCommandId,
        name: fallbackCommandName
      });

      // The primary command is bound first, so native dispatch would try it and stop there.
      for (const id of [primaryCommandId, fallbackCommandId]) {
        app.hotkeyManager.setHotkeys(id, [{ key: '1', modifiers: ['Alt'] }]);
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the staged vault never became readable',
    until: (isPresent: boolean): boolean => isPresent,
    vaultPath: vaultPath()
  });
});

describe('desktop demo film', () => {
  it('shared-hotkey - an unavailable command passes its hotkey on', async () => {
    await resetNote();
    const firstStatusBarText = await readStatusBarText();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'One note, one shortcut: Alt+1', hold: 2 });

    await openHotkeysSettings();
    await typeKeys(HOTKEY_SEARCH);
    await waitForHotkeyRows();
    await film.shot(await shoot(), { caption: 'Two commands share Alt+1', hold: 2.2 });

    await closeSettings();
    await film.shot(await shoot(), { caption: 'No task under the cursor: the first command is unavailable', hold: 1.6 });

    await pressSharedHotkey();
    await film.shot(await shoot(), { caption: 'Alt+1 falls through to Add a task', hold: 2.4 });

    await resetNote();
    // The word count in the status bar is debounced, so it lags the text: wait until it is the first frame's.
    await waitForStatusBarText(firstStatusBarText);
    await film.shot(await shoot(), { caption: 'One note, one shortcut: Alt+1', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(5);
  });
});

async function closeSettings(): Promise<void> {
  await pollInObsidian({
    poll(): boolean {
      return document.querySelector('.modal.mod-settings') !== null;
    },
    start({ app }): void {
      app.setting.close();
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the settings never closed',
    until: (isOpen: boolean): boolean => !isOpen,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Opens Settings on the Hotkeys tab and focuses its search field.
 */
async function openHotkeysSettings(): Promise<void> {
  await pollInObsidian({
    poll(): boolean {
      const search = document.querySelector('.modal.mod-settings .vertical-tab-content input[type="search"]');
      if (!(search instanceof HTMLInputElement)) {
        return false;
      }
      search.focus();
      return document.activeElement === search;
    },
    start({ app }): void {
      app.setting.open();
      app.setting.openTabById('hotkeys');
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the Hotkeys settings never opened',
    until: (isFocused: boolean): boolean => isFocused,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Presses the shared shortcut in the note and waits until the fallback command has added its task.
 */
async function pressSharedHotkey(): Promise<void> {
  await evalInObsidian({
    async callback({ lib: { pressKey } }): Promise<void> {
      await pressKey({ key: '1', modifiers: ['Alt'] });
    },
    vaultPath: vaultPath()
  });

  await pollInObsidian({
    poll({ app }): string {
      return app.workspace.getMostRecentLeaf()?.view.containerEl.textContent ?? '';
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the fallback command never added its task',
    until: (text: string): boolean => text.includes('New task, added by Alt+1'),
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Reads the status bar's text once the word count has caught up with the note.
 *
 * @returns The status bar's text.
 */
async function readStatusBarText(): Promise<string> {
  const STATUS_BAR_SETTLE_DELAY_IN_MILLISECONDS = 3000;
  return await evalInObsidian({
    async callback({ statusBarSettleDelayInMilliseconds }): Promise<string> {
      await sleep(statusBarSettleDelayInMilliseconds);
      return document.querySelector('.status-bar')?.textContent ?? '';
    },
    input: { statusBarSettleDelayInMilliseconds: STATUS_BAR_SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

/**
 * Puts the staged note's text back on disk and opens it in a fresh tab in reading view.
 *
 * A fresh tab, with the others closed, leaves no lit back arrow in the view header, so the last frame equals
 * the first.
 */
async function resetNote(): Promise<void> {
  await pollInObsidian({
    input: { noteContent: NOTE_CONTENT, notePath: NOTE_PATH },
    async poll({ app, notePath }): Promise<string> {
      const note = app.vault.getFileByPath(notePath);
      const view = app.workspace.getMostRecentLeaf()?.view;
      const isPreview = (view as MarkdownView | undefined)?.getMode() === 'preview';
      return note && isPreview ? await app.vault.read(note) : '';
    },
    async start({ app, noteContent, notePath }): Promise<void> {
      const note = app.vault.getFileByPath(notePath);
      if (!note) {
        throw new Error('The staged note is missing.');
      }

      const oldLeaves = app.workspace.getLeavesOfType('markdown');
      const leaf = app.workspace.getLeaf('tab');
      for (const oldLeaf of oldLeaves) {
        oldLeaf.detach();
      }

      await app.vault.modify(note, noteContent);

      await leaf.setViewState({
        active: true,
        state: { file: notePath, mode: 'preview' },
        type: 'markdown'
      });
      app.workspace.setActiveLeaf(leaf, { focus: true });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the staged note never showed its text',
    until: (value: string): boolean => value === NOTE_CONTENT,
    vaultPath: vaultPath()
  });

  await settle();
}

async function settle(): Promise<void> {
  await evalInObsidian({
    async callback({ settleDelayInMilliseconds }): Promise<void> {
      await sleep(settleDelayInMilliseconds);
    },
    input: { settleDelayInMilliseconds: SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

/**
 * Presses the text into the focused field, one trusted key at a time.
 *
 * @param text - What to type.
 */
async function typeKeys(text: string): Promise<void> {
  await evalInObsidian({
    async callback({ lib: { pressKey }, text: keys }): Promise<void> {
      // Sequential on purpose: keystrokes are ordered, and pressing them in parallel would race the field.
      for (const character of keys) {
        await pressKey({ key: character });
      }
    },
    input: { text },
    vaultPath: vaultPath()
  });
}

function vaultPath(): string {
  return getTemporaryVault().path;
}

/**
 * Waits until the Hotkeys list shows both demo commands and nothing else.
 */
async function waitForHotkeyRows(): Promise<void> {
  await pollInObsidian({
    input: { fallbackCommandName: FALLBACK_COMMAND_NAME, primaryCommandName: PRIMARY_COMMAND_NAME },
    poll({ fallbackCommandName, primaryCommandName }): boolean {
      const names = [...document.querySelectorAll('.modal.mod-settings .setting-item:not(.setting-item-heading) .setting-item-name')]
        .filter((element) => element instanceof HTMLElement && element.offsetParent !== null)
        .map((element) => element.textContent);
      return names.some((name) => name.includes(primaryCommandName)) && names.some((name) => name.includes(fallbackCommandName));
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the Hotkeys list never showed both commands',
    until: (isShown: boolean): boolean => isShown,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Waits until the status bar shows the given text.
 *
 * @param expectedText - The status bar text to wait for.
 */
async function waitForStatusBarText(expectedText: string): Promise<void> {
  await pollInObsidian({
    poll(): string {
      return document.querySelector('.status-bar')?.textContent ?? '';
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: `the status bar never showed ${expectedText}`,
    until: (text: string): boolean => text === expectedText,
    vaultPath: vaultPath()
  });
  await settle();
}
