#!/usr/bin/env bash
cd "$CLAUDE_PROJECT_DIR" || exit 0
input=$( cat )
file=$( jq -r '.tool_input.file_path // ""' <<< "$input" )
file=${file#"$CLAUDE_PROJECT_DIR"/}
[[ $file == e2e/*.spec.js ]] && git cat-file -e "HEAD:./$file" 2>/dev/null || exit 0

# adding a test is fine, as long as the old lines stay and nothing gets skipped
jq -e '.tool_input | .old_string as $old | $old and ( .new_string
  | contains( $old ) and ( test( "\\.(skip|fixme|only)\\b" ) | not ) )' <<< "$input" > /dev/null && exit 0

jq -n --arg f "$file" '{ hookSpecificOutput: {
  hookEventName: "PreToolUse",
  permissionDecision: "ask",
  permissionDecisionReason: ( $f + " is an existing test. Was this behavior meant to change?" )
} }'
