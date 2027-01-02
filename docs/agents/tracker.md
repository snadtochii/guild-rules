# Tracker

What `lean` needs to know about this project: where its tickets are, how their state changes, and how work is checked, branched and proven here. Written by `/lean:setup`. Edit it when the project changes.

## Tickets

Tickets are folders under `claudedocs/tickets/` in the main checkout, which is the first path `git worktree list` prints, written by `feature:discover`. A linked worktree holds none.

A ticket's folder is named by its ID and sits in a state folder (`backlog/`, `in-progress/`, `review/`, `done/`):

- `<state>/<ID>/01-spec.md` is a ticket.
- `<state>/<ID>/prd.md` is an epic. Its children are `<state>/<ID>/tasks/<CHILD-ID>/01-spec.md`.

**Fetch a ticket.** Glob there for `*/<ID>/` and `*/*/tasks/<ID>/`, then read `01-spec.md`: its acceptance criteria are the contract. For an epic's child, read the epic's `prd.md` too, because its cross-cutting constraints bind every child. An `exploration.md` beside either holds earlier notes on the code: a head start to verify.

**Frontmatter.** `status`; `complexity`; `blocked_by`, the tickets that must be `done` or `cancelled` first; `repos`, absent here, because the root is the repository.

**Artifacts** go into the ticket's folder, and an epic's own into the epic's folder. The folder moves when the state changes.

## State

Only `/lean:ship` changes a ticket's state, and only with these commands, run from anywhere in the project:

```bash
lean-tracker start <ID>            # work begins, or begins again
lean-tracker review <ID>           # its work is in an open pull request, its own or its epic's
lean-tracker done <ID>             # that pull request has merged into the default branch
lean-tracker frontier <EPIC-ID>    # the epic's children, and the ones ready to build
```

Each prints JSON with the ticket's new `dir`, or exits non-zero with an `error`, having changed nothing. An epic follows its children and is never moved by name.

`frontier` lists the epic's `children` and the `ready` ones: unfinished, with every blocker landed. A sibling that is `in-review` has landed, because its work is on the integration branch. `missing` lists declared children that have no spec yet. `complete` is true once every declared child is in review or finished and at least one is in review.

## Checks

Run in this order, from the repository's root. All must pass.

1. `pnpm lint`
2. `pnpm test`

## Branches and pull requests

- Default branch: `main`
- Pull requests: GitHub, through `gh`.
- Reviewers on GitHub: `claude` and `codex`.

## Worktrees

A ticket's worktree is `<repository>/../<repository-name>-worktrees/<ID>`. Prepare a new one with `pnpm install --frozen-lockfile`.

## Browser proof

None. The pull request says the change was not browser-verified.

## Lessons

None.
