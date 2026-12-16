"""Verificação local das mídias e manifestos; não faz download nem publicação."""
from pathlib import Path
import hashlib
import json
import struct

root = Path(__file__).resolve().parents[2] / 'public/repositorio/v1'

def atoms(path):
    with path.open('rb') as stream:
        while header := stream.read(8):
            size, name = struct.unpack('>I4s', header)
            if size == 1:
                size = struct.unpack('>Q', stream.read(8))[0]
                header_size = 16
            else:
                header_size = 8
            yield name.decode('ascii', errors='replace')
            if size == 0:
                break
            stream.seek(size - header_size, 1)

manifest = []
for path in sorted(root.glob('*.mp4')):
    order = list(atoms(path))
    assert 'moov' in order and 'mdat' in order, path.name
    assert path.with_suffix('.webp').exists(), path.name
    assert path.with_suffix('.vtt').read_text().startswith('WEBVTT'), path.name
    manifest.append({'file': path.name, 'bytes': path.stat().st_size,
                     'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                     'fastStart': order.index('moov') < order.index('mdat')})
print(json.dumps(manifest, ensure_ascii=False, indent=2))
