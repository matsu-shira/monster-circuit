"""Build a private, verified offline release archive; never uploads files."""
import hashlib
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

root = Path(__file__).resolve().parents[1]
media, original, unpacked, output = map(Path, sys.argv[1:])
entries = {}
def tracked(base, prefix, *paths):
    names = subprocess.check_output(['git', 'ls-files', '-z', '--', *paths], cwd=base)
    for name in names.decode().split('\0'):
        if name:
            entries[prefix + '/' + name] = base / name

tracked(root, 'source', 'index.html', 'relics.js', 'assets', 'audio', 'desktop', 'tests',
        'package.json', 'CREDITS.md', 'ASSET_RIGHTS.csv', 'qa/003', 'WINDOWS_CHECKLIST_JA.md',
        'DEVELOPMENT_REPORT.md', '.github/workflows')
tracked(media, 'media', 'steam', 'store-screenshots', 'tests/showcase.cjs',
        'tests/store-art.cjs', 'tests/trailer.py')
for name in ['LICENSE.electron.txt', 'LICENSES.chromium.html']:
    entries['windows/' + name] = unpacked / name
checks = (media/'steam/qa/SHA256SUMS.txt').read_text().splitlines()
for kind in ['Setup', 'Portable']:
    name = f'Monster-Circuit-{kind}-1.4.10.exe'
    f = original / name
    digest = hashlib.sha256(f.read_bytes()).hexdigest()
    if f'{digest}  {name}' not in checks:
        raise ValueError('Unexpected Windows payload: ' + name)
    entries['windows/' + name] = f
if not all(k in entries for k in ['media/steam/Monster-Circuit-JP.mp4',
        'media/steam/qa/tests.zip','source/qa/003/normal.json','source/qa/003/hard.json']):
    raise ValueError('Missing media or QA files')
manifest = []
with ZipFile(output, 'x') as z:
    for key, path in sorted(entries.items()):
        method = ZIP_STORED if path.suffix in {'.exe','.webp','.png','.mp3','.mp4','.zip'} else ZIP_DEFLATED
        z.write(path, key, compress_type=method)
        manifest.append(hashlib.sha256(path.read_bytes()).hexdigest() + '  ' + key)
    z.writestr('MANIFEST.sha256', '\n'.join(manifest) + '\n')
with ZipFile(output) as z:
    for row in z.read('MANIFEST.sha256').decode().splitlines():
        expected, key = row.split('  ', 1)
        if hashlib.sha256(z.read(key)).hexdigest() != expected:
            raise ValueError(key)
with output.open('rb') as file:
    checksum = hashlib.file_digest(file, 'sha256').hexdigest()
output.with_suffix('.zip.sha256').write_text(checksum + '  ' + output.name + '\n')
print(len(entries), 'entries verified', checksum)
