import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {parse} from 'yaml';

const workflow = parse(readFileSync(new URL('../workflows/ci.yml', import.meta.url), 'utf8'));
const step = workflow.jobs.unit.steps.find(({name}) => name === 'Measure base revision coverage for changed-line mode');

// Runs the real step script with git, npm and the coverage gate stubbed. Like vitest, the npm stub
// writes no report for a failing run unless --coverage.reportOnFailure reaches it.
function measure({event = 'push', status = 0, report = '{}'} = {}) {
  const root = mkdtempSync(join(tmpdir(), 'base-coverage-'));
  try {
    const bin = join(root, 'bin');
    const workspace = join(root, 'workspace');
    for (const dir of [bin, join(workspace, '.github'), join(workspace, '.clouseau-ci/bin'), join(workspace, 'coverage')]) mkdirSync(dir, {recursive: true});
    writeFileSync(join(workspace, '.github/clouseau.json'), '{}');
    writeFileSync(join(workspace, '.clouseau-ci/bin/coverage-gate.cjs'),
      "console.log(process.argv[2] === 'mode' ? 'changed_lines' : '{\"totals\":1}');");
    writeFileSync(join(bin, 'git'), `#!/bin/sh
case "$1 $2" in
  "show "*) echo '{}' ;;
  "worktree add") mkdir -p "$4" ;;
esac
`);
    writeFileSync(join(bin, 'npm'), `#!/bin/sh
test "$1" = ci && exit 0
if test "$STUB_STATUS" = 0 || case "$*" in *--coverage.reportOnFailure*) true ;; *) false ;; esac; then
  if test -n "$STUB_REPORT"; then mkdir -p coverage; printf %s "$STUB_REPORT" > coverage/coverage-final.json; fi
fi
exit "$STUB_STATUS"
`);
    for (const stub of ['git', 'npm']) chmodSync(join(bin, stub), 0o755);
    return spawnSync('bash', ['-e', '-c', step.run], {
      cwd: workspace,
      encoding: 'utf8',
      env: {
        PATH: `${bin}:${process.env.PATH}`, BASE_SHA: 'a'.repeat(40), EVENT_NAME: event,
        RUNNER_TEMP: root, GITHUB_WORKSPACE: workspace, STUB_STATUS: String(status), STUB_REPORT: report,
      },
    });
  } finally {
    rmSync(root, {recursive: true, force: true});
  }
}

test('a push measures a baseline from a parent whose tests fail', () => {
  const result = measure({status: 1});
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /::warning::Base revision/);
});

test('a green base is measured for pushes and pull requests', () => {
  for (const event of ['push', 'pull_request']) assert.equal(measure({event}).status, 0, event);
});

test('a missing or unparseable base report fails the step', () => {
  for (const status of [0, 1]) {
    for (const report of ['', 'not json']) assert.notEqual(measure({status, report}).status, 0, `${status} ${report}`);
  }
});

test('a pull request keeps the strict base run', () => {
  assert.equal(measure({event: 'pull_request', status: 1}).status, 1);
});
