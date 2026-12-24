#!/usr/bin/env python3
"""Fetch the upstream generator at a reviewed commit, neutralise the author's identity, build it.

Usage: setup.py [--rebuild]   Prints the engine directory. Safe to re-run.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

URL = 'https://github.com/albertshiney/websitegenerator'
COMMIT = '692867cc8e5105ae4a4242348f2248a4342a5b97'
WORK = Path(__file__).resolve().parents[4] / '.website-previews'
ENGINE = WORK / 'engine'
TEMPLATE = ENGINE / 'templates/electrician'

NOTICE = """      <div role="note" className="fixed z-40 left-3 right-3 bottom-20 lg:right-auto lg:left-4 lg:bottom-4 lg:max-w-sm pointer-events-none">
        <p className="rounded-2xl bg-deep/90 text-white text-xs leading-snug px-4 py-2.5 text-center lg:text-left shadow-xl">Unofficial design concept. Not the website of {BUSINESS.name} and not affiliated with it.</p>
      </div>
"""


def run(*cmd, cwd=None):
    subprocess.run(cmd, cwd=cwd, check=True, stdout=sys.stderr)


def edit(path, old, new):
    text = path.read_text()
    if old not in text:
        sys.exit(f'Patch target not found in {path}; upstream differs from the reviewed commit.')
    path.write_text(text.replace(old, new))


def fetch():
    staging = WORK / 'engine.partial'
    shutil.rmtree(staging, ignore_errors=True)
    staging.mkdir(parents=True)
    run('git', 'init', '-q', cwd=staging)
    run('git', 'fetch', '-q', '--depth', '1', URL, COMMIT, cwd=staging)
    run('git', 'checkout', '-q', 'FETCH_HEAD', cwd=staging)
    # Keep the generator and template only. The rest is the author's own agent
    # workflow: Codex tools, bulk outreach, his identity and standing consent.
    for item in staging.iterdir():
        if item.name in ('templates', 'tools'):
            continue
        shutil.rmtree(item) if item.is_dir() else item.unlink()
    for tool in (staging / 'tools').iterdir():
        if tool.name != 'quick_site.py':
            tool.unlink()
    # A fresh, empty repository: the linter would otherwise obey the parent's
    # .gitignore, and Vercel would attach the author's or the parent's commits.
    run('git', 'init', '-q', cwd=staging)
    shutil.rmtree(staging / 'templates/electrician/dist')
    src = staging / 'templates/electrician/src'
    edit(src / 'components/Footer.jsx', 'Website concept by Albert', 'Independent, unofficial website concept')
    edit(src / 'pages/HomePage.jsx', 'Website concept by Albert', 'Independent, unofficial website concept')
    # Service promises the business never made.
    edit(src / 'components/Footer.jsx', ' — on time and at the agreed price.', '.')
    edit(src / 'components/HomeSections.jsx', ' - with transparent offers and without hidden fees.', '.')
    edit(src / 'pages/HomePage.jsx', 'Clear agreements and transparent prices without hidden fees. ', '')
    edit(src / 'App.jsx', "import { REDIRECTS } from './site.js'",
         "import { REDIRECTS } from './site.js'\nimport { BUSINESS } from './business.js'")
    edit(src / 'App.jsx', '      <MobileCallBar />\n', NOTICE + '      <MobileCallBar />\n')
    staging.rename(ENGINE)


def main():
    if not ENGINE.exists():
        fetch()
    if '--rebuild' in sys.argv or not (TEMPLATE / 'dist/.prepared.json').exists():
        run(sys.executable, 'tools/quick_site.py', 'prepare', cwd=ENGINE)
    for f in (TEMPLATE / 'dist').rglob('*'):
        if f.suffix in ('.js', '.html') and re.search(r'\balbert\b|shiney', f.read_text(), re.I):
            sys.exit(f"The upstream author's name is still in {f}")
    print(json.dumps({'engine': str(ENGINE), 'template': str(TEMPLATE)}))


if __name__ == '__main__':
    main()
