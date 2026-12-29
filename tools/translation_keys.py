"""Find literal translation keys in JS, including template interpolations.

This is a small lexical checker for this repository's coding convention, not a
JavaScript parser. Keep translations explicit: translate(sLanguage, 'key') or
fnTranslate('key'). Translate finite option lists and maps before using them.
Nonliteral keys fail closed instead of silently bypassing validation.
"""
import ast
import re
from collections import defaultdict
from typing import NamedTuple


class Token(NamedTuple):
    kind: str
    value: str
    line: int


IDENTIFIER = re.compile(r'[A-Za-z_$][\w$]*')
QUOTED = re.compile(r"'(?:\\[\s\S]|[^'\\\r\n])*'|\"(?:\\[\s\S]|[^\"\\\r\n])*\"")
REGEX = re.compile(r'/(?:\\[^\n]|\[(?:\\[^\n]|[^\]\\\n])*\]|[^/\\\[\n])+/[A-Za-z]*')
# A slash after these tokens may begin a regex, rather than division.
REGEX_PREFIXES = {'', '(', '[', '{', ',', ':', ';', '=', '=>', '?', '!', '&', '|', 'return'}


def tokens(source):
    """Skip comments, strings' contents, regexes and literal template text."""
    i = 0
    line = 1
    result = []

    def advance(end):
        nonlocal i, line
        line += source.count('\n', i, end)
        i = end

    def scan(interpolation=False):
        nonlocal i, line
        depth = 0
        previous = ''
        while i < len(source):
            c = source[i]
            if c.isspace():
                advance(i + 1)
                continue
            if source.startswith('//', i):
                end = source.find('\n', i)
                advance(len(source) if end < 0 else end)
                continue
            if source.startswith('/*', i):
                end = source.find('*/', i + 2)
                if end < 0:
                    raise ValueError(f'line {line}: unterminated comment')
                advance(end + 2)
                continue
            if c == '`':
                result.append(Token('template', '`', line))
                advance(i + 1)
                while i < len(source) and source[i] != '`':
                    if source[i] == '\\':
                        advance(min(i + 2, len(source)))
                    elif source.startswith('${', i):
                        result.append(Token('punct', '{', line))
                        advance(i + 2)
                        scan(interpolation=True)
                    else:
                        advance(i + 1)
                if i == len(source):
                    raise ValueError(f'line {line}: unterminated template')
                result.append(Token('template', '`', line))
                advance(i + 1)
                previous = '`'
                continue
            if c in "'\"":
                match = QUOTED.match(source, i)
                if not match:
                    raise ValueError(f'line {line}: unterminated string')
                result.append(Token('string', match.group(), line))
                advance(match.end())
                previous = 'string'
                continue
            if c == '/' and previous in REGEX_PREFIXES:
                match = REGEX.match(source, i)
                if match:
                    result.append(Token('regex', match.group(), line))
                    advance(match.end())
                    previous = 'regex'
                    continue
            match = IDENTIFIER.match(source, i)
            if match:
                previous = match.group()
                result.append(Token('identifier', previous, line))
                advance(match.end())
                continue
            value = '=>' if source.startswith('=>', i) else c
            result.append(Token('punct', value, line))
            advance(i + len(value))
            if c == '{':
                depth += 1
            elif c == '}':
                if interpolation and depth == 0:
                    return
                depth -= 1
            previous = value
        if interpolation:
            raise ValueError(f'line {line}: unterminated interpolation')

    scan()
    return result


def collect_keys(source, filename):
    """Return each referenced message and its file/line locations."""
    stream = tokens(source)
    values = [token.value for token in stream]
    found = defaultdict(list)
    for i, token in enumerate(stream):
        if token.kind != 'identifier' or token.value not in ('translate', 'fnTranslate'):
            continue
        tail = values[i + 1: i + 8]
        if token.value == 'translate':
            # The implementation and the one editor binding are not calls.
            if filename == 'i18n.js' and i > 0 and values[i - 1] == 'function' and tail[:5] == ['(', 'sLanguage', ',', 'sMessage', ')']:
                continue
            if filename == 'editor-view.js' and values[max(0, i - 3):i] == ['const', 'fnTranslate', '='] and tail[:7] == ['.', 'bind', '(', 'null', ',', 'sLanguage', ')']:
                continue
            if tail[:3] != ['(', 'sLanguage', ',']:
                raise ValueError(f'{filename}:{token.line}: use translate(sLanguage, literal key)')
            key_index = i + 4
        else:
            if tail[:1] != ['(']:
                # The editor passes its bound translator into createEditorFields.
                if filename in ('editor-view.js', 'editor-fields.js') and (tail[:1] == [')'] or tail[:1] == ['=']):
                    continue
                raise ValueError(f'{filename}:{token.line}: use fnTranslate(literal key)')
            key_index = i + 2
        if key_index + 1 >= len(stream) or stream[key_index].kind != 'string' or values[key_index + 1] != ')':
            raise ValueError(f'{filename}:{token.line}: translation key must be a literal string')
        try:
            key = ast.literal_eval(stream[key_index].value)
        except (SyntaxError, ValueError) as error:
            raise ValueError(f'{filename}:{token.line}: invalid translation key literal') from error
        found[key].append(f'{filename}:{token.line}')
    return found


def referenced_keys(src):
    locations = defaultdict(list)
    for path in sorted(src.rglob('*.js')):
        filename = path.relative_to(src).as_posix()
        for key, sites in collect_keys(path.read_text(encoding='utf-8'), filename).items():
            locations[key].extend(sites)
    return locations


def validate_coverage(translations, src):
    locations = referenced_keys(src)
    errors = []
    for language, messages in translations.items():
        for key in sorted(locations.keys() - messages.keys()):
            errors.append(f'{language}: missing {key!r} ({", ".join(locations[key])})')
    if errors:
        raise ValueError('Missing source translation keys:\n' + '\n'.join(errors))
    return locations
