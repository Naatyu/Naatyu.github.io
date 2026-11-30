import assert from 'node:assert/strict';
import {clipstralOrder, temporalAblation, frameAblation} from '../site/readers/clipstral-model.js';
import {clipstralOrderBody} from '../site/readers/clipstral-scenes.js';
import {compactReader} from '../site/readers/compact.js';
import {visionReader} from '../site/readers/vision.js';
import {assertGeneratedMarkup, assertGeneratedMarkupCount} from './check-generated-markup.mjs';

const link = value => '/atlas/' + value.replace(/(#|$)/, '/$1');
const compact = compactReader(link);
assert(compact.includes('id="clipstral"'));
assert(compact.includes('id="clipstral-evidence"'));
assert(visionReader(link).includes('href="/atlas/models/compact-recipes/#clipstral"'));

const forward = clipstralOrder(false);
const backward = clipstralOrder(true);
assert.deepEqual(forward.map(frame => frame.patch), [2, 1, 0]);
assert.deepEqual(backward, [...forward].reverse());
const pool = frames => [0, 1, 2].map(patch => Math.max(...frames.map(frame => Number(frame.patch === patch))));
assert.deepEqual(pool(forward), [1, 1, 1]);
assert.deepEqual(pool(backward), pool(forward));

for (const reversed of [false, true]) {
  const html = assertGeneratedMarkup(clipstralOrderBody(reversed), 'Clipstral direction');
  assert(html.includes(reversed ? 'Cup moves down' : 'Cup moves up'));
  assert.deepEqual([...html.matchAll(/data-cup-height="(\w+)"/g)].map(match => match[1]),
    reversed ? ['high', 'middle', 'low'] : ['low', 'middle', 'high']);
  assert.equal((html.match(/class="clip-hit"/g) || []).length, 6);
}
assertGeneratedMarkupCount('Clipstral direction', 2);
assert.deepEqual(temporalAblation.map(row => row.slice(2)), [
  ['53.2', '57.4'], ['59.4', '59.0'], ['60.7', '59.2'], ['61.5', '59.4'], ['62.9', '59.9'],
]);
assert.deepEqual(frameAblation, [[8, '53.0', '56.7'], [16, '52.7', '57.3'], [32, '52.0', '57.7']]);
for (const row of [...temporalAblation, ...frameAblation]) {
  assert(compact.includes(row.map(value => `<td>${value}</td>`).join('')));
}
console.log('Clipstral: both temporal orders, max-pool invariance, source values and section links pass.');
