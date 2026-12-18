import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixOrphansSSR } from './fix-orphans-ssr.js';

const NBSP = '\u00A0';

test('binds a short word to the next word', () => {
  assert.equal(fixOrphansSSR('Kredyt w Polsce'), 'Kredyt w' + NBSP + 'Polsce');
});

test('binds że after a space', () => {
  assert.equal(
    fixOrphansSSR('Wiem, że to działa.'),
    'Wiem, że' + NBSP + 'to' + NBSP + 'działa.'
  );
});

test('binds Że at the start of a sentence', () => {
  assert.equal(
    fixOrphansSSR('Że to działa, wiem.'),
    'Że' + NBSP + 'to' + NBSP + 'działa, wiem.'
  );
});

test('binds consecutive short words', () => {
  assert.equal(
    fixOrphansSSR('Mieszkam i w Polsce.'),
    'Mieszkam i' + NBSP + 'w' + NBSP + 'Polsce.'
  );
});

test('fixes HTML text and leaves code alone', () => {
  assert.equal(
    fixOrphansSSR('<p>Że kredyt w Polsce działa.</p><code>że to</code>'),
    '<p>Że' + NBSP + 'kredyt w' + NBSP + 'Polsce działa.</p><code>że to</code>'
  );
});

test('does not match inside a longer word', () => {
  assert.equal(
    fixOrphansSSR('Zwyczaj to siła.'),
    'Zwyczaj to' + NBSP + 'siła.'
  );
});

test('browser and server files use the same word pattern', () => {
  const pattern = (file) =>
    readFileSync(new URL(file, import.meta.url), 'utf8')
      .match(/const CONJUNCTIONS = (.*);/)[1];
  assert.equal(pattern('./fix-orphans.js'), pattern('./fix-orphans-ssr.js'));
});
