#!/usr/bin/env bash
# joins the source parts in src/ into one self-contained index.html
set -euo pipefail
cd "$(dirname "$0")"
{
  cat src/00_head.html src/01_base.css src/02_extra.css src/10_shell.html
  for f in src/units/u*.html; do cat "$f"; done
  cat src/50_sheet.html
  echo '<script>'
  echo '{'
  cat src/60_units.js src/61_questions.js src/62_questions_new.js src/63_exs.js src/64_problems.js src/q/*.js src/80_engine.js src/81_new.js src/84_labs2.js src/85_labs.js
  echo '}'
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > index.html
echo "built index.html ($(wc -c < index.html) bytes)"
