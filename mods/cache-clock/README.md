# cache-clock

A status line for Claude Code that shows how much of the session you have used and how long the
prompt cache will stay warm. It draws at the end of the prompt hint row.

```
ctx [████░░░░░░] 41%  $3.13  cache warm 41m  5h 24% 2h13m  wk 80% 4d6h  Opus 5.5 (high)  ~/code (main)
```

## Why

An idle session that lets its prompt cache lapse pays to write the whole prefix again on the next
message. The countdown tells you when that is about to happen, and the Keep warm button resets it
with one small request.

## What the line shows

| Part | Meaning | Colour |
|---|---|---|
| `ctx [bar] 41%` | Context window fill | Green under 50%, yellow from 50%, red from 80% |
| `$3.13` | Session cost | Plain under $10, yellow from $10, red from $25 |
| `cache warm 41m` | Time until the prompt cache expires | Green while warm, yellow while cooling, red once cold |
| `5h 24% 2h13m` | 5-hour usage and time to its reset | Same grades as context |
| `wk 80% 4d6h` | Weekly usage and time to its reset | Same grades as context |
| `Opus 5.5 (high)` | Model and the main thread's effort | Dim |
| `~/code (main)` | Working directory and git branch | Branch turns red on a protected branch |

A part with no data drops out of the line. The cache counts as cooling in the last 10 minutes of a
1-hour TTL and the last 60 seconds of a 5-minute one.

## Counts row

A second, dim row under the line counts the session's work:

```
turns 14  tools 82 · read 40 bash 22 edit 9 mcp 6 agent 3 other 2  sub 37
```

`turns` and `tools` cover the main thread only. Tool calls fall into `read` (Read, Grep, Glob and
any CodeGraph MCP tool), `edit` (Edit, Write, NotebookEdit), `bash`, `agent` (Agent, Workflow),
`mcp` (any other `mcp__` tool), `web` (WebSearch, WebFetch) and `other`; a category with no calls
drops out. `sub` is the total of every subagent's tool calls. Calls are counted as they run, and
the row redraws at the end of each turn and on the 30-second tick. `/clear` resets it, compaction
does not. Calls made before the plugin loaded are not counted.

## Tool call history

The counts row ends in a `history` button. A click opens a pane listing the session's
main-thread tool calls, newest first, one row each: the local time the call started, the tool
name, and its input squeezed onto the rest of the row. A call that answered is green. A call that
failed is red, whether the tool reported an error or a hook denied it. Point at a red row to see
the first lines of its error under it.

Click a row, or move to it with Tab and press Enter, to expand it: every input argument on its
own line, then the full error for a failed call. One row is open at a time. Opening another
closes the first, and clicking the open row closes it. The pane takes the keys while it is open,
and Esc closes it.

The pane keeps the last 200 calls for the session. Each input is cut to 500 characters, with a
note of how much was left out, and each error to 2,000. Edit, Write and NotebookEdit calls keep
their name and time only, because their inputs are whole file bodies. `/clear` empties the list,
a plugin reload keeps it, and subagent calls are left out. Hover needs the fullscreen layout
(`"tui": "fullscreen"`), where the terminal tracks the pointer.

## Keep warm

While the cache is cooling, a Keep warm button appears in the band above the prompt. One press
sends a tiny forked request ("Reply with OK."), which reads the cached prefix and restarts its
TTL. That request costs a cache read of your current context plus a few output tokens.

## Install

```
/plugin install cache-clock --marketplace PranamRDoshi/dotclaude
```

Needs Claude Code 2.1.287 or later, and `git` on the path for the branch name. If you already
have a `statusLine` in your settings, you will see both; remove the old one.

## Options

| Option | Default | Meaning |
|---|---|---|
| `fallbackTtl` | `1h` | The TTL to assume when a response does not say which one it wrote. `none` keeps the clock dark until a response does say. |
| `protectedBranches` | `main,master,develop` | Comma-separated branch names drawn red. Empty flags none. |

## Known limits

- The home folder shortens to `~` on macOS and Linux layouts only.
- A plugin listed before cache-clock in `enabledPlugins` that denies a call without passing it on
  hides that call from the counts and the history, since cache-clock never sees it.
- The branch comes from `git` through the engine's process API, which the engine marks as CLI
  only. In the desktop app the branch may be missing.
