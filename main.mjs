// Fastest Nested JSON Flattener to Dotted CSV (make.fun).
//
// Strategy, from the timings the rules publish: JSON.parse (native, fastest
// decoder available), a recursive walk, null-prototype objects as maps, and
// the output assembled from pieces. Two choices keep the per-cell work tiny:
//
// 1. A trie of key paths. Each distinct path is a node holding its full
//    dotted column name (built once) and its column index. Walking a row
//    hashes one short key per level instead of building and hashing the
//    whole dotted name for every cell. A node can be both a branch (an
//    object in some rows) and a leaf column (a scalar/array/null in
//    others); a dotted key like "a.b" and the nested path a -> b resolve
//    to the same column index through the name map, as the rules require.
//    An empty object walks to nothing and names no column.
//
// 2. Rows are stored as flat [columnIndex, escapedCell, ...] pairs, cells
//    escaped once when seen. After the walk, column names are sorted with
//    JavaScript's default string order and each row is scattered into a
//    sparse array at its sorted positions; Array.join renders the holes
//    (missing fields) as empty cells natively, which is what makes the
//    wide sparse tables cheap.
//
// Cells: strings as decoded text, numbers/booleans via String() (identical
// to JSON.stringify for every value JSON.parse can produce), arrays via
// JSON.stringify, null as an empty cell that still names its column.
// A field is quoted exactly when it holds a comma, quote, LF or CR, with
// inner quotes doubled. Lines end with LF, including the last; the header
// line is always written, so [] yields one LF and column-less rows yield
// empty lines.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const file = readdirSync(inDir).find((name) => name.endsWith('.in'));
const rows = JSON.parse(readFileSync(inDir + '/' + file, 'utf8'));

const NEEDS_QUOTES = /[",\n\r]/;
const isArray = Array.isArray;

function cell(value) {
  if (value === null) return '';
  const type = typeof value;
  if (type === 'string') {
    return NEEDS_QUOTES.test(value)
      ? '"' + value.replace(/"/g, '""') + '"'
      : value;
  }
  if (type === 'object') {
    // An array: compact JSON text, quoted if it needs it (it holds commas
    // whenever it has two items, and quotes around string items).
    const text = JSON.stringify(value);
    return NEEDS_QUOTES.test(text)
      ? '"' + text.replace(/"/g, '""') + '"'
      : text;
  }
  return String(value); // number or boolean
}

const columnIndexByName = Object.create(null);
const columnNames = [];

// Trie node: { name, children (null-prototype map or null), index }.
// index is the discovery-order column index, or -1 while the path has
// only ever held objects.
const root = { name: '', children: null, index: -1 };

function walk(object, node, pairs) {
  let children = node.children;
  if (children === null) children = node.children = Object.create(null);
  for (const key in object) {
    let child = children[key];
    if (child === undefined) {
      child = children[key] = {
        name: node.name === '' ? key : node.name + '.' + key,
        children: null,
        index: -1,
      };
    }
    const value = object[key];
    if (value !== null && typeof value === 'object' && !isArray(value)) {
      walk(value, child, pairs);
    } else {
      if (child.index < 0) {
        const existing = columnIndexByName[child.name];
        if (existing === undefined) {
          child.index = columnNames.length;
          columnIndexByName[child.name] = child.index;
          columnNames.push(child.name);
        } else {
          child.index = existing;
        }
      }
      pairs.push(child.index, cell(value));
    }
  }
}

const rowPairs = new Array(rows.length);
for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  walk(rows[i], root, pairs);
  rowPairs[i] = pairs;
}

const sortedNames = columnNames.slice().sort();
const columnCount = sortedNames.length;
// sortedPosition[discoveryIndex] = position in the header.
const sortedPosition = new Array(columnCount);
for (let i = 0; i < columnCount; i++) {
  sortedPosition[columnIndexByName[sortedNames[i]]] = i;
}

const lines = new Array(rows.length + 1);
lines[0] = sortedNames
  .map((name) =>
    NEEDS_QUOTES.test(name) ? '"' + name.replace(/"/g, '""') + '"' : name,
  )
  .join(',');
for (let i = 0; i < rows.length; i++) {
  const pairs = rowPairs[i];
  const cells = new Array(columnCount);
  for (let j = 0; j < pairs.length; j += 2) {
    cells[sortedPosition[pairs[j]]] = pairs[j + 1];
  }
  lines[i + 1] = cells.join(',');
}

writeFileSync(
  outDir + '/' + file.slice(0, -3) + '.out',
  lines.join('\n') + '\n',
);
