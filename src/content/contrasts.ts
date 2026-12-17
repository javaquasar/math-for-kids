// Teaching quantities stay separate from the assessed cases and review queue.
export const contrasts = {
  sharing: { plates: 4, each: 4, loose: [3, 4, 5, 8] },
  arrays: { rows: 2, columns: 4, supplies: [7, 8, 9] },
  lastDigit: { pair: [153, 183], candidates: [153, 163, 183] },
  // Different from every assessed tray, including rotations. Prefer an unseen lab configuration.
  trays: [[29, 5, 6], [26, 4, 7], [20, 3, 7]],
  digits: [[356], [234, 264], [244, 254], [324, 334]],
} as const;
