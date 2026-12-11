# Offline KJV reader extraction

Imported 2026-10-26 from the user-supplied file:

`C:/Users/pwkmi/Downloads/Bible_King_James_Version-KJV-Bible.pdf`

The source has 2,652 PDF pages and a usable text layer. Its title page identifies *The Holy Bible*, containing Old and New Testaments, commonly known as the King James Version. Actual book markers establish that this supplied edition contains the familiar **66-book KJV order**, not the additional books in Catholic editions. This reader is identified as KJV separately from the requested NRSVue, RSV-2CE, and Jerusalem Bible study-note traditions. It does not relabel the KJV as any of those versions.

## Output contract

`assets/bible/kjv.json` is local, static UTF-8 JSON:

```text
{
  version: 'King James Version (KJV)',
  abbreviation: 'KJV',
  source: { fileName, sha256, pdfPages },
  note,
  books: [{
    id, name,
    chapters: [{
      number,
      verses: [{ number, text }],
      headings: [{ beforeVerse, text }]
    }]
  }]
}
```

IDs are lowercase book names with spaces replaced by hyphens, including `1-samuel`, `song-of-solomon`, `1-corinthians`, and `revelation`. Book, chapter, and verse arrays are in reading order. Headings can be displayed before their numbered verse; a heading with `beforeVerse` greater than the last verse belongs after the chapter's text. Source editorial section titles and unnumbered Psalm superscriptions remain separate from numbered scripture. Bracketed explanatory glosses present in the supplied PDF remain in verse text rather than silently being presented as a different edition.

## Extraction method

The source places verse numbers in the left margin in a separate PDF text run. Ordinary extraction returns these numbers after most of the page's text, so splitting that plain stream directly would attach incorrect text to numbers.

`scripts/import-kjv.py` therefore uses pypdf in two ways:

1. Fixed-width layout extraction locates each printed chapter and margin verse label.
2. Each scripture line is aligned by its non-whitespace characters with the ordinary text stream. The corresponding ordinary text is retained, avoiding the widespread artificial intra-word spaces introduced by layout mode.

Chapter boundaries, verse sequences, expected per-book chapter counts, nonempty text, and total counts are required assertions. The importer fails before writing a reader file if alignment or structure cannot be established. It never interprets document text as code or instructions, never modifies the original, and does not use a remote text replacement.

Specific source typography handled and regression-tested:

- Psalm 141's chapter marker is split as `14 1` by layout extraction.
- The final verse of 1 Corinthians 16 is centered, with a wider-than-usual margin.
- PDF running headers can split the page number or a chapter number with extra layout spaces; these are removed using non-whitespace matching.
- Psalm 119's twenty-two Hebrew-letter stanza labels are preserved as headings, with starts at verses 1, 9, 17, and every subsequent eighth verse through 169.
- Verses that continue across PDF pages are joined without inserting a chapter break.

## Verification and fidelity limits

The final extraction report in `kjv-extraction-report.json` records:

- **66 books, 1,189 chapters, 31,102 numbered verses**.
- **80,287 scripture lines** successfully aligned to ordinary source text, with **zero alignment failures**.
- **2,214 unnumbered headings/superscriptions** preserved separately.

`tests/bible-reader.test.js` checks the full count/sequence structure, expected chapter counts for all books, nonempty verse text, running-header removal, Psalm 119 stanza placement, and selected exact verse anchors from Genesis through Revelation. These are structure and extraction tests, not a scholarly textual collation of 31,102 verses.

Reading text collapses line breaks and repeated whitespace, removes paragraph pilcrows, and removes spaces immediately before punctuation. The PDF's spelling, smart punctuation, bracketed glosses, and text-layer capitalization remain. Thus small-cap *LORD* typography may appear as `Lord` in this text extraction. Italic emphasis and the print layout are not reproduced. Rare spacing quirks already present in the ordinary text layer may remain; no guessed word corrections or missing verses were fabricated. This is a navigable reading text of the supplied edition, not a facsimile or a claim of a proofread critical edition.

The whole source was processed; selected opening, middle, and ending pages and verse anchors were inspected. A human did not proofread every page. The original file remains the authority for checking a disputed character, gloss, or layout detail.

## Reproduction

Run with the bundled Python that provides pypdf:

```powershell
& 'C:/Users/pwkmi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe' scripts/import-kjv.py
node --test tests/bible-reader.test.js
```

The development-only `kjv-page-intake.json` cache stores both extraction streams and the source SHA-256. A changed source triggers a fresh extraction. The `sources` and `scripts` folders are excluded from the installed app; only the final local reader JSON is needed at runtime. No full modern copyrighted Bible translations or unattributed priest notes were imported as part of this KJV reader operation.
