const INVALID_CHARS = new RegExp(
  [
    '[\\/:*?"<>|]',
    '[\\p{Noncharacter_Code_Point}]',
    '[\\p{Z}]',
    '[\\p{Cf}]'
  ].join('|'),
  'gu'
);

export function sanitize(input: string): string {
  return input.toWellFormed().replace(INVALID_CHARS, '_');
}
