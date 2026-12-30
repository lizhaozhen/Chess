#!/bin/sh
# Claude Code Stop hook: exit 2 sends the errors back to Claude to fix.
# Already retried once after a failure: let it stop, to avoid a loop.
grep -Eq '"stop_hook_active": *true' && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
if ! out=$(make check 2>&1); then
  printf '%s\n' "$out" | tail -40 >&2
  exit 2
fi
