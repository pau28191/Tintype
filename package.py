"""Build the academic handoff from a strict allowlist."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
files = """README.md index.html Tintype.pdf requirements.txt package.py
src/app.js src/math.js src/landscape.js src/style.css
tests/math.test.js tests/browser.py report/report.html report/print.py
screenshots/studio.png screenshots/gray.png screenshots/mobile.png screenshots/red.png""".split()
target = root / 'Tintype-submission.zip'
with ZipFile(target,'w',compression=ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root/name,name)
with ZipFile(target) as archive:
    assert archive.testzip() is None and archive.namelist()==files
    assert all(archive.read(name)==(root/name).read_bytes() for name in files)
print('Verified',len(files),'files in',target.name)
