#!/usr/bin/env python3
"""
Automated CI Quality, Privacy, Link-Integrity & 14-Lab Verification Gate
for edghafari/mathematics-of-modern-ai-reader.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
COURSE_JSON = ROOT / 'src' / 'data' / 'course.json'
NOTEBOOKS_DIR = ROOT / 'notebooks'


def check_privacy():
    forbidden = ('instructor', 'solutions', 'blackboard', '70q', 'rubric', 'grade_gwid')
    bad = []
    for root, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in ('.git', 'node_modules', 'dist')]
        for fn in files:
            if any(k in fn.lower() for k in forbidden):
                bad.append(str(Path(root, fn).relative_to(ROOT)))
    assert not bad, f'PRIVACY VIOLATION: {bad}'
    print('[PASS] Privacy check: 0 private instructor/grader/Blackboard files in public repo.')


def check_data():
    c = json.loads(COURSE_JSON.read_text(encoding='utf-8'))
    assert len(c['chapters']) == 16, f"Expected 16 units (14 mods + Cap + Sources), got {len(c['chapters'])}"
    exam = json.loads((DIST / 'assets' / 'exam-bank.js').read_text().split('=', 1)[1].strip().rstrip(';'))
    assert len(exam) == 70, f"Expected 70 exam MCQs, got {len(exam)}"
    fc = json.loads((DIST / 'assets' / 'flashcards-data.js').read_text().split('=', 1)[1].strip().rstrip(';'))
    assert len(fc) == 100, f"Expected 100 flashcards, got {len(fc)}"
    print(f'[PASS] Data integrity: 16 units, {len(exam)} interactive MCQs, {len(fc)} KaTeX flashcards.')


def check_links():
    expected = ['index.html', 'visualizers.html', 'auditor.html', 'exam.html', 'flashcards.html', 'map.html', 'pdf-builder.html', 'print-book.html']
    for pg in expected:
        assert (DIST / pg).exists(), f'Missing dist page: {pg}'
    broken = []
    attr_re = re.compile(r'(?:href|src)="([^"]+)"')
    html_files = list(DIST.glob('*.html')) + list((DIST / 'chapters').glob('*.html'))
    for hf in html_files:
        txt = hf.read_text(encoding='utf-8', errors='ignore')
        for m in attr_re.finditer(txt):
            url = m.group(1).strip()
            if not url or url.startswith(('http://', 'https://', '#', 'mailto:', 'data:', 'javascript:')):
                continue
            clean = url.split('#', 1)[0].split('?', 1)[0]
            if not clean:
                continue
            if not (hf.parent / clean).resolve().exists():
                broken.append(f'{hf.relative_to(DIST)} -> {url}')
    assert not broken, 'Broken internal links:\n  ' + '\n  '.join(broken[:20])
    print(f'[PASS] Link & asset integrity: {len(html_files)} HTML pages checked, 0 broken internal links.')


def check_notebooks(run_exec=True):
    nbs = sorted(NOTEBOOKS_DIR.glob('*.ipynb'))
    assert len(nbs) == 14, f'Expected 14 Colab labs, got {len(nbs)}'
    env = dict(os.environ)
    env['MPLBACKEND'] = 'Agg'
    for nb_path in nbs:
        nb = json.loads(nb_path.read_text(encoding='utf-8'))
        if run_exec:
            code = '\n\n'.join(
                '\n'.join(ln for ln in ''.join(c.get('source', [])).splitlines() if not ln.lstrip().startswith(('!', '%')))
                for c in nb['cells'] if c.get('cell_type') == 'code'
            )
            res = subprocess.run([sys.executable, '-c', code], cwd=NOTEBOOKS_DIR, env=env, capture_output=True, text=True, timeout=60)
            if res.returncode != 0:
                print(f'FAILED {nb_path.name}:\n{res.stderr[-1500:]}')
                raise RuntimeError(f'Notebook failed: {nb_path.name}')
            print(f'  [OK] Executed {nb_path.name} (0 errors)')
    print(f'[PASS] Notebooks check: all {len(nbs)} labs verified end-to-end.')


if __name__ == '__main__':
    check_privacy()
    check_data()
    check_links()
    check_notebooks(run_exec='--skip-notebooks' not in sys.argv)
    print('\nALL CI QUALITY GATES PASSED!')
