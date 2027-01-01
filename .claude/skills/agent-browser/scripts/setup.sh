#!/usr/bin/env bash
# Installs the reviewed agent-browser version. Run once per new container.
set -euo pipefail

VERSION=0.45.1

if [ "$(agent-browser --version 2>/dev/null || true)" != "agent-browser $VERSION" ]; then
  npm install -g "agent-browser@$VERSION"
fi

if [ -x /opt/pw-browsers/chromium ]; then
  echo "Use the browser already here: export AGENT_BROWSER_EXECUTABLE_PATH=/opt/pw-browsers/chromium"
else
  agent-browser install
fi
agent-browser --version
