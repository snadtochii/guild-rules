# guild-rules

Shared ESLint, TypeScript and Prettier settings. A project installs this package and keeps only the rules that are true just for that project.

The [guild](https://github.com/snadtochii/feature-pipeline/tree/main/plugins/guild) plugin holds the written rules that agents follow. This package enforces the ones a tool can check.

## What is in it

| Import                                       | What it sets                                                                                                                             |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `@snadtochii/guild-rules/eslint`             | `react`: the recommended ESLint and typescript-eslint rules, React hooks, JSX accessibility, and braces on every `if`, `for` and `while` |
| `@snadtochii/guild-rules/tsconfig/app.json`  | Strict TypeScript for app code                                                                                                           |
| `@snadtochii/guild-rules/tsconfig/node.json` | Strict TypeScript for config files and TypeScript scripts                                                                                |
| `@snadtochii/guild-rules/prettier`           | Single quotes, trailing commas, 100 columns                                                                                              |

The plugin versions are pinned, so one version of this package always means the same rules.

## Set up a project

The package is installed from GitHub, not from npm:

```sh
pnpm add -D "github:snadtochii/guild-rules#semver:^1.0.0" eslint@^10 typescript@~6.0
```

Keep both versions as written. The rules need ESLint 10, and typescript-eslint does not support TypeScript 7 yet: with it, ESLint stops before it checks a file.

`eslint.config.js`:

```js
import { react } from '@snadtochii/guild-rules/eslint';

export default react;
```

`tsconfig.app.json`:

```json
{
  "extends": "@snadtochii/guild-rules/tsconfig/app.json",
  "compilerOptions": {
    "types": ["vite/client", "node"],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
```

`tsconfig.node.json`:

```json
{
  "extends": "@snadtochii/guild-rules/tsconfig/node.json",
  "compilerOptions": {
    "types": ["node"]
  },
  "include": ["vite.config.ts", "scripts"]
}
```

JavaScript scripts are read for their types but not type-checked. Write a script in TypeScript to have it checked.

`package.json`, in a project that uses Prettier:

```json
{
  "prettier": "@snadtochii/guild-rules/prettier"
}
```

pnpm reports that `eslint-plugin-jsx-a11y` does not list ESLint 10 as supported. The plugin works with ESLint 10, and the tests here run it.

## Add a project's own rules

```js
import { defineConfig } from 'eslint/config';
import { react } from '@snadtochii/guild-rules/eslint';

export default defineConfig(react, {
  files: ['src/**/*.{ts,tsx}'],
  rules: { 'no-console': 'error' },
});
```

If a project sets a rule that this package also sets, the project's options replace the shared ones.

## Change a rule

A rule starts in the project that needs it, and moves here when a second project needs it.

1. Change the setting, and add code that the rule must reject to `test/rules.test.js`. Set a rule to `error`, because lint passes with a warning.
2. Run `pnpm lint` and `pnpm test`.
3. Raise `version` in `package.json`: the last number for a fix, the minor number for a new or stricter rule, the major number when projects must edit their own files to upgrade. Put the new version into the command under [Update a project](#update-a-project) as well.
4. After the merge, tag that commit on `main` with the same version, for example `git tag v1.1.0 && git push origin v1.1.0`.

## Update a project

Put the new version in the range:

```sh
pnpm add -D "github:snadtochii/guild-rules#semver:^1.2.0"
pnpm lint
```

A project stays on its version until you run this. The old range would not do: with it, pnpm 12 keeps the version it has. `pnpm update` works too, but pnpm 11 then updates other packages as well.
