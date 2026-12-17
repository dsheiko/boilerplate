#!/usr/bin/env bash
cd "$CLAUDE_PROJECT_DIR" || exit 0
file=$( jq -r '.tool_input.file_path // ""' )
file=${file#"$CLAUDE_PROJECT_DIR"/}
if [[ $file == e2e/*.spec.js ]] && git cat-file -e "HEAD:./$file" 2>/dev/null; then
  jq -n --arg f "$file" '{ hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "ask",
    permissionDecisionReason: ( $f + " is an existing test. Was this behavior meant to change?" )
  } }'
fi
