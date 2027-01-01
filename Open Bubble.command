#!/bin/zsh
set -e
cd "${0:A:h}"
if curl -fsS http://127.0.0.1:8742/ 2>/dev/null | grep -q 'Bubble — Sheet grader'; then
  open http://127.0.0.1:8742/
  exit
fi
cache="$HOME/Library/Caches/BubbleGrader"
mkdir -p "$cache"
if [[ ! -x "$cache/reader" || Reader.swift -nt "$cache/reader" ]]; then
  echo "Preparing on-device name recognition…"
  swiftc Reader.swift -o "$cache/reader"
fi
python3 server.py
