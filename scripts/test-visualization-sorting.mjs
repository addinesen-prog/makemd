import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

// Exercise the production utility without installing the application's dependencies.
const asModuleUrl = source => `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`;
const jsonSource = await readFile(new URL('../src/shared/utils/json.ts', import.meta.url), 'utf8');
const sortingSource = await readFile(new URL('../src/core/react/components/Visualization/utils/sortingUtils.ts', import.meta.url), 'utf8');
const { getUniqueSortedValues } = await import(asModuleUrl(sortingSource.replace('"shared/utils/json"', JSON.stringify(asModuleUrl(jsonSource)))));

test('preserves zero alongside numeric categories and deduplicates values', () => {
  assert.deepEqual(getUniqueSortedValues([{v: 2}, {v: 0}, {v: -1}, {v: 0}], 'v'), ['-1', '0', '2']);
});

test('preserves false alongside true', () => {
  assert.deepEqual(getUniqueSortedValues([{v: true}, {v: false}, {v: false}], 'v'), ['false', 'true']);
});

test('keeps missing values blank without merging valid falsy categories', () => {
  assert.deepEqual(getUniqueSortedValues([{}, {v: null}, {v: undefined}, {v: ''}, {v: 0}, {v: false}], 'v'), ['', '0', 'false']);
});

test('retains configured option ordering and does not mutate input', () => {
  const rows = [{v: 'other'}, {v: 0}, {v: 'first'}];
  const original = structuredClone(rows);
  const field = {type: 'option', value: JSON.stringify({options: [{value: 'first'}, {value: '0'}]})};
  assert.deepEqual(getUniqueSortedValues(rows, 'v', field), ['first', '0', 'other']);
  assert.deepEqual(rows, original);
  assert.deepEqual(getUniqueSortedValues([], 'v'), []);
});
