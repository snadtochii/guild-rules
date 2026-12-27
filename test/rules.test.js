import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { react } from '@snadtochii/guild-rules/eslint';
import prettierConfig from '@snadtochii/guild-rules/prettier';
import { ESLint } from 'eslint';
import prettier from 'prettier';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');
const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: react });

const ERROR = 2;

const lintMessages = async (filePath, code) => {
  const [result] = await eslint.lintText(code, { filePath: path.join(root, filePath) });
  return result.messages;
};

const rejected = [
  [
    'curly',
    'src/a.ts',
    'export const a = (b: boolean) => {\n  if (b) return 1;\n  return 2;\n};\n',
  ],
  ['curly', 'scripts/a.mjs', 'export const a = (b) => {\n  if (b) return 1;\n  return 2;\n};\n'],
  [
    'curly',
    'vite.config.mts',
    'export const a = (b: boolean) => {\n  if (b) return 1;\n  return 2;\n};\n',
  ],
  ['curly', 'scripts/a.cjs', 'exports.a = (b) => {\n  if (b) return 1;\n  return 2;\n};\n'],
  ['no-undef', 'scripts/a.mjs', 'window.close();\n'],
  [
    'preserve-caught-error',
    'src/a.ts',
    "try {\n  close();\n} catch (error) {\n  throw new Error('failed');\n}\n",
  ],
  ['@typescript-eslint/no-explicit-any', 'src/a.ts', 'export const a = (b: any) => b;\n'],
  ['@typescript-eslint/no-unused-vars', 'src/a.ts', 'const a = 1;\n'],
  ['jsx-a11y/alt-text', 'src/a.tsx', 'export const A = () => <img src="a.png" />;\n'],
  [
    'react-hooks/rules-of-hooks',
    'src/a.tsx',
    "import { useState } from 'react';\nexport function A({ b }: { b: boolean }) {\n  if (b) {\n    useState(0);\n  }\n  return null;\n}\n",
  ],
  [
    'react-hooks/exhaustive-deps',
    'src/a.tsx',
    "import { useEffect } from 'react';\nexport function A({ b }: { b: string }) {\n  useEffect(() => {\n    document.title = b;\n  }, []);\n  return null;\n}\n",
  ],
];

for (const [rule, filePath, code] of rejected) {
  test(`ESLint fails on ${rule} in ${filePath}`, async () => {
    const reported = (await lintMessages(filePath, code)).find(({ ruleId }) => ruleId === rule);
    assert.equal(reported?.severity, ERROR);
  });
}

test('ESLint accepts clean code', async () => {
  const component = 'export const A = () => <img src="a.png" alt="A" />;\n';
  const script = "process.stdout.write('done');\n";
  assert.deepEqual(await lintMessages('src/a.tsx', component), []);
  assert.deepEqual(await lintMessages('scripts/a.mjs', script), []);
  assert.deepEqual(await lintMessages('scripts/a.cjs', script), []);
  assert.deepEqual(await lintMessages('packages/core/scripts/a.mjs', script), []);
});

test('ESLint skips generated files and other worktrees, in every package', async () => {
  for (const ignored of [
    'src/routeTree.gen.ts',
    'dist/a.js',
    '.claude/worktrees/b/src/a.ts',
    'apps/web/src/routeTree.gen.ts',
    'apps/web/dist/a.js',
    'apps/web/.output/server/index.mjs',
    'packages/core/dist/a.js',
  ]) {
    assert.equal(await eslint.isPathIgnored(path.join(root, ignored)), true, ignored);
  }
});

test('ESLint lints the source files of every package', async () => {
  for (const linted of ['src/a.ts', 'apps/web/src/a.tsx', 'packages/core/src/distance/a.ts']) {
    assert.equal(await eslint.isPathIgnored(path.join(root, linted)), false, linted);
  }
});

const typeErrors = (config, code) => {
  const file = path.join(root, 'sample.ts');
  const { options, errors } = ts.parseJsonConfigFileContent(
    { extends: `./tsconfig/${config}.json`, files: [file], compilerOptions: { types: [] } },
    ts.sys,
    root,
  );
  assert.deepEqual(errors, []);
  const host = ts.createCompilerHost(options);
  const readSource = host.getSourceFile;
  host.getSourceFile = (name, ...rest) =>
    name === file ? ts.createSourceFile(name, code, options.target) : readSource(name, ...rest);
  const program = ts.createProgram([file], options, host);
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => diagnostic.code);
};

const UNTYPED_PARAMETER = 7006;
const UNUSED_NAME = 6133;
const SWITCH_FALLTHROUGH = 7029;

test('TypeScript rejects untyped parameters in app and config files', () => {
  assert.deepEqual(typeErrors('app', 'export const a = (b) => b;'), [UNTYPED_PARAMETER]);
  assert.deepEqual(typeErrors('node', 'export const a = (b) => b;'), [UNTYPED_PARAMETER]);
});

test('TypeScript rejects unused names and switch fallthrough in app code', () => {
  assert.deepEqual(typeErrors('app', 'export {};\nconst a = 1;'), [UNUSED_NAME]);
  assert.deepEqual(
    typeErrors(
      'app',
      'export const a = (b: number) => {\n  let c = 0;\n  switch (b) {\n    case 1:\n      c += 1;\n    default:\n      c += 2;\n  }\n  return c;\n};',
    ),
    [SWITCH_FALLTHROUGH],
  );
});

test('TypeScript accepts clean code', () => {
  assert.deepEqual(typeErrors('app', 'export const a = (b: number) => b + 1;'), []);
});

test('Prettier applies the shared style', async () => {
  const formatted = await prettier.format('const a = "b"', { ...prettierConfig, parser: 'babel' });
  assert.equal(formatted, "const a = 'b';\n");
});
