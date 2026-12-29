const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '..', 'extension');
const manifest = require(path.join(dir, 'manifest.json'));

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

// Runs the content scripts against a fake page that has one button per selector. Each
// button ignores its first `deaf` clicks, like a Jira button drawn before its click
// handler is attached, and after that expands on a click.
async function run(saved, deaf = 0) {
  const buttons = {};
  const page = {
    chrome: {
      storage: {
        sync: { get: (_keys, callback) => callback(saved) },
        onChanged: { addListener() {} },
      },
    },
    setTimeout: (callback) => setImmediate(callback), // no real waiting between retries
    document: {
      documentElement: {},
      querySelectorAll(selector) {
        buttons[selector] ??= {
          clicks: 0,
          isConnected: true,
          disabled: false,
          collapsed: true,
          matches() { return this.collapsed; }, // the selectors only match a collapsed section
          click() {
            this.clicks++;
            if (this.clicks > deaf) this.collapsed = false;
          },
        };
        return [buttons[selector]];
      },
    },
    MutationObserver: class {
      constructor(callback) { page.mutate = callback; }
      observe() {}
    },
  };
  vm.createContext(page);
  for (const file of manifest.content_scripts[0].js) {
    vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), page);
  }
  await settle();

  // The user collapses every section again, and the page changes: nothing may be re-clicked.
  for (const button of Object.values(buttons)) button.collapsed = true;
  page.mutate();
  await settle();

  const clicks = {};
  for (const { key, selector } of vm.runInContext('TARGETS', page)) {
    clicks[key] = buttons[selector]?.clicks ?? 0;
  }
  return clicks;
}

test('clicks every target once by default', async () => {
  assert.deepStrictEqual(await run({}), { description: 1, childItems: 1, linkedItems: 1, details: 1 });
});

test('skips a target that is switched off', async () => {
  assert.deepStrictEqual(await run({ childItems: false }), { description: 1, childItems: 0, linkedItems: 1, details: 1 });
});

test('keeps clicking a button until it responds', async () => {
  assert.deepStrictEqual(await run({}, 3), { description: 4, childItems: 4, linkedItems: 4, details: 4 });
});

test('gives up on a button that never responds', async () => {
  assert.deepStrictEqual(await run({}, Infinity), { description: 60, childItems: 60, linkedItems: 60, details: 60 });
});

// Firefox refuses sync storage to an extension without a fixed ID, and then nothing expands.
test('manifest has the ID that Firefox needs', () => {
  assert.match(manifest.browser_specific_settings.gecko.id, /^[\w.-]+@[\w.-]+$/);
});

test('manifest only names files that exist', () => {
  const files = [
    ...manifest.content_scripts.flatMap((script) => script.js),
    ...Object.values(manifest.icons),
    manifest.options_ui.page,
  ];
  for (const file of files) assert.ok(fs.existsSync(path.join(dir, file)), file);
});
