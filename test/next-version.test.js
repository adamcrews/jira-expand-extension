const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const script = path.join(__dirname, '..', '.github', 'next-version.sh');

// Keep the machine's own git settings (signing, hooks) out of the throwaway repos.
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

// Builds a repo from steps, then runs the script in it. A step is ['tag', name], or a
// commit: ['manifest', version], ['code', text] (a change in extension/), or ['docs', text].
function nextVersion(steps) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'next-version-'));
  const git = (...args) => execFileSync('git', args, { cwd: repo, env });
  git('init', '-q');
  fs.mkdirSync(path.join(repo, 'extension'));
  for (const [kind, value] of steps) {
    if (kind === 'tag') {
      git('tag', value);
      continue;
    }
    const file = { manifest: 'extension/manifest.json', code: 'extension/content.js', docs: 'README.md' }[kind];
    let content = value;
    if (kind === 'manifest') content = JSON.stringify({ version: value });
    fs.writeFileSync(path.join(repo, file), content);
    git('add', '.');
    git('commit', '-q', '-m', `${kind} ${value}`);
  }
  const output = execFileSync('bash', [script], { cwd: repo, env, encoding: 'utf8' });
  fs.rmSync(repo, { recursive: true, force: true });
  return Object.fromEntries(output.trim().split('\n').map((line) => line.split('=')));
}

test('first release uses the manifest version', () => {
  assert.deepStrictEqual(nextVersion([['manifest', '0.1.1']]), { latest: '', next: '0.1.1' });
});

test('a change to the extension gets the next patch version', () => {
  const steps = [['manifest', '0.1.1'], ['tag', 'v0.1.1'], ['code', 'changed']];
  assert.deepStrictEqual(nextVersion(steps), { latest: 'v0.1.1', next: '0.1.2' });
});

test('tags are ordered as numbers, not text', () => {
  const steps = [['manifest', '0.1.1'], ['tag', 'v0.1.9'], ['code', 'a'], ['tag', 'v0.1.10'], ['code', 'b']];
  assert.deepStrictEqual(nextVersion(steps), { latest: 'v0.1.10', next: '0.1.11' });
});

test('a higher manifest version starts a new minor or major', () => {
  const steps = [['manifest', '0.1.1'], ['tag', 'v0.1.5'], ['manifest', '0.2.0']];
  assert.deepStrictEqual(nextVersion(steps), { latest: 'v0.1.5', next: '0.2.0' });
});

test('nothing to release when only files outside extension/ changed', () => {
  const steps = [['manifest', '0.1.1'], ['tag', 'v0.1.1'], ['docs', 'changed']];
  assert.deepStrictEqual(nextVersion(steps), { latest: 'v0.1.1', next: '' });
});

test('pre-release and other tags are not counted as releases', () => {
  const steps = [['manifest', '0.1.1'], ['tag', 'pr-3'], ['tag', 'v9-test'], ['code', 'changed']];
  assert.deepStrictEqual(nextVersion(steps), { latest: '', next: '0.1.1' });
});
