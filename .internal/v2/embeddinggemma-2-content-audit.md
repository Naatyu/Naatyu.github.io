# EmbeddingGemma 2 content audit

Reviewed 2026-11-30. Extend Small and On-Device Model Recipes after the Gemma 4 sections. The reader question is how one resource-constrained encoder can embed a mixed-media item and still support independent indexing. The Vision reader links to the retrieval-specific token budget experiment. There are three new section anchors and no route migrations.

## Source and coverage

- [EmbeddingGemma 2 technical report, arXiv v2](https://arxiv.org/pdf/2610.37364v2), revised 2026-11-09. Reviewed the main architecture, training, evaluation, limitations, instruction appendix, and relevant task breakdowns in Appendices B and C. Inspected Figures 1 and 2. PDF SHA-256 is `4f1e6516b8a5e496b1ea7814e035d920a70c212e5aa8bf9146cd17c55db3cf20`.
- [Released configuration](https://huggingface.co/google/embeddinggemma-2/blob/914f7f8/config.json) verifies the five sliding layers and one full layer per block of six. [Google model card](https://gemma.ai/models/embeddinggemma/model-card-v2/) verifies leading-coordinate truncation, normalization and asymmetric prompts. [Google usage documentation](https://gemma.ai/models/embeddinggemma/multimodal/) covers processor input.
- Architecture and PLE use Figure 1, §§2.1–2.2, Table 2 and Appendix A. Objectives and stage exposures use §§2.3–2.4 and Tables 1, 3 and 4. The visual cap trace uses Table 5 top. It uses the lower block only for the separate training-cap comparison. The released-model width trace uses Tables 8 and 11. Tables 1 and 19 supply the code, text and task-level context.
- The kettle sequence is synthetic and original. The cap calculation assumes eight full-cap frames, eight 25-token chunks, 32 media delimiters and two sequence delimiters. It leaves text tokens to actual tokenization. Storage is a decimal FP32 flat-vector payload estimate. The two score tables preserve separate experimental conditions. No paper artwork is embedded.
- The report motivates loss and encoder choices with intermediate checkpoints. The note limits the causal reading to the tested comparisons. The speech comparison is one ASR pipeline versus native audio on spoken-to-text retrieval. It cannot establish a gain from soundtrack fusion in a three-modal query. The note gives a matched soundtrack-removal test as an example of the missing comparison.

## Verification

- The focused test exercises all four encoding stages, all four caps and all four output widths. It checks rendered state markup, source values, token and byte arithmetic, and reciprocal section links. The Compact test preserves publication lineage and checks search with three new terms.
- The publication exporter retains both measured tables and the encoding diagram without JavaScript. The animation and budget controls use shared reader lifecycle and state APIs.
- Chrome and Firefox passed desktop (1440 px) and narrow (390 px and 320 px) checks on the publication-format build. Checked keyboard steps and focus, play/pause/reset, reduced motion, all cap and width selections, section jumps, atlas search, cross-links, overflow, JavaScript-off rendering, and page errors. Reviewed screenshots of the encoding scene and budget controls.
- Full v2 tests, publication tests, publication build and diff whitespace checks passed. The build remains local.
