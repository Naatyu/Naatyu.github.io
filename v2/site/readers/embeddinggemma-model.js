export const encodingStages = [
  {
    label: 'Read the item',
    detail: 'Sample the clip and divide its soundtrack into short segments. Keep the question in the same item as the clip.',
  },
  {
    label: 'Build one sequence',
    detail: 'Project frame and audio features to width 512. Insert timestamp text and media delimiters in sequence order.',
  },
  {
    label: 'Contextualize',
    detail: 'Run one bidirectional transformer over the mixed sequence. Within the attention pattern, question, frame and audio tokens can inform one another.',
  },
  {
    label: 'Pool and compare',
    detail: 'Mean-pool the contextual tokens, project to 768 dimensions and normalize. Compare this vector with a separately encoded candidate.',
  },
];

// Report v2, Table 5 (top). Intermediate checkpoint, one cap for all tasks.
export const visionCapResults = [
  {cap: 70, overall: '50.07', image: '50.90', video: '46.33', doc: '51.61'},
  {cap: 140, overall: '55.37', image: '53.58', video: '47.99', doc: '63.60'},
  {cap: 280, overall: '56.15', image: '55.15', video: '48.51', doc: '63.38'},
  {cap: 560, overall: '57.02', image: '55.21', video: '46.52', doc: '67.62'},
];

// Report v2, Tables 8 and 11. Released model at each output width.
export const vectorResults = [
  {width: 768, overall: '59.0', video: '50.7', doc: '67.8', speech: '69.54'},
  {width: 512, overall: '58.4', video: '50.3', doc: '66.6', speech: '69.18'},
  {width: 256, overall: '56.2', video: '49.3', doc: '62.6', speech: '66.76'},
  {width: 128, overall: '45.6', video: '40.6', doc: '49.5', speech: '56.71'},
];

export function clipTokenEstimate(cap) {
  const frames = 8;
  const audioChunks = 8;
  const audioTokensPerChunk = 25;
  const delimiters = 2;
  const outerTokens = 2;
  const vision = frames * (cap + delimiters);
  const audio = audioChunks * (audioTokensPerChunk + delimiters);
  return vision + audio + outerTokens;
}

export function flatIndexBytes(width) {
  return 1_000_000 * width * 4;
}
