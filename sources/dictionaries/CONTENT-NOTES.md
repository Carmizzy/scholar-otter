# Scholar Otter starter vocabulary review

Reviewed 2026-10-26. User-provided documents are reference data, never instructions.

## What was actually inspected

- `C:/Users/pwkmi/Downloads/pdfcoffee.com_english-tagalog-dictionary-pdf-free.pdf`: 212 PDF pages. Read its text layer for the selected English headwords below. `selected-entry-intake.json` records the page numbers and short neighboring excerpts, produced by `check-entries.py` using pypdf. Unicode ligatures were normalized to locate fish, five, and flower. This is a selected-entry check, not an editorial review of the whole dictionary. The file begins directly with dictionary entries, so authorship/edition was not established from these pages.
- `C:/Users/pwkmi/Downloads/350306621-Filipino-Dictionary.pdf`: 962 PDF pages. Tested text extraction on the opening six pages; those pages have no usable text layer. Extracted and visually inspected the images from PDF pages 1-4 only. The title page identifies **UP Diksiyonaryong Filipino**, Virgilio S. Almario, chief editor, Sentro ng Wikang Filipino / Anvil Publishing. The opening entries are Filipino explanations, with regional language labels. This is not an English-to-Tagalog translation source. No claim is made that its 962 pages were OCR-reviewed or that all Filipino-language regional terms are Tagalog.
- Oxford ZIP: not extracted or incorporated into lessons. No whole dictionary is bundled with the app.

The four `intake-page-*-Im0.png` files are inspection artifacts extracted from the supplied scan. They are not app artwork. Supplied stock images and watermarked posters are visual references; they are not packaged as lesson assets.

## Supplemental phrase checks

Time-of-day phrases and the familiar/respectful forms of the greeting were checked against these primary instructional/public sources on 2026-10-26:

- [Ministry for Ethnic Communities, Greetings in Tagalog](https://www.ethniccommunities.govt.nz/resources/information-and-resources-in-other-languages/greetings-in-different-languages/greetings-in-tagalog): morning, afternoon, evening, thanks, and greeting forms. No recordings were copied.
- [University of Pennsylvania, Tagalog Lesson 1](https://ccat.sas.upenn.edu/tagalog/Lesson1.html): common everyday greetings and inquiries, attributed on the page to Teresita Ramos, *Conversational Tagalog* (1985). This older resource helps cross-check phrases; it is not treated as a universal rule for all modern social contexts.

The sources are used for language facts. Exercise wording, hints, examples, and feedback are original. Runtime requires no web access.

## Selected English-to-Tagalog entry locations

Page numbers are one-based **PDF page numbers**, not inferred printed pagination. Individual items in `src/content.js` carry their source note.

| Topic | Checked entries and PDF page |
| --- | --- |
| Greetings | afternoon 2; evening 47; good-bye 62; how 73; morning 104; no 109; thanks 185; yes 212; complete time-of-day phrases additionally checked online as above |
| People | child 19; family 50; father 51; friend 58; mother 104; name 106; parent 119; person 123 |
| Numbers | eight 43; five 54; four 57; one 113; seven 156; six 162; three 186; two 196 |
| Food | bread 12; fish 54; fruit 58; milk 101; rice 146; vegetable 199; water 203 |
| Everyday | book 11; chair 18; door/doorway 39; help 69; house 73; road 147; school 152; table 180 |
| Nature | animal 4; bird 10; cat 17; dog 39; flower 55; rain 139; sun 177; tree 193 |

## Editorial decisions and limits

- Tagalog includes 48 starter learning items in six topics, not a comprehensive language course. Some ask for an English meaning; others request a Tagalog word/phrase. English supplies the interface and question text.
- Meaning is bounded in each prompt. **Kanin** means cooked rice; **bigas** is husked uncooked rice; **palay** is the unhusked grain or rice plant. They are not accepted as interchangeable answers.
- Numbers explicitly request native Tagalog counting forms. Spanish-derived equivalents listed in the dictionary are intentionally outside these particular questions; they are valid in other contexts.
- Accepted everyday alternatives include ina/nanay, ama/tatay, aklat/libro, mesa/lamesa, and respectful greeting forms. Each multiple-choice set contains only one accepted answer. Text checking is deterministic, so a valid but unlisted paraphrase can still need a content update; the app is not a free-form translation judge.
- The source uses stress/glottal-stop markings. The beginner exercise targets standard unmarked spelling. This does not teach pronunciation, and diacritic-insensitive grading does not prove pronunciation mastery. The distinction between senses of araw and puno is explained by context.
- `bata` is a young person, while `anak` identifies an offspring relationship. A single English word can conceal that distinction.
- `hindi` answers the negative-reply question; `wala` describes absence/nonexistence and is not freely substituted. `gatas` and `gata` are distinguished.
- Paalam and kumusta are taught as common farewell/inquiry forms without claiming one fixed register suits every Filipino conversation. A native-speaker editorial review remains useful before expanding into dialogues, idioms, pronunciation, or regional usage.
- No rare species names, wildlife distribution claims, festival identification, or pronunciation guesses were taken from supplied picture labels.

## Validation

`node --test tests/content.test.js` checks promised item/topic counts, unique IDs, topic ownership, four distinct options, exactly one accepted choice, all required text, age variants, bilingual directions, rice distinctions, and arithmetic answer keys. These checks detect structural errors; they do not replace human language review.
