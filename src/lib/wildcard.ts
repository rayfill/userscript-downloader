type WildcardToken = { type: '*' } | { type: '?' } | { type: 'literal', strings: string } ;

function buildWildcardTokens(pattern: string): Array<WildcardToken> {
  const patterns: Array<WildcardToken> = [];
  let latestPattern = '';
  for (let offset = 0; offset < pattern.length; ++offset) {
    const current = pattern[offset];
    if (current === '\\') {
      offset = offset + 1;
      if (pattern.length < offset) {
        throw new Error('Invalid escape character');
      }
      latestPattern = latestPattern + pattern[offset];
      continue;
    }

    switch (current) {
      case '*':
      case '?':
        if (latestPattern.length > 0) {
          patterns.push({ type: 'literal', strings: latestPattern });
          latestPattern = '';
        }
        patterns.push({ type: current });
        break;
      default: {
        latestPattern = latestPattern + current;
      }
    }
  }
  if (latestPattern.length > 0) {
    patterns.push({ type: 'literal', strings: latestPattern });
  }
  return patterns;
}

function wildcardTokensToRegExp(patterns: Array<WildcardToken>): RegExp {
  const source = `^${patterns.map((pattern) => {
    switch (pattern.type) {
      case '*':
        return '.*';
      case '?':
        return '.';
      case 'literal':
        return RegExp.escape(pattern.strings);
    }
  }).join('')}$`;
  return new RegExp(source);
}

export function wildcardMatch(pattern: string, target: string): boolean {

  const patterns = buildWildcardTokens(pattern);
  const regexp = wildcardTokensToRegExp(patterns);
  return regexp.test(target);
}
