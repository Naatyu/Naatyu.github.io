import {registerReaderState} from './reader-state.js';
import {clipstralOrder} from './clipstral-model.js';

function patchColumn(active) {
  return `<span class="clip-patches">${[0, 1, 2].map(patch =>
    `<i${patch === active ? ' class="clip-hit"' : ''}></i>`).join('')}</span>`;
}

export function clipstralOrderBody(reversed) {
  const frames = clipstralOrder(reversed);
  const motion = reversed ? 'Cup moves down' : 'Cup moves up';
  return `
    <div class="clip-frames">
      ${frames.map(({height}) => `<div class="clip-frame">
        <span class="clip-view" data-cup-height="${height}" aria-hidden="true"><i></i></span>
        <span>${height}</span>
      </div>`).join('')}
    </div>
    <p class="clip-order"><strong>${motion}</strong> · ${frames.map(frame => frame.height).join(' → ')}</p>
    <dl class="clip-paths">
      <div>
        <dt>Max pool patch tokens</dt>
        <dd><span class="clip-token-flow" aria-hidden="true">
          ${frames.map(({patch}) => patchColumn(patch)).join('')}
          <b>→</b><span class="clip-vector">max</span>
        </span><span>Same token set. The elementwise max is identical after reversal.</span></dd>
      </div>
      <div>
        <dt>Attend over frame vectors</dt>
        <dd><span class="clip-token-flow" aria-hidden="true">
          ${frames.map(({height}) => `<span class="clip-vector">${height}</span>`).join('')}
          <b>→</b><span class="clip-vector clip-attend">time</span>
        </span><span>One summary per frame, with time positions. Attention can use the order.</span></dd>
      </div>
      <div>
        <dt>Attend over patch tokens</dt>
        <dd><span class="clip-token-flow" aria-hidden="true">
          ${frames.map(({patch}) => patchColumn(patch)).join('')}
          <b>→</b><span class="clip-vector clip-attend">space + time</span>
        </span><span>Patch positions survive. A token can attend to a different place in another frame.</span></dd>
      </div>
    </dl>`;
}

export function clipstralOrderScene() {
  return `<figure class="topic-scene clip-scene" data-clip-scene>
    <figcaption><strong>Same frames, opposite motion</strong></figcaption>
    <div class="dense-actions" data-clip-controls hidden>
      <button type="button" data-clip-reverse aria-pressed="false">Reverse frame order</button>
    </div>
    <div data-clip-body>${clipstralOrderBody(false)}</div>
    <div class="clip-announcement" role="status" data-clip-status></div>
    <p>Illustrative clip. Each column represents one frame and the outlined patch marks the cup. The diagram shows the information each path receives. The report measures retrieval on real clips.</p>
  </figure>`;
}

export function mountClipstral(article) {
  const scene = article.querySelector('[data-clip-scene]');
  const button = scene.querySelector('[data-clip-reverse]');
  const body = scene.querySelector('[data-clip-body]');
  const status = scene.querySelector('[data-clip-status]');
  let reversed = false;

  function draw(value) {
    reversed = value;
    body.innerHTML = clipstralOrderBody(reversed);
    button.setAttribute('aria-pressed', String(reversed));
  }

  button.addEventListener('click', () => {
    draw(!reversed);
    status.textContent = body.querySelector('.clip-order').textContent;
  });
  registerReaderState(article, 'clipstral-order', {
    read: () => reversed,
    validate: value => typeof value === 'boolean',
    write: draw,
  });
  scene.querySelector('[data-clip-controls]').hidden = false;
}
