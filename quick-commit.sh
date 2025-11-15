#!/bin/bash
# Quick commit script - commit all changes with a message

if [ -z "$1" ]; then
  # No message provided, use default
  MESSAGE="Update: $(date '+%Y-%m-%d %H:%M:%S')"
else
  # Use provided message
  MESSAGE="$1"
fi

git add .
git commit -m "$MESSAGE

🤖 Generated with Claude Code"

git push

echo "✅ Committed & Pushed: $MESSAGE"
