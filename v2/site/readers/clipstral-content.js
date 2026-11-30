import {cite, section, table} from './topic-tools.js';
import {clipstralOrderScene} from './clipstral-scenes.js';
import {temporalAblation, frameAblation} from './clipstral-model.js';

const pdf = 'https://pdfs.assets.alphaxiv.org/2611.clipstral-mistral-multimodal-embed-1bv1.pdf';
const report = (label, page) => cite(`${pdf}#page=${page}`, label);

export const clipstralSections = [
  ['clipstral', 'Clipstral: preserve space and time before pooling'],
  ['clipstral-evidence', 'Video training budgets and fine-detail retrieval'],
];

export function clipstralContent(link) {
  return section(...clipstralSections[0], `
    <p>When should a video encoder turn many patch tokens into a single vector? Consider three frames of a cup moving up. Reverse the frames and the cup moves down. If each frame is encoded independently, elementwise max pooling sees the same set of patch features in both clips. It can report the same objects and still lose the motion.</p>
    ${clipstralOrderScene()}
    <p>Clipstral keeps a dual-encoder interface. Its text and vision towers encode separate items into unit vectors in the same 1,024-dimensional space. The causal text tower reads the hidden state at the end-of-sequence token. Text can retrieve a clip by cosine similarity. A clip plus a question can be encoded together in <a href="#embeddinggemma">EmbeddingGemma 2</a>, which gives text and media a shared sequence within an item. Clipstral’s space-time attention operates on video patches inside its vision tower. ${report('Report Figure 4 and §3.1', 6)}</p>
    <p>The 409M-parameter image transformer uses 14-pixel patches, 2D rotary positions and a 2 × 2 patch merger. The image path applies elementwise max pooling to the merged tokens and projects the result. Each video frame runs through the same image transformer. The video path retains the merged tokens, concatenates them, and passes them through a 50M-parameter spatio-temporal encoder. Its four layers use full attention with 3D rotary positions. Only then does the video path apply the same pooling and projection as the image path.</p>
    <p>For a square 448-pixel image, the merger gives 16 × 16 tokens per frame. Sixteen frames therefore send 4,096 tokens into the spatio-temporal encoder. A model that attends over one vector per frame would use 16 tokens at that point. The longer sequence lets Clipstral compare patches at different spatial locations and times. The full-attention cost grows quadratically with this token count. See the <a href="${link('models/vision#token-budget')}">vision token budget</a> for the distinction between patch-encoder work and the merged sequence. ${report('Report §3.1 and Table 1', 7)}</p>
    <p>The paper compares the three paths with matched logged training FLOPs using 16-frame clips from its curated mix and zero image replay. Alignment trains the new temporal module and contrastive projector for 500 steps before full fine-tuning. Keeping alignment fixed, attention over patch tokens gives 62.9 video retrieval R@1 versus 60.7 for frame vectors. With patch tokens fixed, alignment raises retrieval from 61.5 to 62.9. The table measures aggregate retrieval and classification. Testing whether the released model distinguishes a specific pair of reversed clips would require a separate evaluation. ${report('Report §4.10 and Table 9', 19)}</p>
    ${table('Selected Table 9 results · matched logged training FLOPs',
      ['Video path', 'Module alignment', 'Retrieval R@1 (%)', 'Classification top-1 (%)'], temporalAblation)}
  `) + section(...clipstralSections[1], `
    <p>The model first aligns image and text with symmetric InfoNCE. Each image competes against other captions in the batch, and each caption competes against other images. Stage 1 sees about 5.2T tokens from a pool of 7.6B pairs. For each cropped image, training samples a long-edge cap of 224 pixels 90% of the time and 1,036 pixels 10% of the time. Images below the chosen cap keep their size before patch-grid adjustment.</p>
    <p>Video training adds the spatio-temporal encoder to the image checkpoint. It aligns the new module on a 48M-clip public mixture, then on 8.8M curated clips, before fine-tuning the complete model on the curated mixture. The final phase replays image–text data in 10% of batches. In the matched-compute data comparison, the curated branch raises video retrieval and classification, while continued training on the larger public mixture yields little gain. Both branches share the initial alignment. ${report('Report §3.2 and §4.11', 8)} · ${report('Figure 9', 20)}</p>
    <h3>Frame count competes with the number of negatives</h3>
    <p>More frames spend more of a token budget on each clip, leaving room for fewer clips in a contrastive batch. The authors attribute part of the retrieval drop to having fewer in-batch negatives. In the fixed-compute run without the spatio-temporal encoder, 8 frames lead retrieval and 32 lead classification. The released recipe uses 16 frames. These runs change the number of training steps too, so the scores measure the joint budget tradeoff. The frame-selection ablation finds gains of at most 0.2 points over uniform sampling in its short-video setting. ${report('Report Appendix C.2 and Figures 16–17', 56)}</p>
    ${table('Figure 16 · fixed compute, no spatio-temporal encoder, PVD excluded',
      ['Frames per clip', 'Video retrieval R@1 (%)', 'Video classification top-1 (%)'], frameAblation)}
    <h3>High resolution and localization answer different questions</h3>
    <p>Clipstral’s aggregate scores hold across the report’s four tested resolutions from 224 to 1,036 pixels. V-star classification asks a different question. Candidate captions share the same scene and differ in one detail. On 191 native images, Clipstral scores 40.3% at 36.0% chance. An oracle crop around the target raises accuracy to 67.5% at the same native pixel density. EmbeddingGemma 2 scores 44.5% and 61.8% in the two conditions. The crop supplies the target location. Its gain motivates testing region-level retrieval with a practical crop selector. ${report('Report Table 8 and Appendix A.6', 17)}</p>
    <p>In Mistral’s natural-media comparison, Clipstral scores 80.2 image retrieval R@1 and 64.0 video retrieval R@1. EmbeddingGemma 2 scores 75.8 and 61.0 with its text and vision towers. The protocol chooses the best of four resolutions and three transforms per dataset and direction, uses 16 sampled video frames, and tunes the EmbeddingGemma 2 prompts. Without VisualNews the image retrieval means are 78.8 and 78.7. These results describe separate-modality retrieval on this suite. ${report('Report evaluation protocol and Tables 2–5', 10)}</p>
  `);
}
