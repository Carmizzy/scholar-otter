# Intro to Coding: Python starter notes

Added 2026-10-26 after the user requested coding, starting with Python. There are 24 fixed exercises across names/values, numbers/text, and choices/loops. All have four answer choices, typed-recall targets, hints, explanations, related examples, and three age contexts.

These are code-reading and output-prediction questions. They are not an interactive Python interpreter or a complete programming course. Code snippets and learner answers remain text in the installed app. The app never runs learner input.

## Primary references checked

- [Python tutorial: introduction](https://docs.python.org/3/tutorial/introduction.html): number operators, assignments, strings, indexing, and printing.
- [Python reference: assignment](https://docs.python.org/3/reference/simple_stmts.html#assignment-statements): evaluating an expression and assigning its resulting value to a name.
- [Python tutorial: control flow](https://docs.python.org/3/tutorial/controlflow.html): if/else, for loops, and the excluded stop value of range.
- [Python built-in types](https://docs.python.org/3/library/stdtypes.html): string operations and comparisons.
- [Python built-in functions](https://docs.python.org/3/library/functions.html): print, len, and int.
- [Python reference: comments](https://docs.python.org/3/reference/lexical_analysis.html#comments): the hash comment marker outside string literals.

Facts were checked against official documentation on 2026-10-26; example code, distractors, and wording are original. Snippets use conventional Python 3 features, not newly introduced features tied to the latest documentation version.

## Verification

`authored-python.json` is a development export of the 24 Python records in `src/content.js`. `verify-authored-python.py` parses and executes those authored snippets under the bundled Python with a small built-in set; it checks actual printed outputs, loop line counts, and the two syntax-recognition questions against their stored answers. `python-verification.json` records the result and interpreter version. This developer check has no connection to the app's answer field or saved learner progress.

To refresh the export from the project directory:

```powershell
node --input-type=module -e "import {items} from './src/content.js'; import {writeFileSync} from 'node:fs'; writeFileSync('sources/coding/authored-python.json', JSON.stringify(items.filter(i=>i.subject==='python').map(({id,code,answer})=>({id,code,answer})),null,2));"
& 'C:/Users/pwkmi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe' sources/coding/verify-authored-python.py
```

Case matters for Python output and syntax. The examples intentionally avoid exercises requiring arbitrary equivalent programs or multiline typed answers; those need a different grading system. Math and natural-language answer normalization should not be interpreted as Python program validation.
