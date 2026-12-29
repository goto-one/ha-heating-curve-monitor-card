"""Regression tests for the build's translation coverage check."""
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import build
from translation_keys import collect_keys, referenced_keys


class TranslationCoverageTests(unittest.TestCase):
    def test_repository_has_complete_source_coverage(self):
        messages = build.validate_translations()
        keys = set(referenced_keys(ROOT / 'src'))
        self.assertEqual(keys, set(messages['de']))
        for lang in ('de', 'en', 'fr', 'es', 'it'):
            self.assertEqual(keys, set(messages[lang]))

    def modified_source(self, change):
        with tempfile.TemporaryDirectory() as directory:
            src = Path(directory) / 'src'
            shutil.copytree(ROOT / 'src', src)
            change(src)
            with patch.object(build, 'SRC', src):
                # Invoke the same validation used by normal and --check builds.
                return build.build()

    def test_missing_from_every_language_is_rejected(self):
        def remove(src):
            path = src / 'translations.json'
            data = json.loads(path.read_text(encoding='utf-8'))
            for messages in data.values():
                del messages['Vorlauf Soll']
            path.write_text(json.dumps(data), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, r"missing 'Vorlauf Soll' \(live-markers\.js:"):
            self.modified_source(remove)

    def test_missing_from_one_language_is_rejected(self):
        def remove(src):
            path = src / 'translations.json'
            data = json.loads(path.read_text(encoding='utf-8'))
            del data['fr']['Vorlauf Soll']
            path.write_text(json.dumps(data), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'fr: translation keys differ'):
            self.modified_source(remove)

    def test_new_source_file_with_unknown_key_is_rejected(self):
        def add(src):
            (src / 'new-feature.js').write_text("translate(sLanguage, 'Neue Meldung');", encoding='utf-8')
        with self.assertRaisesRegex(ValueError, r"missing 'Neue Meldung' \(new-feature\.js:1\)"):
            self.modified_source(add)

    def test_new_editor_key_is_rejected(self):
        def add(src):
            path = src / 'editor-view.js'
            with path.open('a', encoding='utf-8') as out:
                out.write("\nfnTranslate('Neue Beschriftung');\n")
        with self.assertRaisesRegex(ValueError, 'missing .*Neue Beschriftung'):
            self.modified_source(add)

    def test_whitespace_translation_is_rejected(self):
        def empty(src):
            path = src / 'translations.json'
            data = json.loads(path.read_text(encoding='utf-8'))
            data['en']['Vorlauf Soll'] = '  '
            path.write_text(json.dumps(data), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'en: missing or invalid translation'):
            self.modified_source(empty)

    def test_missing_language_is_rejected(self):
        def remove(src):
            path = src / 'translations.json'
            data = json.loads(path.read_text(encoding='utf-8'))
            del data['it']
            path.write_text(json.dumps(data), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'five supported editor options'):
            self.modified_source(remove)

    def test_dynamic_keys_fail_closed(self):
        for source in ("translate(sLanguage, key)", "fnTranslate(key)",
                       "fnTranslate('Prefix' + suffix)", 'fnTranslate(`key ${suffix}`)',
                       'const alias = translate;'):
            with self.subTest(source=source), self.assertRaises(ValueError):
                collect_keys(source, 'test.js')

    def test_comments_css_regex_and_strings_are_not_calls(self):
        source = r'''// translate(sLanguage, 'ignore')
/* fnTranslate('ignore') */
const css = `translate(${x}px, ${y}px)`;
const literal = "fnTranslate('ignore')";
const regex = /fnTranslate\('ignore'\)/;
const html = `<span>${translate(sLanguage, 'Real key')}</span>`;
'''
        self.assertEqual(collect_keys(source, 'test.js'), {'Real key': ['test.js:6']})

    def test_nested_templates_and_escaped_keys(self):
        source = r'''`${flag ? `${fnTranslate('L\'entité')}` : fnTranslate("Second")}`'''
        self.assertEqual(set(collect_keys(source, 'test.js')), {"L'entité", 'Second'})

    def test_multiline_calls_are_checked(self):
        source = "translate(\n sLanguage, /* comment */\n 'New key'\n);"
        self.assertEqual(collect_keys(source, 'test.js'), {'New key': ['test.js:1']})


if __name__ == '__main__':
    unittest.main()
