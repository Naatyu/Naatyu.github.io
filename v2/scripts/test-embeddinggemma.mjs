import assert from 'node:assert/strict';
import {embeddingGemmaSections} from '../site/readers/embeddinggemma-content.js';
import {compactReader} from '../site/readers/compact.js';
import {visionReader} from '../site/readers/vision.js';
import {
  encodingStages, visionCapResults, vectorResults, clipTokenEstimate, flatIndexBytes,
} from '../site/readers/embeddinggemma-model.js';
import {
  encodingState, visionCapState, vectorWidthState,
} from '../site/readers/embeddinggemma-scenes.js';
import {assertGeneratedMarkup, assertGeneratedMarkupCount} from './check-generated-markup.mjs';

const link = value => '/atlas/' + value.replace(/(#|$)/, '/$1');
const compact = compactReader(link);
for (const [id] of embeddingGemmaSections) assert(compact.includes(`id="${id}"`));
assert(compact.includes('href="/atlas/models/vision/#token-budget"'));
assert(visionReader(link).includes('href="/atlas/models/compact-recipes/#embeddinggemma-budgets"'));
assert.deepEqual(visionCapResults.map(r => clipTokenEstimate(r.cap)), [794, 1354, 2474, 4714]);
assert.deepEqual(vectorResults.map(r => flatIndexBytes(r.width)), [3072000000, 2048000000, 1024000000, 512000000]);
assert.deepEqual(visionCapResults.map(r => [r.video, r.doc]), [
  ['46.33', '51.61'], ['47.99', '63.60'], ['48.51', '63.38'], ['46.52', '67.62'],
]);
assert.deepEqual(vectorResults.map(r => [r.overall, r.speech]), [
  ['59.0', '69.54'], ['58.4', '69.18'], ['56.2', '66.76'], ['45.6', '56.71'],
]);

for (const [index, stage] of encodingStages.entries()) {
  assert(assertGeneratedMarkup(encodingState(index), 'EmbeddingGemma encoding step').includes(stage.label));
}
for (const row of visionCapResults) {
  const html = assertGeneratedMarkup(visionCapState(row.cap), 'EmbeddingGemma visual cap');
  assert(html.includes(clipTokenEstimate(row.cap).toLocaleString('en-US')));
  assert(html.includes(row.video) && html.includes(row.doc));
  assert(compact.includes(`<td>${row.video}</td><td>${row.doc}</td>`));
}
for (const row of vectorResults) {
  const html = assertGeneratedMarkup(vectorWidthState(row.width), 'EmbeddingGemma vector width');
  assert(html.includes((flatIndexBytes(row.width) / 1e9).toFixed(3)));
  assert(html.includes(row.speech));
  assert(compact.includes(`<td>${row.speech}</td>`));
}
assertGeneratedMarkupCount('EmbeddingGemma encoding step', 4);
assertGeneratedMarkupCount('EmbeddingGemma visual cap', 4);
assertGeneratedMarkupCount('EmbeddingGemma vector width', 4);
console.log('EmbeddingGemma 2: encoding states, budget arithmetic, source values, static tables and section links pass.');
