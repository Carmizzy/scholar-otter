"""Development-only check of the 24 fixed, authored Python examples.

This is not shipped as an interpreter and never reads learner input. The input
JSON is exported directly from src/content.js by a developer, not from the app.
"""
import ast
import contextlib
import io
import json
import platform
from pathlib import Path

directory = Path(__file__).parent
examples = json.loads((directory / 'authored-python.json').read_text(encoding='utf-8'))
results = []
for example in examples:
    identifier = example['id']
    snippet = example['code']
    tree = ast.parse(snippet)
    number = int(identifier.rsplit('-', 1)[-1])
    # The fixed curriculum uses only literals, arithmetic, assignments, print,
    # int/len/range, comparisons, if, and short loops. No user code is accepted.
    assert not any(isinstance(n, (ast.Import, ast.ImportFrom, ast.While, ast.FunctionDef, ast.Attribute)) for n in ast.walk(tree))
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        exec(compile(tree, identifier, 'exec'), {'__builtins__': {'print': print, 'int': int, 'len': len, 'range': range}})
    lines = buffer.getvalue().splitlines()
    if number == 7:
        actual = tree.body[0].targets[0].id
    elif number == 8:
        actual = snippet[0]
    elif number == 21:
        actual = str(len(lines))
    elif number == 22:
        actual = lines[-1]
    elif number == 23:
        actual = lines[0]
    else:
        assert len(lines) == 1, identifier
        actual = lines[0]
    assert actual == example['answer'], (identifier, actual, example['answer'])
    results.append({'id': identifier, 'answer': actual, 'passed': True})

report = {'pythonVersion': platform.python_version(), 'scope': '24 fixed authored snippets only; no learner input', 'results': results}
(directory / 'python-verification.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(f'Verified {len(results)} fixed examples using Python {platform.python_version()}')
