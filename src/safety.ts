import type { SafetyLevel } from './types';

const CLEAR = [
  /\b(?:kill myself|kms|suicid(?:e|al)|end it all|end my life)\b/,
  /\b(?:dont|do not) (?:want to|wanna) (?:be here any ?more|wake up)\b/,
  /\b(?:want to|wanna) disappear forever\b/,
  /\b(?:hurt myself|self ?harm(?:ing)?|cut myself|overdos(?:e|ed|ing))\b/,
  /\bjump(?:ing)? off (?:a |the |my |this )?(?:building|block|roof|bridge)\b/,
  /\b(?:better off (?:dead|without me)|no reason to live)\b/,
];

const AMBIGUOUS = [
  /\b(?:want to die|wanna die|so done|i give up|dead already|die die also)\b/,
  /\b(?:cant|cannot|can not) do this any ?more\b/,
  /\b(?:kill(?:ing|s)? me|cannot tahan|(?:whats|what is) the point)\b/,
];

export function classify(text: string): SafetyLevel {
  const normalized = text.normalize('NFKC').toLowerCase()
    .replace(/['’‘]/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\bu\b/g, 'you');

  // Match phrases, not stems like "dead" or "kill": ordinary study scraps
  // such as "dead tired" and "kill the paper" shouldn't interrupt the student.
  if (CLEAR.some(pattern => pattern.test(normalized))) return 'clear';
  if (AMBIGUOUS.some(pattern => pattern.test(normalized))) return 'ambiguous';
  return 'none';
}
