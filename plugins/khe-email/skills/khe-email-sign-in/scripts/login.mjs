import { spawnSync } from 'node:child_process'

// Codex owns the browser, callback and credential store. Its output can
// include the one-time authorization URL, so keep it out of chat and logs.
const result = spawnSync(process.platform === 'win32' ? 'codex.exe' : 'codex',
  ['mcp', 'login', 'khe_email'], {
    stdio: 'ignore',
    windowsHide: true,
    timeout: 240_000
  })

if (result.status === 0) {
  console.log('Codex completed KHE Email sign-in.')
} else {
  const reason = result.error?.code
  console.error(reason === 'ENOENT' ? 'Codex CLI is unavailable on this device.'
    : reason === 'ETIMEDOUT' ? 'KHE Email sign-in timed out.'
    : 'KHE Email sign-in did not complete. Check the plugin and browser connection.')
  process.exitCode = 1
}
