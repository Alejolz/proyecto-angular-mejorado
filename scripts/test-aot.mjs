import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startVitest } from 'vitest/node';
import { rmSync } from 'node:fs';
import path from 'node:path';

// Runs the existing specs with Angular AOT and Vitest, without the esbuild phase of ng test.
const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.resolve(root, '.angular', 'test-aot');
if (!output.startsWith(path.resolve(root) + path.sep) || path.basename(output) !== 'test-aot')
  throw new Error('Directorio de pruebas inválido.');
rmSync(output, { recursive: true, force: true });
const compiler = fileURLToPath(
  new URL('../node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js', import.meta.url),
);
const compilation = spawnSync(
  process.execPath,
  [compiler, '-p', 'tsconfig.spec.json', '--rootDir', 'src', '--outDir', '.angular/test-aot'],
  {
    cwd: root,
    stdio: 'inherit',
  },
);
if (compilation.status !== 0) process.exit(compilation.status ?? 1);

const context = await startVitest('test', [], {
  root,
  config: false,
  include: ['.angular/test-aot/**/*.spec.js'],
  environment: 'jsdom',
  globals: true,
  setupFiles: ['scripts/test-setup.mjs'],
  watch: false,
  reporters: ['default'],
  server: { deps: { inline: [/@angular\//] } },
});
if (!context) process.exitCode = 1;
else {
  if (
    context.state.getUnhandledErrors().length ||
    context.state.getFiles().some((file) => file.result?.state === 'fail')
  )
    process.exitCode = 1;
  await context.close();
}
