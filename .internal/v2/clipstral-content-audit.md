# Clipstral content audit

Reviewed 2026-11-30. Add two sections beside EmbeddingGemma 2 in Small and On-Device Model Recipes. The existing Vision token-budget section links to the video path. The original publication date and all prior anchors remain stable. The last substantive update is the same day as the EmbeddingGemma 2 addition.

## Source and coverage

- [Clipstral report, version 1](https://pdfs.assets.alphaxiv.org/2611.clipstral-mistral-multimodal-embed-1bv1.pdf), SHA-256 `b4e91f7153c520fb258ae1f54f910468b5580dd6db2a7e49f688def971e515a2`. Reviewed the main architecture, training, benchmark methodology and results, and relevant subsections of Appendix A and C. Inspected Figures 4 and 16–17 as rendered pages. The [released model card](https://huggingface.co/mistralai/mistral-multimodal-embed-1B) confirms the separate towers, native video path, embedding width and release scope.
- The reversible cup scene is an original information-flow example. Both directions present the same patch multiset to max pooling. The attention paths receive different ordered inputs. The scene makes no claim about measured reverse-clip classification.
- Table 9 uses the image-only reference and four relevant matched-FLOP variants. The frame-count comparison is from Figure 16 and excludes PVD and the temporal encoder. Figure 17 measures a separate frame-selection experiment. The shot count may change temporal coverage, number of training steps and number of contrastive negatives at a fixed budget.
- Table 8 uses 191 items and a crop with known target location at native pixel density. The natural-media comparison uses §4.1 and Tables 2–5. The per-task best resolution and transform scores are not a fixed-preprocessing deployment benchmark. The vision-plus-text parameter count excludes EmbeddingGemma 2’s audio tower and the comparison does not test joint mixed items.

## Verification

- The focused test checks both frame orders and markup states, max-pool invariance, selected source values, reciprocal links and integration with the Compact reader. Compact search tests cover Clipstral and video retrieval.
- Chrome and Firefox passed at 1440, 390 and 320 pixels. Verified keyboard reversal, focus, state across section links, reduced-motion setting, overflow, Atlas search and reciprocal navigation. JavaScript-off checks preserve all three paths and both measured tables. Inspected desktop and narrow screenshots.
- The publication tests and local publication build passed.
- The full v2 test suite and diff whitespace checks passed. The update is local.
