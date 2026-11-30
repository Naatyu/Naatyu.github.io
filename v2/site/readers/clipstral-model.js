const cupFrames = [
  {height: 'low', patch: 2},
  {height: 'middle', patch: 1},
  {height: 'high', patch: 0},
];

export function clipstralOrder(reversed) {
  return reversed ? [...cupFrames].reverse() : cupFrames;
}

// Clipstral report, Table 9. These are matched in logged training FLOPs.
export const temporalAblation = [
  ['Image-only checkpoint', '—', '53.2', '57.4'],
  ['Max pool over patches', '—', '59.4', '59.0'],
  ['Attend over frame vectors, then max pool', 'Yes', '60.7', '59.2'],
  ['Attend over patches, then max pool', 'No', '61.5', '59.4'],
  ['Attend over patches, then max pool', 'Yes', '62.9', '59.9'],
];

// Clipstral report, Figure 16. Fixed compute without the ST encoder, PVD excluded.
export const frameAblation = [
  [8, '53.0', '56.7'],
  [16, '52.7', '57.3'],
  [32, '52.0', '57.7'],
];
