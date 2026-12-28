# Bring your own factory

Port governs, outside agents do the work. You give it a request; three Claude Code workers do the Spec, Build and
Review stages of the `shop_byo_factory` line, and Port decides at each checkpoint whether the work moves on. For the
same job without Port, see [shadow-factory](../shadow-factory/README.md).

Run every command below from the root of this repository.

## What you need

- A Mac with Node 22 or later and [Claude Code](https://claude.com/claude-code) (`claude`), on a Claude subscription
- [Homebrew](https://brew.sh), for the containers: `brew install colima docker`
- Access to the demo Port org, with its API credentials in `~/port-creds.env` as `PORT_CLIENT_ID` and
  `PORT_CLIENT_SECRET` (only for the first-time setup)
- Optional: your Slack account linked to the Port bot, to be messaged about approvals

## Set up once

**1. The workers' identities.**

```bash
node byo-factory/setup.mjs
```

This creates one Port service account per worker (`byo-factory-spec`, `-build`, `-review`) using the org
credentials in `~/port-creds.env`, keeps their secrets in the macOS Keychain, and connects each account to its
Git connector (`connect.mjs`). The accounts already exist in the demo org, and their secrets are only in the Keychain of
the laptop that created them: on another laptop, setup says so, and the accounts need new credentials.

**2. The machine the containers run on.**

```bash
mkdir -p "$HOME/Code/byo-factory-workspace"
```

```bash
colima start --mount "$HOME/Code/byo-factory-workspace:w"
```

**3. A Claude token for the workers.** Containers cannot use your Mac's Claude sign-in.

```bash
claude setup-token
```

```bash
node byo-factory/factory.mjs claude-token
```

The second command asks for the token that the first printed, and keeps it in the Keychain.

## Use it

After a restart of the Mac, run `colima start` first. Then:

```bash
node byo-factory/factory.mjs "show the item count in the cart heading"
```

Or pass an existing `wi-XXXXXXXX`, or run it with no argument and type either one when asked. Approvals happen in Port. While waiting, the runner looks again every
10 seconds (`r` looks now).

The first run builds the worker image, which takes a few minutes. After updating `claude`, rebuild it with
`node byo-factory/factory.mjs build-image`.

1. Answer `Y` to sign in to Port as yourself (once; it is remembered).
2. Type what you want built. The Spec worker files a work item and writes the spec.
3. Read the spec with `v` and approve it with `y` (or in Port). Build starts by itself and opens a pull request.
4. When CI is green, Review runs. A high-risk change waits for another approval.
5. Merge the pull request in GitHub. That is the release.

| Command | |
|---|---|
| `node byo-factory/factory.mjs` | asks for a request or a work item |
| `node byo-factory/factory.mjs "<request>"` | files it and works it |
| `node byo-factory/factory.mjs wi-XXXXXXXX` | picks up an existing item |
| `node byo-factory/factory.mjs logout` | forgets your Port sign-in |
| `node byo-factory/factory.mjs claude-token` | replaces the workers' Claude token |
| `node byo-factory/factory.mjs build-image` | rebuilds the worker image |

## The stages

| Stage (`shop_byo_factory`) | Worker | vMCP | What must pass |
|---|---|---|---|
| Spec | Sonnet | `byo-spec` | a person approves in Port |
| Build | Sonnet | `byo-factory-agent` | CI green on the PR |
| Review | Opus | `byo-review` (cannot write to GitHub) | risk matches the catalog; a person approves if high |
| Release | none | none | a person merges the PR in GitHub |

Each worker is a fresh headless Claude Code session with only its vMCP and its shell and file tools, in its own
container, which sees its folder under `~/Code/byo-factory-workspace/<work item>/` and nothing else of yours. Each worker signs in as its own service account, which is
also the assignee of its stage. The runner reads where the work item is through the worker's vMCP and runs the
worker for that stage. New work is filed for you when signed in, otherwise for `BYO_FACTORY_REQUESTER`; that person gets the approvals. Cost is what Claude Code reports, sent with each
stage report (the report turn itself is not counted).

## Approvals and your sign-in

Approvals go to the person who asked, and Port sends them a Slack direct message (`notify.slack`). Port only
messages people who have linked their Slack account to the Port bot, and the request must be filed as you.

The runner offers to sign you in (browser, OAuth) when it starts, or press `s`. That is your own identity, not a
worker's. Signed in, new work is filed as you, and when an approval waits for you: `v` reads it, `y` approves
(press `y` again to confirm), `n` declines with a reason. You sign in once: the runner
keeps the refresh token in the macOS Keychain and signs you in from it on later runs, until Port ends it.
`node byo-factory/factory.mjs logout` removes it. Workers run in containers with no access to the Keychain, so they cannot read it.
Questions are still answered in Port.

## GitHub access

A worker's container has no `git`, `gh`, `ssh` or Keychain, and none of your files or sign-ins. It is given its work
folder, its service account token and a Claude token.

| Worker | Gets the code | Writes to GitHub |
|---|---|---|
| Spec | reads files with `github_byo_read_get_file_contents`; no shell | nothing |
| Build | the runner puts a copy in `./code` (no `.git`) | `github_byo_create_branch`, `push_files`, `create_pull_request` |
| Review | a copy in `./code` and the diff in `./change.diff` | nothing |

The runner fetches that copy from the public repo without signing in, because tests need the files on disk.
The two connectors, `github_byo` and `github_byo_read`, offer only those tools: no merge. The containers have open
network access, so a worker can read public sites, but has nothing to push with. `BYO_FACTORY_RUNTIME=local` runs
workers straight on the machine instead, with only name-based blocks.

## The screen

Work and the activity log on the left, divided by stage. Each section opens with a bar giving the stage, who
works it, how it stands and what it cost; the bar stays on top while its lines scroll. Inside a section:

| Mark | Line in the log |
|---|---|
| `●` | the agent talking |
| `◆` | a Port tool call (MCP) |
| `·` | a local tool call, with paths from inside the worker's folder |
| `✗` | a call that failed or was blocked |
| `✓` | what the worker reports at the end |
| `›` | the runner |

On the right: the line as a column with each stage's model and cost, the changed files with lines added and
removed, then for the selected stage its skills, Port tools, local tools, what is blocked, Port's checks and outputs.
`1`-`4` shows one stage, its log on the left included, `0` shows all of them again, `↑↓` and space scroll the log, `r` checks Port now, `q` quits.

| Key | Full-screen view (`esc` goes back, arrows and space scroll) |
|---|---|
| `a` | each artifact in full, `←→` to move between them |
| `d` | the code changes: Build's working copy, or the published branch |
| `v` | the approval that is waiting |
| `i` | the runtime of each worker: where it runs, what it can reach, process, session, time, cost; `←→` to switch |

Each item keeps its log in `~/Code/byo-factory-workspace/<work item>/log.jsonl`, so a stage can be read after it ends
or in a later run. Artifacts and `changes.diff` are saved in `~/Code/byo-factory-workspace/<work item>/artifacts/`. The screen stays
open when a work item is done.

## Tests

```bash
node --test byo-factory/*.spec.mjs
```

They are named `*.spec.mjs` so that the shop's own `npm test`, which CI and the workers run, leaves them out.
