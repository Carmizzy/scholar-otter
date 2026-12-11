import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const bible = JSON.parse(readFileSync(new URL('../assets/bible/kjv.json', import.meta.url), 'utf8'));
const chaptersByBook = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4, 28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
const verse = (book, chapter, number) => bible.books.find(b => b.id === book)?.chapters[chapter - 1]?.verses[number - 1]?.text;

test('offline KJV reader contains its full 66-book, 1189-chapter, 31102-verse edition', () => {
  assert.equal(bible.version, 'King James Version (KJV)');
  assert.equal(bible.books.length, 66);
  assert.equal(new Set(bible.books.map(b => b.id)).size, 66);
  assert.equal(bible.books[0].id, 'genesis');
  assert.equal(bible.books[38].id, 'malachi');
  assert.equal(bible.books[39].id, 'matthew');
  assert.equal(bible.books.at(-1).id, 'revelation');
  assert.deepEqual(bible.books.map(b => b.chapters.length), chaptersByBook);
  assert.equal(bible.books.reduce((n, b) => n + b.chapters.length, 0), 1189);
  assert.equal(bible.books.reduce((n, b) => n + b.chapters.reduce((m, c) => m + c.verses.length, 0), 0), 31102);
  assert.match(bible.source.sha256, /^[0-9a-f]{64}$/);
  assert.equal(bible.source.pdfPages, 2652);
});

test('every chapter and verse is contiguous, nonempty, and free of running page headers', () => {
  for (const book of bible.books) {
    const escapedName = book.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pageHeader = new RegExp(`^\\d{1,4}\\s+${escapedName}\\s+\\d{1,3}$`);
    for (const [index, chapter] of book.chapters.entries()) {
      assert.equal(chapter.number, index + 1, book.name);
      assert.ok(chapter.verses.length > 0, `${book.name} ${chapter.number}`);
      for (const [verseIndex, item] of chapter.verses.entries()) {
        assert.equal(item.number, verseIndex + 1);
        assert.ok(item.text.length > 0);
        assert.ok(!item.text.includes('\uFFFD'));
        assert.ok(!pageHeader.test(item.text));
      }
      for (const heading of chapter.headings) {
        assert.ok(heading.text.trim().length > 0);
        assert.ok(Number.isInteger(heading.beforeVerse));
        assert.ok(heading.beforeVerse >= 1 && heading.beforeVerse <= chapter.verses.length + 1);
        assert.ok(!pageHeader.test(heading.text), `${book.name} ${chapter.number}: retained PDF header`);
      }
    }
  }
});

test('verse boundaries survive page breaks, split chapter typography, and the centered final verse', () => {
  assert.equal(verse('genesis', 1, 1), 'In the beginning God created the heaven and the earth.');
  assert.equal(verse('genesis', 1, 6), 'And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters.');
  assert.equal(verse('genesis', 2, 3), 'And God blessed the seventh day, and sanctified it: because that in it he had rested from all his work which God created and made.');
  assert.equal(verse('psalms', 23, 1), 'The Lord is my shepherd; I shall not want.');
  assert.equal(verse('psalms', 141, 1), 'Lord, I cry unto thee: make haste unto me; give ear unto my voice, when I cry unto thee.');
  assert.equal(verse('john', 11, 35), 'Jesus wept.');
  assert.equal(verse('1-corinthians', 16, 24), 'My love be with you all in Christ Jesus. Amen.');
  assert.equal(verse('revelation', 22, 21), 'The grace of our Lord Jesus Christ be with you all. Amen.');
});

test('Psalm 119 stanza labels remain headings rather than being appended to verses', () => {
  const chapter = bible.books.find(b => b.id === 'psalms').chapters[118];
  const letters = ['aleph', 'beth', 'gimel', 'daleth', 'he', 'vau', 'zain', 'cheth', 'teth', 'jod', 'caph', 'lamed', 'mem', 'nun', 'samech', 'ain', 'pe', 'tzaddi', 'koph', 'resh', 'schin', 'tau'];
  const letterHeadings = chapter.headings.filter(h => letters.includes(h.text));
  assert.deepEqual(letterHeadings.map(h => h.text), letters);
  assert.deepEqual(letterHeadings.map(h => h.beforeVerse), letters.map((_, i) => 1 + i * 8));
  assert.equal(chapter.verses.length, 176);
  assert.ok(!chapter.verses[135].text.endsWith('tzaddi'));
});
