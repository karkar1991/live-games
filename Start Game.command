#!/bin/bash
# Double-click to start the LIVE game server and open the control panel.
cd "$(dirname "$0")"
if lsof -i :3000 >/dev/null 2>&1; then
  open "http://localhost:3000/control.html"; exit 0
fi
if [ ! -f node_modules/.installed ] || [ package.json -nt node_modules/.installed ]; then
  echo "📦 Installing (about 1 minute)…"
  npm install && touch node_modules/.installed || { echo "❌ npm install failed — press any key"; read -n 1; exit 1; }
fi
(sleep 2; open "http://localhost:3000/control.html") &
npm start
