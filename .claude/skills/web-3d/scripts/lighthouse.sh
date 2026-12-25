#!/bin/bash
# lighthouse.sh <url> <out-folder>: mobile scores and the main problems
set -e
mkdir -p "$2"; [ -x /opt/pw-browsers/chromium ] && export CHROME_PATH=/opt/pw-browsers/chromium
npx --yes lighthouse@13.9.1 "$1" --quiet --chrome-flags="--headless --no-sandbox" --output=json --output=html --output-path="$2/report"
node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));for(const c of Object.values(r.categories))console.log(c.title,c.score==null?"n/a":Math.round(c.score*100));for(const a of Object.values(r.audits))if(a.score!=null&&a.score<.9&&a.scoreDisplayMode!=="informative")console.log("-",a.title,a.displayValue||"")' "$2/report.report.json"
