from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'lane-evidence' / 'compliance'
REPORT = OUT / 'compliance-audit.md'

text = REPORT.read_text(encoding='utf-8')
# Capture file citations with optional line or line-range suffix. This intentionally
# validates mechanical existence/range only; semantic accuracy is audited separately.
pattern = re.compile(r'(?<![A-Za-z0-9_./\\-])([A-Za-z0-9_./()\[\]-]+\.(?:tsx|ts|sql|md|py|txt|json))(?::(\d+)(?:-(\d+))?)?')
seen = []
for match in pattern.finditer(text):
    rel, start, end = match.group(1), match.group(2), match.group(3)
    # Skip citations nested inside another already captured longer path token.
    if any(rel != other and rel in other for other, *_ in seen):
        continue
    seen.append((rel, start, end, match.start()))

errors = []
checked = 0
line_checked = 0
for rel, start, end, pos in seen:
    if rel.startswith('lane-evidence/'):
        path = ROOT / rel
    elif '/' not in rel and rel.endswith('.txt'):
        path = OUT / rel
    else:
        path = ROOT / rel
    location = text[:pos].count('\n') + 1
    if not path.exists():
        errors.append(f'report line {location}: missing file {rel}')
        continue
    checked += 1
    if start:
        line_count = len(path.read_text(encoding='utf-8', errors='ignore').splitlines())
        a = int(start)
        b = int(end or start)
        line_checked += 1
        if a < 1 or b < a or b > line_count:
            errors.append(f'report line {location}: invalid range {rel}:{start}-{end or start}; file has {line_count} lines')


# Validate shorthand line citations such as `:42-45`. These are meaningful only
# because the report uses the nearest preceding explicit file citation in the
# same citation stream. Track the nearest explicit file on the line; if a bullet
# continues a citation stream from the immediately preceding prose, fall back to
# the last explicit file seen in the report.
shorthand_pattern = re.compile(r'`:(\d+)(?:-(\d+))?`')
combined_pattern = re.compile(
    r'(?P<file>(?<![A-Za-z0-9_./\-])[A-Za-z0-9_./()\[\]-]+\.(?:tsx|ts|sql|md|py|txt|json)(?::\d+(?:-\d+)?)?)'
    r'|(?P<short>`:\d+(?:-\d+)?`)'
)

def resolve_path(rel: str) -> Path:
    if rel.startswith('lane-evidence/'):
        return ROOT / rel
    if '/' not in rel and rel.endswith('.txt'):
        return OUT / rel
    return ROOT / rel

shorthand_seen = 0
shorthand_checked = 0
last_explicit_file = None
for line_number, line in enumerate(text.splitlines(), 1):
    current_file = last_explicit_file
    for match in combined_pattern.finditer(line):
        token = match.group(0)
        if match.group('file'):
            current_file = token.split(':', 1)[0]
            last_explicit_file = current_file
            continue
        shorthand_seen += 1
        range_match = re.fullmatch(r'`:(\d+)(?:-(\d+))?`', token)
        if not range_match:
            continue
        if not current_file:
            errors.append(f'report line {line_number}: shorthand range {token} has no antecedent file citation')
            continue
        path = resolve_path(current_file)
        if not path.exists():
            # Missing explicit files are already reported by the primary pass;
            # do not duplicate that error for every shorthand citation.
            continue
        a = int(range_match.group(1))
        b = int(range_match.group(2) or range_match.group(1))
        line_count = len(path.read_text(encoding='utf-8', errors='ignore').splitlines())
        shorthand_checked += 1
        if a < 1 or b < a or b > line_count:
            errors.append(f'report line {line_number}: invalid shorthand range {token} resolved to {current_file}; file has {line_count} lines')


print(f'citation_file_references={len(seen)}')
print(f'existing_files_checked={checked}')
print(f'line_ranges_checked={line_checked}')
print(f'shorthand_references={shorthand_seen}')
print(f'shorthand_ranges_checked={shorthand_checked}')
print(f'errors={len(errors)}')
for error in errors:
    print(error)
if errors:
    sys.exit(1)
print('citation validation passed mechanically (existence and line ranges only)')
