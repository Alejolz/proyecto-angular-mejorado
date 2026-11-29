import { startVitest } from 'vitest/node';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const suite = process.argv[2] || 'qa-baseline';
const context = await startVitest('test', [], {
  root,
  config: false,
  include: [`.angular/${suite}/**/*.spec.js`],
  environment: 'jsdom',
  globals: true,
  setupFiles: ['.angular/qa-setup.mjs'],
  watch: false,
  reporters: ['default'],
  server: { deps: { inline: [/@angular\//] } },
});
if (!context) process.exitCode = 1;
else {
  if (context.state.getUnhandledErrors().length || context.state.getFiles().some(file => file.result?.state === 'fail')) process.exitCode = 1;
  await context.close();
}
