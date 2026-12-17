#!/usr/bin/env bash
cd "$CLAUDE_PROJECT_DIR" || exit 0
input=$( cat )
file=$( jq -r '.tool_input.file_path // ""' <<< "$input" )
file=${file#"$CLAUDE_PROJECT_DIR"/}
before=$( git show "HEAD:./$file" 2>/dev/null ) && [[ $file == e2e/*.spec.js ]] || exit 0

# the spec as it will look after the edit
after=$( jq -Rsr --argjson in "$input" '$in.tool_input as $edit
  | $edit.content // ( split( $edit.old_string ) | join( $edit.new_string ) )' < "$file" )

# fine, as long as no committed line goes away and nothing gets skipped
diff <( echo "$before" ) <( echo "$after" ) | grep -qE '^<|^>.*\.(skip|fixme|only)\b' || exit 0

jq -n --arg f "$file" '{ hookSpecificOutput: {
  hookEventName: "PreToolUse",
  permissionDecision: "ask",
  permissionDecisionReason: ( $f + " is an existing test. Was this behavior meant to change?" )
} }'
