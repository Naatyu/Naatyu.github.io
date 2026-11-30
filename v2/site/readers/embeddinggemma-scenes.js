import {rangePlayback, table} from './topic-tools.js';
import {registerReaderState} from './reader-state.js';
import {
  encodingStages, visionCapResults, vectorResults, clipTokenEstimate, flatIndexBytes,
} from './embeddinggemma-model.js';

export function encodingState(stage) {
  const {label, detail} = encodingStages[stage];
  return `<p><strong>${stage + 1}. ${label}</strong> · ${detail}</p>`;
}

export function encodingScene() {
  return `<figure class="topic-scene eg-encoding" data-eg-encoding data-stage="0">
    <figcaption><strong>Trace a clip and a question into one query vector</strong></figcaption>
    <div class="eg-rail">
      <div class="eg-stop" data-eg-stop="0">
        <strong>1 · Clip + question</strong>
        <span class="eg-chip eg-frame">Frame · kettle</span>
        <span class="eg-chip eg-audio">Audio · whistle</span>
        <span class="eg-chip">“Why does the kettle whistle?”</span>
      </div>
      <div class="eg-stop" data-eg-stop="1">
        <strong>2 · Ordered tokens · L × 512</strong>
        <span class="eg-sequence">BOS · 00:00 · <span class="eg-chip eg-frame">SOI frame EOI</span> · 00:00 · <span class="eg-chip eg-audio">SOA audio EOA</span> · … · question · EOS</span>
      </div>
      <div class="eg-stop" data-eg-stop="2">
        <strong>3 · 24 transformer layers · L × 512</strong>
        <span>Frame ↔ audio ↔ question</span>
        <span>Bidirectional context within the item</span>
      </div>
      <div class="eg-stop" data-eg-stop="3">
        <strong>4 · Single query vector</strong>
        <span>Mean pool → 512 · project → 768 · normalize</span>
        <span class="eg-compare">Query vector ↔ dot product ↔ stored candidate vector</span>
      </div>
    </div>
    <div class="eg-controls" data-eg-controls hidden>
      <label>Encoding step <input type="range" min="0" max="3" step="any" value="0"></label>
      <div class="dense-actions"><button type="button" data-play>Play</button><button type="button" data-reset>Reset</button></div>
      <div data-eg-detail>${encodingState(0)}</div>
    </div>
    <p class="eg-caption">Illustrative trace based on report Figure 1 and §2.2. Only the first frame/audio pair is shown. SOI/EOI and SOA/EOA mark image and audio boundaries. BOS/EOS mark sequence boundaries.</p>
  </figure>`;
}

export function visionCapState(cap) {
  const row = visionCapResults.find(result => result.cap === cap);
  return `<p><strong>${clipTokenEstimate(cap).toLocaleString('en-US')} positions</strong> in the example before question, task prefix and timestamp text.</p>
    ${scoreList([['Image Hit@1', row.image], ['Video Hit@1', row.video], ['VisDoc NDCG@5', row.doc]])}`;
}

export function vectorWidthState(width) {
  const row = vectorResults.find(result => result.width === width);
  const sizeGB = (flatIndexBytes(width) / 1e9).toFixed(3);
  return `<p><strong>${sizeGB} GB</strong> for one million vectors stored as raw FP32 values.</p>
    ${scoreList([['MMEB-v2 overall', row.overall], ['MMEB-v2 VisDoc', row.doc], ['MSEB audio MRR@10', row.speech]])}`;
}

function scoreList(scores) {
  return `<dl class="eg-scores">${scores.map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}

function budgetControl(key, title, label, values, initial, render) {
  return `<div class="topic-scene" data-eg-budget="${key}">
    <h3>${title}</h3>
    <label>${label} <select>${values.map(value =>
      `<option${value === initial ? ' selected' : ''}>${value}</option>`).join('')}</select></label>
    <div data-eg-detail aria-live="polite">${render(initial)}</div>
  </div>`;
}

function scrollTable(caption, heads, rows) {
  return table(caption, heads, rows).replace(
    '<div class="dense-table-wrap">',
    `<div class="dense-table-wrap" tabindex="0" role="region" aria-label="${caption}">`,
  );
}

export function budgetScenes() {
  return `<div class="eg-budgets" data-eg-controls hidden>
    ${budgetControl('vision', 'At the encoder input', 'Maximum visual tokens per frame or image',
      visionCapResults.map(row => row.cap), 280, visionCapState)}
    ${budgetControl('width', 'At the retrieval index', 'Output dimensions',
      vectorResults.map(row => row.width), 768, vectorWidthState)}
  </div>
  ${scrollTable('Table 5 · Intermediate checkpoint with a fixed evaluation cap',
    ['Cap', 'Example positions', 'MMEB-v2 overall', 'Image Hit@1', 'Video Hit@1', 'VisDoc NDCG@5'],
    visionCapResults.map(r => [r.cap, clipTokenEstimate(r.cap), r.overall, r.image, r.video, r.doc]))}
  ${scrollTable('Tables 8 and 11 · Released model at each output width',
    ['Dimensions', 'Raw FP32 GB per 1M vectors', 'MMEB-v2 overall', 'Video Hit@1', 'VisDoc NDCG@5', 'MSEB native audio MRR@10'],
    vectorResults.map(r => [r.width, (flatIndexBytes(r.width) / 1e9).toFixed(3), r.overall, r.video, r.doc, r.speech]))}`;
}

export function mountEmbeddingGemma(article) {
  const lab = article.querySelector('[data-eg-encoding]');
  const slider = lab.querySelector('input');
  const detail = lab.querySelector('[data-eg-detail]');
  const stops = [...lab.querySelectorAll('[data-eg-stop]')];
  const lastStage = encodingStages.length - 1;
  let displayed = -1;

  const playback = rangePlayback(article, lab, value => {
    const stage = Math.round(value);
    if (stage === displayed) return;
    displayed = stage;
    lab.dataset.stage = String(stage);
    stops.forEach((stop, index) => stop.toggleAttribute('data-current', index === stage));
    slider.setAttribute('aria-valuetext', encodingStages[stage].label);
    detail.innerHTML = encodingState(stage);
  }, 7200, slider);

  slider.addEventListener('keydown', event => {
    const offsets = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1};
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    slider.value = String(Math.min(lastStage, Math.max(0, displayed + offsets[event.key])));
    playback.stop();
    playback.render();
  });

  registerReaderState(article, 'embeddinggemma-encoding', {
    read: () => displayed,
    validate: value => Number.isInteger(value) && value >= 0 && value < encodingStages.length,
    write: value => {
      playback.stop();
      slider.value = String(value);
      playback.render();
    },
  });

  for (const [key, render] of [['vision', visionCapState], ['width', vectorWidthState]]) {
    const card = article.querySelector(`[data-eg-budget="${key}"]`);
    const select = card.querySelector('select');
    const output = card.querySelector('[data-eg-detail]');
    const draw = () => { output.innerHTML = render(Number(select.value)); };
    select.addEventListener('change', draw);
    registerReaderState(article, `embeddinggemma-${key}`, {
      read: () => select.value,
      validate: value => [...select.options].some(option => option.value === value),
      write: value => {
        select.value = value;
        draw();
      },
    });
  }
  for (const controls of article.querySelectorAll('[data-eg-controls]')) controls.hidden = false;
}
