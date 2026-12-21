from pathlib import Path
import json
import os
import re
from collections import defaultdict

ROOT = Path.cwd().resolve()
EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mts', '.mjs', '.json']
SOURCE_SUFFIXES = set(EXTS)
EXCLUDED_DIRS = {'node_modules', '.next', '.git', 'build'}


def norm_path(value):
    return os.path.normcase(os.path.normpath(str(value)))


def rel(path_value):
    return Path(path_value).resolve().relative_to(ROOT).as_posix()


def walk_source(base):
    if not base.exists():
        return []
    out = []
    for dirpath, dirnames, filenames in os.walk(base):
        dirnames[:] = [name for name in dirnames if name not in EXCLUDED_DIRS]
        for filename in filenames:
            path_value = Path(dirpath) / filename
            if path_value.suffix in SOURCE_SUFFIXES:
                out.append(path_value.resolve())
    return sorted(out, key=lambda p: rel(p))


# Repo-wide file index avoids repeated filesystem stat/resolve calls on Windows.
all_indexed_files = walk_source(ROOT)
FILE_INDEX = {norm_path(p): p for p in all_indexed_files}
for path_value in list(all_indexed_files):
    if path_value.name.startswith('index') and path_value.parent.exists():
        # Directory imports are resolved explicitly below; no extra index entry needed here.
        pass


def candidate_paths(base):
    base_str = os.path.normpath(str(base))
    root_ext = os.path.splitext(base_str)[1]
    if root_ext:
        yield base_str
        return
    for ext in EXTS:
        yield base_str + ext
    for ext in EXTS:
        yield os.path.join(base_str, 'index' + ext)


def resolve_import(spec, from_file):
    if spec.startswith('@/'):
        base = ROOT / spec[2:]
    elif spec.startswith('.'):
        base = Path(from_file).parent / spec
    else:
        return None
    for candidate in candidate_paths(base):
        found = FILE_INDEX.get(norm_path(candidate))
        if found is not None:
            return found
    return None


STATEMENT_START_RE = re.compile(r'(?m)^\s*(import|export)\b')
FROM_RE = re.compile(r"\sfrom\s*['\"]([^'\"]+)['\"]")
SIDE_EFFECT_RE = re.compile(r"\bimport\s*['\"]([^'\"]+)['\"]")
CALL_IMPORT_RE = re.compile(r"\b(?:import|require)\s*\(\s*['\"]([^'\"]+)['\"]\s*\)")
TYPE_ONLY_STATEMENT_RE = re.compile(r'(?:import|export)\s+type\b')

TEXT_CACHE = {}
GRAPH_CACHE = {}


def read_text(path_value):
    key = norm_path(path_value)
    if key not in TEXT_CACHE:
        TEXT_CACHE[key] = Path(path_value).read_text(encoding='utf-8', errors='replace')
    return TEXT_CACHE[key]


def import_specs(path_value):
    text = read_text(path_value)
    specs = set()
    for match in STATEMENT_START_RE.finditer(text):
        keyword = match.group(1)
        rest_start = match.end()
        semicolon = text.find(';', rest_start, rest_start + 5000)
        if semicolon < 0:
            semicolon = min(len(text), rest_start + 5000)
        segment = text[match.start():semicolon]
        if TYPE_ONLY_STATEMENT_RE.match(segment.lstrip()):
            continue
        from_match = FROM_RE.search(segment)
        if from_match:
            specs.add(from_match.group(1))
            continue
        if keyword == 'import':
            side_effect = SIDE_EFFECT_RE.search(segment)
            if side_effect:
                specs.add(side_effect.group(1))
    specs.update(CALL_IMPORT_RE.findall(text))
    return sorted(specs)


def local_imports(path_value):
    key = norm_path(path_value)
    if key not in GRAPH_CACHE:
        resolved = []
        for spec in import_specs(path_value):
            target = resolve_import(spec, path_value)
            if target is not None:
                resolved.append(target)
        GRAPH_CACHE[key] = sorted(set(resolved), key=lambda p: rel(p))
    return GRAPH_CACHE[key]


def test_files_in(directory, suffix):
    base = ROOT / directory
    if not base.exists():
        return []
    return sorted([p.resolve() for p in base.rglob(suffix) if p.is_file()], key=lambda p: rel(p))


unit_tests = test_files_in('tests/unit', '*.test.ts')
contract_tests = test_files_in('tests/contracts', '*.test.ts')
e2e_tests = test_files_in('tests/e2e', '*.spec.ts')
all_tests = unit_tests + contract_tests + e2e_tests

test_data = {}
for test_file in all_tests:
    direct = local_imports(test_file)
    seen = set(direct)
    stack = list(direct)
    while stack:
        current = stack.pop()
        for nxt in local_imports(current):
            if nxt not in seen:
                seen.add(nxt)
                stack.append(nxt)
    test_data[rel(test_file)] = {
        'direct_imports': sorted(rel(p) for p in direct),
        'transitive_local_closure': sorted(rel(p) for p in seen),
    }


def coverage_for(target_rel, test_files):
    direct = []
    transitive = []
    for test_file in test_files:
        data = test_data[rel(test_file)]
        if target_rel in data['direct_imports']:
            direct.append(rel(test_file))
        if target_rel in data['transitive_local_closure']:
            transitive.append(rel(test_file))
    return {'direct': direct, 'transitive': transitive}


lib_files = sorted([p.resolve() for p in (ROOT / 'lib').rglob('*.ts') if p.is_file()], key=lambda p: rel(p))
lib_coverage = {}
for lib_file in lib_files:
    target = rel(lib_file)
    unit = coverage_for(target, unit_tests)
    contract = coverage_for(target, contract_tests)
    e2e = coverage_for(target, e2e_tests)
    needles = [target]
    if target.endswith('.ts'):
        needles.append(target[:-3])
    source_text_refs = []
    for test_file in all_tests:
        text = read_text(test_file)
        if any(needle in text for needle in needles):
            source_text_refs.append(rel(test_file))
    lib_coverage[target] = {
        'direct_unit': unit['direct'],
        'direct_contract': contract['direct'],
        'direct_e2e_fixture_or_runtime': e2e['direct'],
        'transitive_unit': unit['transitive'],
        'transitive_contract': contract['transitive'],
        'transitive_e2e': e2e['transitive'],
        'source_text_references': sorted(source_text_refs),
    }


def route_for_file(path_value):
    relative_parts = Path(path_value).relative_to(ROOT / 'app').parts[:-1]
    filtered = [part for part in relative_parts if not (part.startswith('(') and part.endswith(')'))]
    normalized = []
    for part in filtered:
        if part.startswith('[') and part.endswith(']'):
            normalized.append(':' + part[1:-1])
        else:
            normalized.append(part)
    route = '/' + '/'.join(normalized)
    return '/' if route == '/' else route.rstrip('/')


app_files = sorted(
    [p.resolve() for p in (ROOT / 'app').rglob('*') if p.is_file() and p.name in ('page.tsx', 'route.ts')],
    key=lambda p: rel(p),
)
app_routes = {}
for app_file in app_files:
    app_routes[rel(app_file)] = {
        'route': route_for_file(app_file),
        'kind': 'api' if app_file.name == 'route.ts' else 'page',
    }

GOTO_RE = re.compile(r"(?:\w+\.)?goto\s*\(\s*([`'\"])([^`'\"]+)\1")
REQUEST_RE = re.compile(r"(?:page\.)?request\.(?:get|post|put|patch|delete|fetch)\s*\(\s*([`'\"])([^`'\"]+)\1")
FETCH_RE = re.compile(r"\bfetch\s*\(\s*([`'\"])([^`'\"]+)\1")
WAIT_REGEX_RE = re.compile(r"(?:waitForURL|toHaveURL)\s*\(\s*/((?:\\/|[^/])+)/")


def normalize_literal_route(raw):
    if not raw.startswith('/'):
        return None
    raw = raw.split('?')[0].split('#')[0]
    raw = re.sub(r"\$\{[^}]+\}", ':dynamic', raw)
    return '/' + '/'.join(part for part in raw.split('/') if part)


def route_matches(candidate, target):
    candidate = candidate.rstrip('/') or '/'
    target = target.rstrip('/') or '/'
    if candidate == target:
        return True
    cparts = [part for part in candidate.split('/') if part]
    tparts = [part for part in target.split('/') if part]
    if len(cparts) != len(tparts):
        return False
    return all(c.startswith(':') or t.startswith(':') or c == t for c, t in zip(cparts, tparts))


route_evidence = defaultdict(list)
regex_evidence = defaultdict(list)
for test_file in e2e_tests:
    text = read_text(test_file)
    literals = []
    for regex in (GOTO_RE, REQUEST_RE, FETCH_RE):
        literals.extend(match.group(2) for match in regex.finditer(text))
    for raw in literals:
        candidate = normalize_literal_route(raw)
        if not candidate:
            continue
        for file, meta in app_routes.items():
            if route_matches(candidate, meta['route']):
                route_evidence[file].append({'test': rel(test_file), 'literal': raw, 'normalized': candidate})
    for match in WAIT_REGEX_RE.finditer(text):
        pattern = match.group(1)
        simple = pattern.replace('\\/', '/').replace('[0-9a-f-]+', ':dynamic').strip('^$')
        if simple and not simple.startswith('/'):
            simple = '/' + simple
        for file, meta in app_routes.items():
            target = meta['route'].strip('/')
            if target and target in simple:
                regex_evidence[file].append({'test': rel(test_file), 'regex': pattern})

app_coverage = {}
for file, meta in app_routes.items():
    unit = coverage_for(file, unit_tests)
    contract = coverage_for(file, contract_tests)
    app_coverage[file] = {
        **meta,
        'direct_unit': unit['direct'],
        'direct_contract': contract['direct'],
        'transitive_unit': unit['transitive'],
        'transitive_contract': contract['transitive'],
        'e2e_literal_hits': route_evidence.get(file, []),
        'e2e_regex_evidence': regex_evidence.get(file, []),
    }

summary = {
    'methodology': {
        'unit_and_contract_coverage': 'Static runtime-import attribution: a module is direct-covered when a test entrypoint imports it through a non-type static, dynamic, side-effect, export-from, or require import. Transitive closure is dependency reachability only, not line or branch coverage.',
        'e2e_route_coverage': 'Literal page.goto/request/fetch route extraction plus conservative waitForURL/toHaveURL regex evidence from Playwright specs. Template dynamic segments are normalized.',
        'non_coverage_note': 'This is a mechanical gap inventory. Direct import does not prove behavioral adequacy; absence means no direct static test invocation/import evidence was found.',
    },
    'counts': {
        'unit_tests': len(unit_tests),
        'contract_tests': len(contract_tests),
        'e2e_tests': len(e2e_tests),
        'integration_directory_present': (ROOT / 'tests/integration').exists(),
        'lib_ts_files': len(lib_files),
        'app_page_or_route_files': len(app_files),
    },
    'lib': lib_coverage,
    'app': app_coverage,
    'tests': test_data,
}
out_dir = ROOT / 'lane-evidence/qa-engineer'
out_dir.mkdir(parents=True, exist_ok=True)
(out_dir / 'coverage-inventory.json').write_text(json.dumps(summary, indent=2, sort_keys=True), encoding='utf-8')

uncovered_direct = [
    path for path, cov in lib_coverage.items()
    if not cov['direct_unit'] and not cov['direct_contract']
]
uncovered_any_static = [
    path for path, cov in lib_coverage.items()
    if not cov['direct_unit'] and not cov['direct_contract'] and not cov['transitive_unit'] and not cov['transitive_contract']
]
print(f"unit={len(unit_tests)} contract={len(contract_tests)} e2e={len(e2e_tests)} lib={len(lib_files)} app={len(app_files)}")
print(f"lib no direct unit/contract import: {len(uncovered_direct)}")
print(f"lib no unit/contract static dependency closure: {len(uncovered_any_static)}")
print('\nLIB NO DIRECT UNIT/CONTRACT IMPORT')
print('\n'.join(uncovered_direct))
print('\nLIB NO UNIT/CONTRACT CLOSURE')
print('\n'.join(uncovered_any_static))
app_no_e2e = [
    f"{meta['route']} ({file})"
    for file, meta in app_coverage.items()
    if not meta['e2e_literal_hits'] and not meta['e2e_regex_evidence']
]
print(f"\napp routes no extracted e2e literal/regex evidence: {len(app_no_e2e)}")
print('\n'.join(app_no_e2e))
