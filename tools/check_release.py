#!/usr/bin/env python3
"""Check release tag, manifest, documentation and generated asset consistency."""
import argparse
import json
from build import ROOT, OUTPUT, build, version


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tag', help='Expected Git release tag, e.g. v1.4.2')
    args = parser.parse_args()
    current = version()
    if args.tag != f'v{current}':
        raise SystemExit(f'Tag {args.tag} does not match source version {current}')
    manifest = json.loads((ROOT / 'hacs.json').read_text(encoding='utf-8'))
    if manifest.get('filename') != OUTPUT.name or not manifest.get('name'):
        raise SystemExit('Invalid HACS asset name or missing display name')
    if OUTPUT.read_bytes() != build().encode('utf-8'):
        raise SystemExit('Generated asset is stale')
    expected = {
        'README.md': f'**Version {current}:**',
        'CHANGELOG.md': f'## {current}\n',
        'docs/RELEASE_NOTES.md': f'# HA Heating Curve Monitor Card v{current}\n',
    }
    for name, marker in expected.items():
        if marker not in (ROOT / name).read_text(encoding='utf-8'):
            raise SystemExit(f'Version marker missing from {name}')
    print(f'Release {args.tag}: version, HACS manifest, documentation and asset agree')


if __name__ == '__main__':
    main()
