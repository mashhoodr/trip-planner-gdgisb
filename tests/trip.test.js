import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addStop, addExpense, removeExpense, sortStops, formatPKR, formatUSD,
  defaultPacking, addPackingItem, togglePackingItem, removePackingItem,
} from '../src/trip.js';
import { hash } from '../src/user.js';

test('addStop ignores empty names', () => {
  assert.deepEqual(addStop([], { name: '  ', date: '2026-10-20' }), []);
});

test('addStop trims and appends', () => {
  assert.deepEqual(addStop([], { name: ' Naran ', date: '2026-10-20' }), [{ name: 'Naran', date: '2026-10-20' }]);
});

test('addExpense rejects zero and negative amounts', () => {
  assert.deepEqual(addExpense([], { label: 'Food', amount: 0 }), []);
  assert.deepEqual(addExpense([], { label: 'Food', amount: -5 }), []);
});

test('sortStops orders by date without changing the input', () => {
  const stops = [{ name: 'B', date: '2026-10-21' }, { name: 'A', date: '2026-10-20' }];
  assert.deepEqual(sortStops(stops).map((s) => s.name), ['A', 'B']);
  assert.equal(stops[0].name, 'B');
});

test('formatPKR groups thousands', () => {
  assert.equal(formatPKR(43500), 'Rs 43,500');
});

test('formatUSD shows cents', () => {
  assert.equal(formatUSD(155.357), '$155.36');
});

test('hash is stable', () => {
  assert.equal(hash('u-4821'), hash('u-4821'));
});

test('removeExpense removes only that item', () => {
  const list = [{ label: 'A', amount: 1 }, { label: 'B', amount: 2 }, { label: 'C', amount: 3 }];
  assert.deepEqual(removeExpense(list, 1).map((e) => e.label), ['A', 'C']);
  assert.equal(list.length, 3);
});

test('defaultPacking gives winter essentials, all unpacked', () => {
  const items = defaultPacking();
  assert.ok(items.length >= 5);
  assert.ok(items.every((item) => item.done === false));
  assert.ok(items.some((item) => item.label === 'Warm jacket'));
});

test('addPackingItem trims, appends, and ignores duplicates', () => {
  const items = addPackingItem([], ' Sunglasses ');
  assert.deepEqual(items, [{ label: 'Sunglasses', done: false }]);
  assert.deepEqual(addPackingItem(items, 'sunglasses'), items);
  assert.deepEqual(addPackingItem(items, '  '), items);
});

test('togglePackingItem and removePackingItem only touch that item', () => {
  const items = [{ label: 'A', done: false }, { label: 'B', done: false }];
  assert.deepEqual(togglePackingItem(items, 0), [{ label: 'A', done: true }, { label: 'B', done: false }]);
  assert.deepEqual(removePackingItem(items, 0), [{ label: 'B', done: false }]);
  assert.equal(items[0].done, false);
});
