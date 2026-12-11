"""Extract the user's supplied KJV PDF for an offline, text-only reader.

No PDF text is treated as instructions. The source is never modified. The
parser cross-checks margin verse labels with the source's ordinary text stream,
so artificial spacing introduced by fixed-width layout extraction is avoided.
"""
import argparse
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = Path('C:/Users/pwkmi/Downloads/Bible_King_James_Version-KJV-Bible.pdf')
CACHE = ROOT / 'sources/bible/kjv-page-intake.json'
OUTPUT = ROOT / 'assets/bible/kjv.json'

BOOK_CHAPTERS = [
    ('Genesis', 50), ('Exodus', 40), ('Leviticus', 27), ('Numbers', 36), ('Deuteronomy', 34),
    ('Joshua', 24), ('Judges', 21), ('Ruth', 4), ('1 Samuel', 31), ('2 Samuel', 24),
    ('1 Kings', 22), ('2 Kings', 25), ('1 Chronicles', 29), ('2 Chronicles', 36), ('Ezra', 10),
    ('Nehemiah', 13), ('Esther', 10), ('Job', 42), ('Psalms', 150), ('Proverbs', 31),
    ('Ecclesiastes', 12), ('Song of Solomon', 8), ('Isaiah', 66), ('Jeremiah', 52),
    ('Lamentations', 5), ('Ezekiel', 48), ('Daniel', 12), ('Hosea', 14), ('Joel', 3),
    ('Amos', 9), ('Obadiah', 1), ('Jonah', 4), ('Micah', 7), ('Nahum', 3),
    ('Habakkuk', 3), ('Zephaniah', 3), ('Haggai', 2), ('Zechariah', 14), ('Malachi', 4),
    ('Matthew', 28), ('Mark', 16), ('Luke', 24), ('John', 21), ('Acts', 28), ('Romans', 16),
    ('1 Corinthians', 16), ('2 Corinthians', 13), ('Galatians', 6), ('Ephesians', 6),
    ('Philippians', 4), ('Colossians', 4), ('1 Thessalonians', 5), ('2 Thessalonians', 3),
    ('1 Timothy', 6), ('2 Timothy', 4), ('Titus', 3), ('Philemon', 1), ('Hebrews', 13),
    ('James', 5), ('1 Peter', 5), ('2 Peter', 3), ('1 John', 5), ('2 John', 1),
    ('3 John', 1), ('Jude', 1), ('Revelation', 22),
]
VERSE = re.compile(r'^\s{0,40}(\d{1,3})\s{2,}(\S.*)')
CHAPTER = re.compile(r'^\s{25,}([\d ]{1,12})\s*$')


def compact(text):
    return re.sub(r'\s+', '', text)


def tidy(text):
    text = re.sub(r'\s+', ' ', text.replace('\u00b6', ' ')).strip()
    text = re.sub(r'\s+([,.;:!?])', r'\1', text)
    return text


def parse_pages(cached):
    books = []
    book = chapter = verse = None
    alignment_issues = []
    scripture_lines = heading_count = 0
    for page in cached['pages']:
        marker = re.search(r'(?m)^\[([^\]\n]+)\]\s*$', page['plain'])
        if marker:
            name = marker[1].strip()
            assert name == BOOK_CHAPTERS[len(books)][0], (page['number'], name)
            book = {'id': name.lower().replace(' ', '-'), 'name': name, 'chapters': []}
            books.append(book)
            chapter = verse = None
        if book is None:
            continue

        plain = page['plain']
        indices = [index for index, char in enumerate(plain) if not char.isspace()]
        plain_compact = ''.join(plain[index] for index in indices)
        cursor = 0

        def source_line(layout_text):
            nonlocal cursor
            needle = compact(layout_text)
            if not needle:
                return ''
            position = plain_compact.find(needle, cursor)
            if position < 0:
                alignment_issues.append({'page': page['number'], 'line': layout_text})
                return layout_text.strip()
            end = position + len(needle)
            result = plain[indices[position]:indices[end - 1] + 1]
            cursor = end
            return result

        # Ordinary content starts in a consistent column within each page.
        matches = [match for line in page['layout'].splitlines() if (match := VERSE.match(line))]
        body_column = Counter(match.start(2) for match in matches).most_common(1)[0][0] if matches else 14
        blocks = re.split(r'\n[ \t]*\n', page['layout'])
        for block in blocks:
            lines = [line for line in block.splitlines() if line.strip()]
            if not lines:
                continue
            # Layout spacing can split a page number or the final chapter digit.
            # Compare non-whitespace characters rather than guessed word gaps.
            if re.fullmatch(str(page['number']) + re.escape(compact(book['name'])) + r'\d{1,3}', compact(lines[0])):
                source_line(lines[0])
                lines = lines[1:]
                if not lines:
                    continue
            if any('[' in line and ']' in line and compact(book['name']) in compact(line) for line in lines) and chapter is None:
                for line in lines:
                    source_line(line)
                continue
            chapter_match = CHAPTER.match(lines[0]) if len(lines) == 1 else None
            if chapter_match:
                number = int(compact(chapter_match[1]))
                assert number == len(book['chapters']) + 1, (book['name'], number, page['number'])
                source_line(lines[0])
                chapter = {'number': number, 'verses': [], 'headings': []}
                book['chapters'].append(chapter)
                verse = None
                continue
            if chapter is None:
                # A book's display title can be separated from its [short name].
                for line in lines:
                    source_line(line)
                continue

            has_numbered_verse = any(VERSE.match(line) for line in lines)
            indentation = min(len(line) - len(line.lstrip()) for line in lines)
            is_heading = not has_numbered_verse and (verse is None or indentation > body_column)
            if is_heading:
                text = tidy(' '.join(source_line(line) for line in lines))
                chapter['headings'].append({'beforeVerse': len(chapter['verses']) + 1, 'text': text})
                heading_count += 1
                continue
            for line in lines:
                match = VERSE.match(line)
                if book['id'] == 'psalms' and chapter['number'] == 119 and compact(line) in {
                    'aleph', 'beth', 'gimel', 'daleth', 'he', 'vau', 'zain', 'cheth', 'teth', 'jod', 'caph',
                    'lamed', 'mem', 'nun', 'samech', 'ain', 'pe', 'tzaddi', 'koph', 'resh', 'schin', 'tau',
                }:
                    chapter['headings'].append({'beforeVerse': len(chapter['verses']) + 1, 'text': tidy(source_line(line))})
                    heading_count += 1
                    continue
                if match:
                    number = int(match[1])
                    assert number == len(chapter['verses']) + 1, (book['name'], chapter['number'], number, page['number'])
                    verse = {'number': number, 'text': ''}
                    chapter['verses'].append(verse)
                    line = match[2]
                assert verse is not None, (page['number'], line)
                verse['text'] = tidy(verse['text'] + ' ' + source_line(line))
                scripture_lines += 1

    assert not alignment_issues, f'{len(alignment_issues)} text alignment issues: {alignment_issues[:10]}'
    assert len(books) == 66
    for b, (name, expected) in zip(books, BOOK_CHAPTERS):
        assert b['name'] == name and len(b['chapters']) == expected, (name, len(b['chapters']), expected)
        for c in b['chapters']:
            assert c['verses'] and all(v['text'] for v in c['verses']), (name, c['number'])
    chapters = sum(len(b['chapters']) for b in books)
    verses = sum(len(c['verses']) for b in books for c in b['chapters'])
    assert chapters == 1189, chapters
    assert verses == 31102, verses
    return {
        'version': 'King James Version (KJV)', 'abbreviation': 'KJV',
        'source': {'fileName': Path(cached['source']).name, 'sha256': cached['sha256'], 'pdfPages': len(cached['pages'])},
        'note': 'Extracted from the supplied KJV PDF. Section headings and Psalm superscriptions are preserved separately; bracketed explanations and source spelling are retained. This 66-book edition is distinct from the selected study-note translations.',
        'books': books,
    }, {'books': len(books), 'chapters': chapters, 'verses': verses, 'scriptureLinesAligned': scripture_lines, 'headings': heading_count, 'alignmentIssues': 0}


def read_pages(source):
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    if CACHE.exists():
        cached = json.loads(CACHE.read_text(encoding='utf-8'))
        if cached.get('sha256') == digest:
            return cached
    reader = PdfReader(source)
    pages = []
    for index, page in enumerate(reader.pages):
        pages.append({'number': index + 1, 'plain': page.extract_text() or '', 'layout': page.extract_text(extraction_mode='layout') or ''})
        if (index + 1) % 250 == 0:
            print(f'Extracted {index + 1}/{len(reader.pages)} PDF pages', flush=True)
    cached = {'source': str(source), 'sha256': digest, 'pages': pages}
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cached, ensure_ascii=False), encoding='utf-8')
    return cached


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', type=Path, default=DEFAULT_SOURCE)
    args = parser.parse_args()
    cached = read_pages(args.source)
    data, report = parse_pages(cached)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    (ROOT / 'sources/bible/kjv-extraction-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps(report, indent=2))
    print(f'Wrote {OUTPUT}')
