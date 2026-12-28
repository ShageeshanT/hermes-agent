import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { expect, it, vi } from 'vitest'

import { gitFor, reviewList } from './git-review-ops'

// A file of its own: simple-git reports each unlisted key once per process, so the first git run must be this one.
it('runs git with its own config pins without simple-git reporting them', async () => {
  const emitWarning = vi.spyOn(process, 'emitWarning')
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hermes-git-warnings-'))

  try {
    execFileSync('git', ['init', '-q', dir])
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n')

    expect((await reviewList(dir, 'uncommitted', null, 'git')).files.map(file => file.path)).toEqual(['a.txt'])
    await gitFor(dir, 'git').status()

    expect(emitWarning.mock.calls.filter(call => String(call[0]).includes('simple-git'))).toEqual([])
  } finally {
    fs.rmSync(dir, { force: true, recursive: true })
  }
})
