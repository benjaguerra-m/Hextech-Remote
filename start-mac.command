#!/bin/bash
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required. Install it from https://nodejs.org/"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  npm install || exit 1
fi

node server.js &
SERVER_PID=$!

for _ in $(seq 1 32); do
  if curl -sf "http://127.0.0.1:3000/api/state" >/dev/null 2>&1; then
    break
  fi
  sleep 0.25
done

open "http://localhost:3000/?qr=1"
wait "$SERVER_PID"
