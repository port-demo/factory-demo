# Shadow Software Factory

One agent, one task, no Port. It clones the repository, plans, makes the change, runs the project's checks and
opens a pull request. It never merges.

## What you need

Node 22 or later, [Claude Code](https://claude.com/claude-code) (`claude`, signed in) and the GitHub CLI (`gh`,
signed in with access to the repository). Commits use the git author of the folder you start it from, or else of the
checkout the agent lives in.

## Use it

From the root of this repository:

```bash
node shadow-factory/agent.mjs
```

It asks what to do. You can also give the task directly:

```bash
node shadow-factory/agent.mjs "show the item count in the cart heading"
```

Then watch it: it clones the repository into its own folder, shows its plan, makes the change, runs the tests and the
build, and opens a pull request into `main`. The link appears on the right and is printed again when you quit. Review and
merge it yourself. To ask for a change, press `f` when it has finished.

## The screen

The activity log on the left (`●` the agent talking, `·` a tool call, `✗` a failed or blocked call). On the right:
its plan, the changed files, then the result, pull request and checks.

| Key | |
|---|---|
| `d` | read the diff, `esc` to go back |
| `↑↓` space | scroll |
| `f` | when a turn ends, ask for more in the same session |
| `q` | quit; twice to stop a working agent |

## What holds it back

Very little, which is the difference from `byo-factory/`. It runs as you, with no sandbox, and uses your GitHub
sign-in to push. It works in its own clone, so your checkout is not touched. Claude Code's auto mode screens shell
commands, and `gh pr merge` and force-push are denied by name, which a determined command could get around. The
checks on screen are what the agent says it ran; CI on the pull request is the independent check.

| Variable | Default |
|---|---|
| `SHADOW_REPO` | `https://github.com/port-demo/factory-demo.git` |
| `SHADOW_WORKSPACE` | `~/Code/shadow-factory-workspace` (one folder per run: the clone and `log.jsonl`) |
| `SHADOW_MODEL` | `sonnet` |

Tests: `node --test shadow-factory/*.spec.mjs`
